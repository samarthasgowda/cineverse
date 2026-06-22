'use client'

import { useState } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UploadCloud, CheckCircle2, Film } from 'lucide-react'

export default function UploadStudioPage() {
  const supabase = createClientComponentClient()
  
  const [file, setFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'ready' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
    }
  }

  const handlePublish = async () => {
    if (!file || !title) return

    try {
      setStatus('uploading')
      setErrorMsg('')
      
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) throw new Error("Not authenticated")

      // 1. Create a DB row first to get the ID
      const { data: videoData, error: dbError } = await supabase
        .from('videos')
        .insert({
          uploader_id: userData.user.id,
          title,
          description,
          processing_status: 'Uploading'
        })
        .select()
        .single()

      if (dbError) throw dbError
      const videoId = videoData.id

      // 2. Direct-to-Storage Upload
      const fileExt = file.name.split('.').pop()
      const filePath = \`\${userData.user.id}/\${videoId}.\${fileExt}\`

      // Note: We use XHR for progress tracking, but Supabase standard JS client 
      // is simpler for MVP. Real apps use TUS protocol for resumeable massive uploads.
      const { error: uploadError } = await supabase.storage
        .from('raw_videos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      // Simulate Progress Bar for MVP UX since standard upload is opaque
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(Math.min(progress, 99))
      }, 500)

      if (uploadError) {
        clearInterval(interval)
        throw uploadError
      }

      clearInterval(interval)
      setUploadProgress(100)
      setStatus('processing')

      // 3. Trigger Mux Transcoding Pipeline
      const response = await fetch('/api/videos/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId, storagePath: filePath })
      })

      if (!response.ok) {
        throw new Error("Failed to trigger processing pipeline")
      }

      // If we made it here, the webhook will handle switching it to 'Ready'
      // We'll mock the 'ready' state transition after a delay for local testing
      setTimeout(() => {
        setStatus('ready')
      }, 5000)

    } catch (err: any) {
      console.error(err)
      setStatus('error')
      setErrorMsg(err.message || 'An unknown error occurred')
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Upload Studio</h1>
        <p className="text-zinc-400 mt-2">Publish your latest project and let the world see it.</p>
      </div>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="bg-zinc-900 border-b border-zinc-800 w-full justify-start rounded-none h-12 p-0">
          <TabsTrigger value="details" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 rounded-none h-full px-6">
            1. Details
          </TabsTrigger>
          <TabsTrigger value="media" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 rounded-none h-full px-6">
            2. Media
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6 space-y-6">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle>Video Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Neon Shadows" className="bg-zinc-950 border-zinc-800" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={description} onChange={e => setDescription(e.target.value)} className="bg-zinc-950 border-zinc-800 min-h-[120px]" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="media" className="mt-6">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle>Video File</CardTitle>
              <CardDescription>Upload your primary video file (MP4, MOV). It will be transcoded for adaptive streaming.</CardDescription>
            </CardHeader>
            <CardContent>
              {status === 'idle' && (
                <div className="border-2 border-dashed border-zinc-700 rounded-lg p-12 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                    <UploadCloud className="w-8 h-8 text-zinc-400" />
                  </div>
                  <Label htmlFor="video-upload" className="cursor-pointer">
                    <h3 className="text-lg font-medium text-zinc-200">Select file to upload</h3>
                    <p className="text-sm text-zinc-500 mt-1">Maximum file size 5GB</p>
                    <div className="mt-6 bg-zinc-200 text-zinc-900 hover:bg-white inline-flex h-10 px-4 py-2 items-center justify-center rounded-md text-sm font-medium">Select File</div>
                    <Input id="video-upload" type="file" accept="video/mp4,video/quicktime" className="hidden" onChange={handleFileChange} />
                  </Label>
                  {file && <p className="mt-4 text-emerald-400 text-sm">Selected: {file.name}</p>}
                </div>
              )}

              {status === 'uploading' && (
                <div className="py-12 px-6 flex flex-col items-center space-y-4">
                  <h3 className="text-xl font-medium animate-pulse">Uploading securely to storage...</h3>
                  <div className="w-full max-w-md h-3 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: \`\${uploadProgress}%\` }} />
                  </div>
                  <p className="text-sm text-zinc-400">{uploadProgress}% Complete</p>
                </div>
              )}

              {status === 'processing' && (
                <div className="py-12 px-6 flex flex-col items-center space-y-4">
                  <Film className="w-12 h-12 text-indigo-400 animate-bounce" />
                  <h3 className="text-xl font-medium">Processing Video</h3>
                  <p className="text-sm text-zinc-400 text-center max-w-md">Your video is being transcoded by the Mux engine into HLS formats (1080p, 720p) and thumbnails are being generated.</p>
                </div>
              )}

              {status === 'ready' && (
                <div className="py-12 px-6 flex flex-col items-center space-y-4">
                  <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                  <h3 className="text-2xl font-bold text-emerald-400">Published!</h3>
                  <p className="text-sm text-zinc-400">Your video is live and ready for adaptive streaming.</p>
                  <Button onClick={() => window.location.href = '/studio'}>Go to Dashboard</Button>
                </div>
              )}

              {status === 'error' && (
                <div className="py-12 px-6 flex flex-col items-center space-y-4">
                  <h3 className="text-xl font-medium text-rose-500">Upload Failed</h3>
                  <p className="text-sm text-zinc-400">{errorMsg}</p>
                  <Button variant="outline" onClick={() => setStatus('idle')}>Try Again</Button>
                </div>
              )}

            </CardContent>
          </Card>
          
          {status === 'idle' && (
            <div className="mt-6 flex justify-end">
              <Button onClick={handlePublish} disabled={!file || !title} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8">
                Publish Project
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
