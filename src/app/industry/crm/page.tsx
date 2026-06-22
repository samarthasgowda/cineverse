'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

// Mock Data
const MOCK_COLUMNS = [
  { id: 'saved', title: 'Saved Talent', color: 'bg-zinc-800' },
  { id: 'contacted', title: 'Contacted (Proposals)', color: 'bg-indigo-900/50' },
  { id: 'negotiating', title: 'Negotiating', color: 'bg-amber-900/50' },
  { id: 'hired', title: 'Hired / Contracted', color: 'bg-emerald-900/50' }
]

const MOCK_TALENT_ITEMS = [
  { id: 1, columnId: 'saved', name: "Alex Vance", role: "Director", score: 4.8, image: "https://i.pravatar.cc/150?u=alexv", project: "Neon Shadows" },
  { id: 2, columnId: 'saved', name: "Sarah Chen", role: "Cinematographer", score: 4.9, image: "https://i.pravatar.cc/150?u=sarahc", project: "Neon Shadows" },
  { id: 3, columnId: 'contacted', name: "Marcus Reed", role: "Editor", score: 4.6, image: "https://i.pravatar.cc/150?u=marcusr", project: "Commercial A" },
  { id: 4, columnId: 'negotiating', name: "Priya Sharma", role: "Actor", score: 4.7, image: "https://i.pravatar.cc/150?u=priyas", project: "Indie Feature" },
]

export default function IndustryCRMPage() {
  const [items, setItems] = useState(MOCK_TALENT_ITEMS)

  // A very simple mock for moving items between columns
  const moveItem = (itemId: number, newColumnId: string) => {
    setItems(prev => prev.map(item => item.id === itemId ? { ...item, columnId: newColumnId } : item))
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold">Talent CRM Pipeline</h1>
            <p className="text-zinc-400 mt-2">Manage your shortlists, ongoing negotiations, and hired talent.</p>
          </div>
          <div className="flex gap-4">
            <div className="text-right">
              <p className="text-sm text-zinc-400">Proposal Credits</p>
              <p className="font-bold text-indigo-400">82 / 100</p>
            </div>
            <Button className="bg-indigo-600 hover:bg-indigo-500">New List</Button>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="flex gap-6 overflow-x-auto pb-8">
          {MOCK_COLUMNS.map(column => {
            const columnItems = items.filter(i => i.columnId === column.id)
            
            return (
              <div key={column.id} className={\`flex-1 min-w-[300px] rounded-lg border border-zinc-800 bg-zinc-900/50 p-4\`}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold">{column.title}</h3>
                  <Badge variant="secondary" className="bg-zinc-800">{columnItems.length}</Badge>
                </div>
                
                <div className="space-y-4">
                  {columnItems.map(item => (
                    <Card key={item.id} className="bg-zinc-900 border-zinc-800 cursor-grab active:cursor-grabbing hover:border-zinc-700">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={item.image} />
                            <AvatarFallback>{item.name[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{item.name}</h4>
                            <p className="text-xs text-zinc-400">{item.role}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="border-indigo-500/30 text-indigo-400 text-xs">
                              {item.score.toFixed(1)}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center">
                          <span className="text-xs text-zinc-500">Project: {item.project}</span>
                          
                          {/* Mock Action Menu for Kanban */}
                          <select 
                            className="bg-zinc-950 border border-zinc-800 text-xs rounded px-2 py-1 text-zinc-400 outline-none"
                            value={item.columnId}
                            onChange={(e) => moveItem(item.id, e.target.value)}
                          >
                            {MOCK_COLUMNS.map(c => (
                              <option key={c.id} value={c.id}>Move to {c.title}</option>
                            ))}
                          </select>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {columnItems.length === 0 && (
                    <div className="border-2 border-dashed border-zinc-800 rounded-lg h-24 flex items-center justify-center text-sm text-zinc-500">
                      Drag talent here
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
