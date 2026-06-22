'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, MapPin, DollarSign, Users } from 'lucide-react'

const MOCK_CASTING_CALLS = [
  {
    id: 1,
    title: "Lead Actor - Neon Shadows",
    roleName: "Detective Vance",
    ageRange: "30-45",
    gender: "Male",
    experience: "Elite / Verified",
    location: "Los Angeles, CA",
    budget: "$1500/day",
    dates: "Oct 12 - Oct 20",
    deadline: "2026-09-01",
    status: "Open",
    applications: 45
  },
  {
    id: 2,
    title: "Cinematographer - Indie Horror",
    roleName: "Director of Photography",
    ageRange: "Any",
    gender: "Any",
    experience: "Verified Professional",
    location: "Portland, OR",
    budget: "$800/day",
    dates: "Nov 1 - Nov 5",
    deadline: "2026-10-15",
    status: "Open",
    applications: 12
  }
]

export default function CastingCallsPage() {
  const [activeTab, setActiveTab] = useState("active")

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold">Casting & Job Board</h1>
            <p className="text-zinc-400 mt-2">Manage your open casting calls and review applications.</p>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-500">Post New Role</Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="active" className="data-[state=active]:bg-zinc-800">Active Postings</TabsTrigger>
            <TabsTrigger value="drafts" className="data-[state=active]:bg-zinc-800">Drafts</TabsTrigger>
            <TabsTrigger value="closed" className="data-[state=active]:bg-zinc-800">Closed</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-6 space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {MOCK_CASTING_CALLS.map(call => (
                <Card key={call.id} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
                  <CardHeader className="flex flex-row items-start justify-between pb-2">
                    <div>
                      <CardTitle className="text-xl">{call.title}</CardTitle>
                      <CardDescription className="text-zinc-400 mt-1">{call.roleName}</CardDescription>
                    </div>
                    <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {call.status}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    
                    <div className="grid grid-cols-2 gap-y-4 mt-4 text-sm text-zinc-300">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-zinc-500" />
                        {call.location}
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-zinc-500" />
                        {call.budget}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-zinc-500" />
                        {call.dates}
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-zinc-500" />
                        {call.experience}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-zinc-800 flex justify-between items-center">
                      <div className="text-sm">
                        <span className="text-zinc-400">Deadline: </span>
                        <span className="text-rose-400 font-medium">{call.deadline}</span>
                      </div>
                      
                      <Button variant="outline" className="border-indigo-500 text-indigo-400 hover:bg-indigo-950">
                        Review {call.applications} Applications
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

          </TabsContent>
        </Tabs>

      </div>
    </div>
  )
}
