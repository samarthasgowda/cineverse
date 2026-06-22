import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function PortfolioPage({ params }: { params: { username: string } }) {
  // In production, fetch this from Supabase using the username/id
  const mockUser = {
    name: "Alex Vance",
    username: params.username,
    role: "Director & Cinematographer",
    verificationLevel: 3,
    badge: "Verified Director",
    bio: "Award-winning independent filmmaker specializing in sci-fi and thriller shorts. Over 10 years of experience in visual storytelling.",
    location: "Los Angeles, CA",
    portfolioScore: 4.8,
    skills: ["Directing", "Cinematography", "Color Grading", "DaVinci Resolve", "RED Cameras"],
    profileImage: "https://i.pravatar.cc/150?u=" + params.username,
    coverImage: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2000&auto=format&fit=crop",
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Cover Image */}
      <div 
        className="h-64 md:h-80 w-full bg-zinc-900 bg-cover bg-center relative"
        style={{ backgroundImage: \`url(\${mockUser.coverImage})\` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar / Profile Card */}
          <div className="w-full md:w-1/3 lg:w-1/4">
            <Card className="bg-zinc-900 border-zinc-800 text-white shadow-2xl">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-32 w-32 border-4 border-zinc-950">
                    <AvatarImage src={mockUser.profileImage} alt={mockUser.name} />
                    <AvatarFallback>{mockUser.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <h1 className="mt-4 text-2xl font-bold">{mockUser.name}</h1>
                  <p className="text-zinc-400">@{mockUser.username}</p>
                  
                  <div className="mt-2 flex gap-2">
                    <Badge variant="default" className="bg-indigo-600 hover:bg-indigo-500">
                      {mockUser.badge}
                    </Badge>
                  </div>
                  
                  <p className="mt-4 text-sm text-zinc-300">
                    {mockUser.bio}
                  </p>

                  <div className="mt-6 w-full space-y-3">
                    <Button className="w-full bg-white text-black hover:bg-zinc-200">
                      Send Proposal
                    </Button>
                    <Button variant="outline" className="w-full border-zinc-700 hover:bg-zinc-800">
                      View Showreel
                    </Button>
                  </div>
                </div>

                <div className="mt-8 border-t border-zinc-800 pt-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-zinc-400">Location</h3>
                    <p className="text-sm mt-1">{mockUser.location}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-zinc-400">Portfolio Score</h3>
                    <p className="text-lg font-bold text-amber-500">{mockUser.portfolioScore} <span className="text-sm text-zinc-500 font-normal">/ 5.0</span></p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-zinc-400">Skills</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {mockUser.skills.map((skill, i) => (
                        <Badge key={i} variant="secondary" className="bg-zinc-800 text-zinc-300">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="w-full md:w-2/3 lg:w-3/4 mt-8 md:mt-24">
            <Tabs defaultValue="filmography" className="w-full">
              <TabsList className="bg-zinc-900 border-b border-zinc-800 w-full justify-start rounded-none h-12 p-0">
                <TabsTrigger value="filmography" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 rounded-none h-full px-6">
                  Filmography
                </TabsTrigger>
                <TabsTrigger value="showreels" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 rounded-none h-full px-6">
                  Showreels
                </TabsTrigger>
                <TabsTrigger value="awards" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 rounded-none h-full px-6">
                  Awards
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="filmography" className="mt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Mock Video Cards */}
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Card key={i} className="bg-zinc-900 border-zinc-800 overflow-hidden group cursor-pointer hover:border-zinc-700 transition-colors">
                      <div className="aspect-video bg-zinc-800 relative">
                        <img 
                          src={\`https://images.unsplash.com/photo-\${1500000000000 + i}?q=80&w=600&auto=format&fit=crop\`} 
                          alt="Thumbnail" 
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                        <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs font-medium">
                          12:45
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-lg line-clamp-1">Neon Shadows (Short Film)</h3>
                        <p className="text-zinc-400 text-sm mt-1">Role: Director</p>
                        <div className="flex items-center gap-2 mt-3 text-xs text-zinc-500">
                          <span>1.2M views</span>
                          <span>•</span>
                          <span>2 months ago</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="showreels" className="mt-6">
                <Card className="bg-zinc-900 border-zinc-800 p-8 text-center text-zinc-500">
                  Showreels will be displayed here.
                </Card>
              </TabsContent>
              
              <TabsContent value="awards" className="mt-6">
                <Card className="bg-zinc-900 border-zinc-800 p-8 text-center text-zinc-500">
                  Festival awards will be displayed here.
                </Card>
              </TabsContent>
            </Tabs>
          </div>

        </div>
      </div>
    </div>
  )
}