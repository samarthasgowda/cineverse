import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(req: Request) {
  try {
    const body = await req.json()
    
    // In production, we MUST verify the Mux Webhook Signature here
    // import Mux from '@mux/mux-node'
    // const muxSignature = req.headers.get('mux-signature')
    // Mux.Webhooks.verifyHeader(JSON.stringify(body), muxSignature, process.env.MUX_WEBHOOK_SECRET)

    const eventType = body.type

    // We only care when the asset is completely ready to be streamed
    if (eventType === 'video.asset.ready') {
      const asset = body.data
      const videoId = asset.passthrough // This is the ID we sent during creation
      const playbackId = asset.playback_ids?.[0]?.id
      const duration = asset.duration

      if (videoId && playbackId) {
        // Update database
        const { error } = await supabase
          .from('videos')
          .update({
            processing_status: 'Ready',
            mux_playback_id: playbackId,
            duration_seconds: duration ? Math.round(duration) : 0
          })
          .eq('id', videoId)

        if (error) throw error
        console.log(\`Video \${videoId} is Ready! Playback ID: \${playbackId}\`)
      }
    }

    if (eventType === 'video.asset.errored') {
      const asset = body.data
      const videoId = asset.passthrough
      
      if (videoId) {
        await supabase
          .from('videos')
          .update({
            processing_status: 'Failed'
          })
          .eq('id', videoId)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Mux Webhook Error:', error)
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
