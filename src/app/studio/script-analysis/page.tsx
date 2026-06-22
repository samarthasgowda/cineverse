'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { UploadCloud, FileText, CheckCircle2, AlertCircle } from 'lucide-react'

// Mocking the result from our Gemini provider
import { ScriptAnalysisResult } from '@/lib/ai/provider'

const MOCK_RESULT: ScriptAnalysisResult = {
  score_structure: 8.5,
  score_character: 9.0,
  score_dialogue: 7.5,
  score_pacing: 6.0,
  score_commercial_potential: 8.0,
  genre_fit: "Excellent fit for elevated sci-fi/thriller.",
  audience_appeal: "High appeal for A24/Neon demographics.",
  production_complexity: "Moderate. Requires significant VFX for the third act.",
  detailed_feedback: [
    { category: "Pacing", comment: "The second act drags slightly. Consider combining scenes 45 and 46.", score: 6 },
    { category: "Dialogue", comment: "The protagonist's internal monologue could be better shown through action rather than voiceover.", score: 7 }
  ]
}

export default function ScriptAnalysisPage() {
  const [isUploading, setIsUploading] = useState(false)
  const [result, setResult] = useState<ScriptAnalysisResult | null>(null)

  const handleUpload = () => {
    setIsUploading(true)
    // Simulate AI processing delay
    setTimeout(() => {
      setResult(MOCK_RESULT)
      setIsUploading(false)
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="border-b border-zinc-800 pb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">CineVerse AI Script Intelligence</h1>
          <p className="text-zinc-400 mt-2">Upload your screenplay PDF for a comprehensive structural and commercial analysis powered by Gemini 1.5 Pro.</p>
        </div>

        {/* Upload Zone */}
        {!result && (
          <Card className="bg-zinc-900 border-zinc-800 border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center">
              <div className="h-20 w-20 bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
                <UploadCloud className="w-10 h-10 text-indigo-400" />
              </div>
              <h3 className="text-xl font-medium mb-2">Upload your Screenplay</h3>
              <p className="text-zinc-500 mb-8 max-w-sm">Accepted formats: PDF (.pdf) or Final Draft (.fdx). Maximum file size 20MB.</p>
              <Button 
                onClick={handleUpload} 
                disabled={isUploading}
                className="bg-indigo-600 hover:bg-indigo-500 w-48"
              >
                {isUploading ? "Analyzing..." : "Select File"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Analysis Results */}
        {result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-indigo-400" />
                <h2 className="text-2xl font-bold">Neon_Shadows_Draft3.pdf</h2>
              </div>
              <Button variant="outline" className="border-zinc-700 text-zinc-300" onClick={() => setResult(null)}>Analyze Another Script</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Scoring Radar/Grid */}
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle>Core Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <MetricRow label="Story Structure" score={result.score_structure} />
                  <MetricRow label="Character Dev." score={result.score_character} />
                  <MetricRow label="Dialogue Quality" score={result.score_dialogue} />
                  <MetricRow label="Pacing" score={result.score_pacing} />
                  <MetricRow label="Commercial Pot." score={result.score_commercial_potential} />
                </CardContent>
              </Card>

              {/* Commercial Analysis */}
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle>Market Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-2">Genre Fit</h4>
                    <p className="text-sm">{result.genre_fit}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-2">Audience Appeal</h4>
                    <p className="text-sm">{result.audience_appeal}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-2">Production Complexity</h4>
                    <p className="text-sm">{result.production_complexity}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Feedback */}
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle>Actionable Feedback</CardTitle>
                <CardDescription>Generated notes to improve the next draft.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.detailed_feedback.map((f, idx) => (
                  <div key={idx} className="flex gap-4 items-start bg-black/20 p-4 rounded-lg border border-zinc-800/50">
                    {f.score && f.score > 7 ? (
                       <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                       <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-medium text-sm text-indigo-300">{f.category}</h4>
                      <p className="text-sm text-zinc-300 mt-1">{f.comment}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

          </div>
        )}

      </div>
    </div>
  )
}

function MetricRow({ label, score }: { label: string, score: number }) {
  // Simple progress bar
  const pct = (score / 10) * 100
  const colorClass = score >= 8 ? 'bg-emerald-500' : score >= 6 ? 'bg-amber-500' : 'bg-rose-500'

  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="w-32 text-zinc-400 font-medium">{label}</div>
      <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div className={`h-full \${colorClass}`} style={{ width: `\${pct}%` }} />
      </div>
      <div className="w-8 text-right font-bold">{score.toFixed(1)}</div>
    </div>
  )
}
