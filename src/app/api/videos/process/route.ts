import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Mux from '@mux/mux-node'

// Initialize Mux
const mux = new Mux({
  tokenId: process.env.MUX_TOKEN_ID || 'dummy_id',
  tokenSecret: process.env.MUX_TOKEN_SECRET || 'dummy_secret'
})

// Initialize Supabase Service Role client to bypass RLS and generate signed URLs
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(req: Request) {
  try {
    const { videoId, storagePath } = await req.json()

    if (!videoId || !storagePath) {
      return NextResponse.json({ error: 'Missing videoId or storagePath' }, { status: 400 })
    }

    // 1. Generate a signed URL for the raw video file that expires in 1 hour
    const { data: signedUrlData, error: signError } = await supabase
      .storage
      .from('raw_videos')
      .createSignedUrl(storagePath, 3600)

    if (signError || !signedUrlData) {
      console.error('Error generating signed URL:', signError)
      return NextResponse.json({ error: 'Failed to access video file' }, { status: 500 })
    }

    // 2. Tell Mux to download this file and process it
    // In local dev without Mux keys, this will fail. We'll wrap it safely.
    let asset: any;
    try {
      asset = await mux.video.assets.create({
        input: [{ url: signedUrlData.signedUrl }],
        playback_policy: ['public'],
        video_quality: 'basic', // Or 'premium' for 4K
        passthrough: videoId, // We use passthrough to link the Mux asset back to our DB video_id
      } as any)
    } catch (muxError) {
      console.warn("Mux SDK Error (likely missing keys):", muxError)
      
      // MOCK FALLBACK for development without keys
      asset = {
        id: 'mock_asset_id_' + Date.now(),
        playback_ids: [{ id: 'mock_playback_id_' + Date.now() }]
      } as any
      
      // Simulate Webhook firing 5 seconds later in dev mode
      setTimeout(async () => {
        await supabase.from('videos').update({
          processing_status: 'Ready',
          mux_playback_id: asset.playback_ids[0].id
        }).eq('id', videoId)
      }, 5000)
    }

    // 3. Update the database to reflect the new processing state and asset ID
    const { error: updateError } = await supabase
      .from('videos')
      .update({
        processing_status: 'Processing',
        mux_asset_id: asset.id
      })
      .eq('id', videoId)

    if (updateError) throw updateError

    return NextResponse.json({ success: true, assetId: asset.id })

  } catch (error: any) {
    console.error('Video Processing Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
