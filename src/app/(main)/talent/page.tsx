import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// Mock Data for Talent
const MOCK_TALENT = [
  { id: 1, name: "Alex Vance", role: "Director", location: "Los Angeles", score: 4.8, verification: "Verified Director", image: "https://i.pravatar.cc/150?u=alexv", available: true, topGenre: "Horror" },
  { id: 2, name: "Sarah Chen", role: "Cinematographer", location: "New York", score: 4.9, verification: "Elite Cinematographer", image: "https://i.pravatar.cc/150?u=sarahc", available: false, topGenre: "Sci-Fi" },
  { id: 3, name: "Marcus Reed", role: "Editor", location: "London", score: 4.6, verification: "Creator", image: "https://i.pravatar.cc/150?u=marcusr", available: true, topGenre: "Comedy" },
  { id: 4, name: "Priya Sharma", role: "Actor", location: "Mumbai", score: 4.7, verification: "Verified Actor", image: "https://i.pravatar.cc/150?u=priyas", available: true, topGenre: "Drama" },
  { id: 5, name: "David Kim", role: "Producer", location: "Toronto", score: 4.5, verification: "Industry Verified", image: "https://i.pravatar.cc/150?u=davidk", available: true, topGenre: "Thriller" },
  { id: 6, name: "Elena Rostova", role: "Writer", location: "Berlin", score: 4.9, verification: "Elite Writer", image: "https://i.pravatar.cc/150?u=elenar", available: true, topGenre: "Action" },
]

export default function TalentDiscoveryPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-zinc-900 px-8 py-12">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold tracking-tight">Talent Discovery Index</h1>
          <p className="mt-4 text-zinc-400 max-w-2xl">
            Find the perfect crew for your next production. Powered by CineVerse's 30/30/20/10/10 AI ranking algorithm, 
            blending industry reviews, audience retention, and project completion rates.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 shrink-0 space-y-8">
          
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Search</h3>
            <Input placeholder="Search names, skills..." className="bg-zinc-900 border-zinc-800" />
          </div>

          <div className="space-y-4 border-t border-zinc-800 pt-6">
            <h3 className="font-medium text-lg flex items-center justify-between">
              Role
              <Badge variant="secondary" className="bg-indigo-900/50 text-indigo-400 border-none">AI Match</Badge>
            </h3>
            <div className="space-y-2">
              {['Director', 'Producer', 'Actor', 'Editor', 'Writer', 'Cinematographer'].map(role => (
                <Label key={role} className="flex items-center gap-2 font-normal cursor-pointer text-zinc-300">
                  <input type="checkbox" className="rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-indigo-600" />
                  {role}
                </Label>
              ))}
            </div>
          </div>

          <div className="space-y-4 border-t border-zinc-800 pt-6">
            <h3 className="font-medium text-lg">Verification</h3>
            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-normal cursor-pointer text-zinc-300">
                <input type="checkbox" className="rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-indigo-600" />
                Elite Status
              </Label>
              <Label className="flex items-center gap-2 font-normal cursor-pointer text-zinc-300">
                <input type="checkbox" className="rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-indigo-600" />
                Verified Professional
              </Label>
              <Label className="flex items-center gap-2 font-normal cursor-pointer text-zinc-300">
                <input type="checkbox" className="rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-indigo-600" />
                Industry Verified
              </Label>
            </div>
          </div>

          <div className="space-y-4 border-t border-zinc-800 pt-6">
            <h3 className="font-medium text-lg">Minimum Creator Score</h3>
            <div className="space-y-2 pt-2">
              <input type="range" min="0" max="5" step="0.1" className="w-full accent-indigo-600" />
              <div className="flex justify-between text-xs text-zinc-500">
                <span>0.0</span>
                <span>4.0+</span>
                <span>5.0</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-zinc-800 pt-6">
            <h3 className="font-medium text-lg">Availability</h3>
            <Label className="flex items-center gap-2 font-normal cursor-pointer text-zinc-300">
              <input type="checkbox" defaultChecked className="rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-indigo-600" />
              Currently Available
            </Label>
          </div>

          <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white">Apply Filters</Button>
        </div>

        {/* Talent Grid */}
        <div className="flex-1">
          
          <div className="flex justify-between items-center mb-6">
            <p className="text-zinc-400">{MOCK_TALENT.length} creators found</p>
            <select className="bg-zinc-900 border border-zinc-800 rounded-md px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500">
              <option>Sort by: Highest Score</option>
              <option>Sort by: Most Verified</option>
              <option>Sort by: Newest</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_TALENT.map(talent => (
              <Card key={talent.id} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer group">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="relative">
                    <Avatar className="h-24 w-24 border-2 border-zinc-800">
                      <AvatarImage src={talent.image} alt={talent.name} />
                      <AvatarFallback>{talent.name[0]}</AvatarFallback>
                    </Avatar>
                    {talent.available && (
                      <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-zinc-900 rounded-full"></span>
                    )}
                  </div>
                  
                  <h3 className="mt-4 text-lg font-semibold group-hover:text-indigo-400 transition-colors">{talent.name}</h3>
                  <p className="text-sm text-zinc-400">{talent.role}</p>
                  
                  <div className="mt-3 flex flex-col gap-2 w-full">
                    <Badge variant="outline" className={\`w-full justify-center \${talent.verification.includes('Elite') ? 'border-amber-500 text-amber-500' : 'border-indigo-500 text-indigo-400'}\`}>
                      {talent.verification}
                    </Badge>
                    <div className="flex justify-between text-sm mt-2 border-t border-zinc-800 pt-2">
                      <span className="text-zinc-500">Score</span>
                      <span className="font-bold text-white">{talent.score} <span className="text-zinc-500 text-xs font-normal">/ 5.0</span></span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

        </div>

      </div>
    </div>
  )
}