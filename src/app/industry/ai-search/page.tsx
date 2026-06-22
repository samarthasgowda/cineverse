'use client'

import { useState } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Search, Bot, ArrowRight, MapPin } from 'lucide-react'

// Mock Data Results
const MOCK_RESULTS = [
  { id: 1, name: "Priya Sharma", role: "Actor", location: "Mumbai", score: 4.7, verification: "Verified Actor", image: "https://i.pravatar.cc/150?u=priyas", topGenre: "Comedy" },
  { id: 2, name: "Elena Rostova", role: "Actor", location: "Berlin", score: 4.9, verification: "Elite Actor", image: "https://i.pravatar.cc/150?u=elenar", topGenre: "Comedy" },
]

export default function AITalentSearchPage() {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [results, setResults] = useState<any[] | null>(null)
  const [parsedFilters, setParsedFilters] = useState<any | null>(null)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query) return

    setIsSearching(true)
    
    // Simulate AI Translation Delay
    setTimeout(() => {
      setParsedFilters({
        roles: ['Actor'],
        genres: ['Comedy'],
        queryMatch: true
      })
      setResults(MOCK_RESULTS)
      setIsSearching(false)
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4 py-12">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-indigo-900/30 rounded-2xl flex items-center justify-center border border-indigo-500/30">
              <Bot className="w-8 h-8 text-indigo-400" />
            </div>
          </div>
          <h1 className="text-4xl font-bold">AI Talent Match Assistant</h1>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Describe the talent you need in natural language. CineVerse AI will translate your prompt into complex filters and find the perfect match.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative max-w-3xl mx-auto">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="h-6 w-6 text-indigo-400" />
          </div>
          <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., 'Find actors with comedy experience located in Berlin or Mumbai...'"
            className="w-full pl-14 pr-32 py-8 text-lg bg-zinc-900 border-zinc-700 focus-visible:ring-indigo-500 rounded-2xl shadow-2xl"
          />
          <div className="absolute inset-y-2 right-2 flex items-center">
            <Button 
              type="submit" 
              disabled={isSearching || !query}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-6 rounded-xl text-md"
            >
              {isSearching ? "Thinking..." : "Match Talent"}
            </Button>
          </div>
        </form>

        {/* AI Translation State */}
        {parsedFilters && (
          <div className="max-w-3xl mx-auto flex items-center gap-4 bg-indigo-950/20 border border-indigo-900/50 p-4 rounded-xl animate-in fade-in duration-500">
            <Bot className="w-5 h-5 text-indigo-400" />
            <span className="text-sm text-zinc-300">AI identified parameters:</span>
            <div className="flex gap-2">
              {parsedFilters.roles.map((r: string) => <Badge key={r} variant="secondary" className="bg-indigo-900/40 text-indigo-300">{r}</Badge>)}
              {parsedFilters.genres.map((g: string) => <Badge key={g} variant="secondary" className="bg-purple-900/40 text-purple-300">{g}</Badge>)}
            </div>
          </div>
        )}

        {/* Results Grid */}
        {results && (
          <div className="pt-8 animate-in slide-in-from-bottom-8 duration-700">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              Top AI Matches <Badge className="bg-emerald-500">{results.length} Found</Badge>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map(talent => (
                <Card key={talent.id} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-16 w-16 border border-zinc-800">
                        <AvatarImage src={talent.image} alt={talent.name} />
                        <AvatarFallback>{talent.name[0]}</AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-semibold">{talent.name}</h3>
                            <p className="text-sm text-indigo-400">{talent.role} • {talent.topGenre}</p>
                          </div>
                          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                            {talent.score.toFixed(1)} / 5.0
                          </Badge>
                        </div>
                        
                        <div className="mt-3 flex items-center gap-4 text-sm text-zinc-400">
                          <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {talent.location}</span>
                          <Badge variant="secondary" className="bg-zinc-800">{talent.verification}</Badge>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <Button className="flex-1 bg-indigo-600 hover:bg-indigo-500">Send Proposal</Button>
                      <Button variant="outline" className="border-zinc-700 hover:bg-zinc-800">View Portfolio</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
