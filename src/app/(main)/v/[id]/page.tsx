'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Star } from "lucide-react"

import MuxPlayer from '@mux/mux-player-react'

// Mock Data
const MOCK_VIDEO = {
  id: "1",
  title: "Neon Shadows",
  genre: "Horror",
  description: "A cyberpunk horror short where shadows are alive.",
  uploader: { name: "Alex Vance", username: "alexv" },
  views: "1.2M",
  uploadedAt: "2026-05-10",
  muxPlaybackId: "qH012a6vO9lC9Jv33xV8w9XzU5Fv01e5O", // Example Mux playback ID
}

const GENRE_TEMPLATES: Record<string, string[]> = {
  "Horror": ["Story", "Horror Impact", "Acting", "Cinematography", "Sound Design"],
  "Comedy": ["Story", "Humor", "Acting", "Editing", "Direction"],
}

export default function VideoPage({ params }: { params: { id: string } }) {
  const [ratingScores, setRatingScores] = useState<Record<string, number>>({})
  const [strengths, setStrengths] = useState('')
  const [weaknesses, setWeaknesses] = useState('')
  const [suggestions, setSuggestions] = useState('')

  const criteria = GENRE_TEMPLATES[MOCK_VIDEO.genre] || GENRE_TEMPLATES["Comedy"]

  const averageRating = useMemo(() => {
    const scores = Object.values(ratingScores)
    if (scores.length === 0) return 0
    return scores.reduce((a, b) => a + b, 0) / scores.length
  }, [ratingScores])

  const handleScoreChange = (criterion: string, score: number) => {
    setRatingScores(prev => ({ ...prev, [criterion]: score }))
  }

  // Review Rules Logic
  const isSuggestionsMandatory = averageRating > 0 && averageRating <= 2
  const isSuggestionsEncouraged = averageRating > 2 && averageRating <= 3
  
  const canSubmitReview = () => {
    // Must rate all criteria
    if (Object.keys(ratingScores).length < criteria.length) return false
    
    // If <= 2 stars, suggestions must be at least 20 chars
    if (isSuggestionsMandatory && suggestions.trim().length < 20) return false
    
    return true
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-12">
      {/* Cinematic Player Area */}
      <div className="w-full bg-black aspect-video max-h-[70vh] flex items-center justify-center border-b border-zinc-800 relative group">
        {MOCK_VIDEO.muxPlaybackId ? (
          <MuxPlayer
            playbackId={MOCK_VIDEO.muxPlaybackId}
            metadata={{
              video_id: MOCK_VIDEO.id,
              video_title: MOCK_VIDEO.title,
              viewer_user_id: 'anonymous',
            }}
            streamType="on-demand"
            className="w-full h-full"
            primaryColor="#6366f1" // indigo-500
          />
        ) : (
          <div className="text-zinc-500 text-sm flex flex-col items-center">
            <svg className="w-12 h-12 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
            Video Processing...
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: Video Info */}
        <div className="w-full lg:w-2/3 space-y-6">
          <div>
            <div className="flex gap-2 mb-2">
              <Badge variant="secondary" className="bg-zinc-800 hover:bg-zinc-700">{MOCK_VIDEO.genre}</Badge>
              <Badge variant="outline" className="border-indigo-500 text-indigo-400">Short Film</Badge>
            </div>
            <h1 className="text-3xl font-bold">{MOCK_VIDEO.title}</h1>
            <div className="flex items-center gap-4 mt-4 text-sm text-zinc-400">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={"https://i.pravatar.cc/150?u=" + MOCK_VIDEO.uploader.username} />
                  <AvatarFallback>{MOCK_VIDEO.uploader.name[0]}</AvatarFallback>
                </Avatar>
                <span className="font-medium text-zinc-200">{MOCK_VIDEO.uploader.name}</span>
              </div>
              <span>•</span>
              <span>{MOCK_VIDEO.views} views</span>
              <span>•</span>
              <span>{MOCK_VIDEO.uploadedAt}</span>
            </div>
          </div>
          
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-4 text-sm text-zinc-300">
              {MOCK_VIDEO.description}
            </CardContent>
          </Card>
          
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle>AI Review Summary</CardTitle>
              <CardDescription>Generated by CineVerse AI based on 450 industry and audience reviews.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-indigo-950/30 border border-indigo-900 rounded p-4">
                <p className="text-sm"><strong>Consensus:</strong> A visually striking piece with intense atmosphere. Viewers praised the cinematography and sound design, though some felt the story's pacing faltered in the middle act.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-medium text-emerald-400">Top Strengths</h4>
                  <ul className="list-disc pl-4 mt-2 text-zinc-400 space-y-1">
                    <li>Lighting and Color Grading</li>
                    <li>Audio Mix / Foley</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-rose-400">Top Weaknesses</h4>
                  <ul className="list-disc pl-4 mt-2 text-zinc-400 space-y-1">
                    <li>Pacing issues</li>
                    <li>Character motivation</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Smart Review System */}
        <div className="w-full lg:w-1/3">
          <Card className="bg-zinc-900 border-zinc-800 sticky top-4 shadow-2xl">
            <CardHeader className="border-b border-zinc-800 pb-4">
              <CardTitle>Professional Review</CardTitle>
              <CardDescription>Provide granular feedback. We do not use Like/Dislike.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              
              <div className="space-y-4">
                {criteria.map(criterion => (
                  <div key={criterion} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{criterion}</span>
                      <span className="text-zinc-500">{ratingScores[criterion] || 0} / 5</span>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                          key={star} 
                          className={\`w-6 h-6 cursor-pointer transition-colors \${(ratingScores[criterion] || 0) >= star ? 'fill-amber-500 text-amber-500' : 'text-zinc-700 hover:text-zinc-500'}\`} 
                          onClick={() => handleScoreChange(criterion, star)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {averageRating > 0 && (
                <div className="border-t border-zinc-800 pt-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Overall Score:</span>
                    <Badge className={averageRating >= 4 ? "bg-emerald-500" : averageRating >= 3 ? "bg-amber-500" : "bg-rose-500"}>
                      {averageRating.toFixed(1)} / 5.0
                    </Badge>
                  </div>
                  
                  {isSuggestionsMandatory && (
                    <div className="bg-rose-950/30 border border-rose-900 text-rose-400 text-xs p-3 rounded">
                      <strong>Improvement Feedback Mandatory.</strong> Because you rated this 2 stars or below, you must provide constructive suggestions (min 20 chars).
                    </div>
                  )}

                  {isSuggestionsEncouraged && (
                    <div className="bg-amber-950/30 border border-amber-900 text-amber-400 text-xs p-3 rounded">
                      <strong>Feedback Encouraged.</strong> You rated this 3 stars. What could the creator do better?
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="strengths">Strengths (Optional)</Label>
                      <Textarea 
                        id="strengths" 
                        placeholder="What did they do well?" 
                        value={strengths}
                        onChange={e => setStrengths(e.target.value)}
                        className="bg-zinc-950 border-zinc-800 text-sm" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="weaknesses">Weaknesses (Optional)</Label>
                      <Textarea 
                        id="weaknesses" 
                        placeholder="Where did they fall short?" 
                        value={weaknesses}
                        onChange={e => setWeaknesses(e.target.value)}
                        className="bg-zinc-950 border-zinc-800 text-sm" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="suggestions">
                        Suggestions for Improvement {isSuggestionsMandatory && <span className="text-rose-500">*</span>}
                      </Label>
                      <Textarea 
                        id="suggestions" 
                        placeholder="How can they improve?" 
                        value={suggestions}
                        onChange={e => setSuggestions(e.target.value)}
                        className={\`bg-zinc-950 border-zinc-800 text-sm \${isSuggestionsMandatory && suggestions.length < 20 ? 'border-rose-900 focus-visible:ring-rose-500' : ''}\`} 
                      />
                      {isSuggestionsMandatory && (
                        <p className="text-xs text-rose-500 text-right">{suggestions.length}/20 chars</p>
                      )}
                    </div>
                  </div>

                  <Button 
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
                    disabled={!canSubmitReview()}
                  >
                    Submit Professional Review
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}