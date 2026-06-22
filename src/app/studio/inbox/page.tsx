'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Paperclip, Send, FileText, FileSignature } from 'lucide-react'

// Mock Data
const MOCK_PROPOSALS = [
  {
    id: 1,
    sender: { name: "Paramount Indie", role: "Production House", image: "https://i.pravatar.cc/150?u=paramount" },
    title: "Cinematographer for 'Echoes'",
    status: "Negotiating",
    lastMessage: "Can we review the NDA before proceeding?",
    time: "2 hours ago"
  },
  {
    id: 2,
    sender: { name: "David Kim", role: "Director", image: "https://i.pravatar.cc/150?u=davidk" },
    title: "Editor role - Short Film",
    status: "Accepted",
    lastMessage: "Great! The contract is attached.",
    time: "1 day ago"
  }
]

const MOCK_CHAT = [
  { id: 1, senderId: 'industry', text: "Hi Alex, we loved your recent short film. We're looking for a DP for an upcoming sci-fi feature. Are you available in November?", time: "10:00 AM" },
  { id: 2, senderId: 'me', text: "Thanks! Yes, I am open for freelance work in November. Can you share more details about the budget and shooting schedule?", time: "10:15 AM" },
  { id: 3, senderId: 'industry', text: "Absolutely. I've attached the initial brief and a standard NDA.", time: "11:30 AM", attachments: [{ type: 'NDA', name: 'NDA_Echoes_Standard.pdf' }] },
]

export default function InboxPage() {
  const [activeProposal, setActiveProposal] = useState(MOCK_PROPOSALS[0])
  const [message, setMessage] = useState('')

  return (
    <div className="min-h-[calc(100vh-64px)] flex bg-zinc-950 text-white">
      
      {/* Left Pane: Threads */}
      <div className="w-1/3 max-w-md border-r border-zinc-800 bg-zinc-950 flex flex-col">
        <div className="p-4 border-b border-zinc-800">
          <h2 className="text-xl font-bold mb-4">Inbox & Negotiations</h2>
          <Input placeholder="Search proposals..." className="bg-zinc-900 border-zinc-800" />
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {MOCK_PROPOSALS.map(prop => (
            <div 
              key={prop.id}
              onClick={() => setActiveProposal(prop)}
              className={\`p-4 border-b border-zinc-800 cursor-pointer transition-colors \${activeProposal.id === prop.id ? 'bg-zinc-900' : 'hover:bg-zinc-900/50'}\`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={prop.sender.image} />
                    <AvatarFallback>{prop.sender.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold text-sm">{prop.sender.name}</h4>
                    <p className="text-xs text-zinc-400">{prop.title}</p>
                  </div>
                </div>
                <Badge variant="outline" className={\`text-xs \${prop.status === 'Negotiating' ? 'border-amber-500 text-amber-500' : 'border-emerald-500 text-emerald-400'}\`}>
                  {prop.status}
                </Badge>
              </div>
              <p className="text-sm text-zinc-400 truncate mt-2">{prop.lastMessage}</p>
              <p className="text-xs text-zinc-600 text-right mt-1">{prop.time}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Pane: Chat */}
      <div className="flex-1 flex flex-col bg-zinc-950">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/30">
          <div>
            <h3 className="font-bold text-lg">{activeProposal.title}</h3>
            <p className="text-sm text-zinc-400">Negotiating with {activeProposal.sender.name}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-indigo-500 text-indigo-400 hover:bg-indigo-950">
              <FileSignature className="w-4 h-4 mr-2" />
              Sign Contract
            </Button>
            <Button className="bg-emerald-600 hover:bg-emerald-500 text-white">Accept Proposal</Button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {MOCK_CHAT.map(msg => (
            <div key={msg.id} className={\`flex \${msg.senderId === 'me' ? 'justify-end' : 'justify-start'}\`}>
              <div className={\`max-w-[70%] \${msg.senderId === 'me' ? 'bg-indigo-600' : 'bg-zinc-800'} rounded-lg p-4\`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
                
                {msg.attachments && (
                  <div className="mt-4 space-y-2">
                    {msg.attachments.map((att, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-black/20 p-3 rounded border border-white/10 cursor-pointer hover:bg-black/30">
                        <FileText className="w-5 h-5 text-indigo-300" />
                        <span className="text-sm font-medium">{att.name}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                <p className={\`text-xs mt-2 \${msg.senderId === 'me' ? 'text-indigo-200' : 'text-zinc-500'} text-right\`}>
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950">
          <div className="flex items-end gap-4 bg-zinc-900 border border-zinc-800 rounded-lg p-2 focus-within:border-indigo-500 transition-colors">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white shrink-0">
              <Paperclip className="w-5 h-5" />
            </Button>
            
            <Textarea 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              className="min-h-[80px] bg-transparent border-0 focus-visible:ring-0 resize-none p-2"
            />
            
            <Button className="bg-indigo-600 hover:bg-indigo-500 shrink-0 mb-1">
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
          </div>
        </div>

      </div>
    </div>
  )
}
