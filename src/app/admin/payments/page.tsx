'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { CheckCircle2, XCircle, Search, ExternalLink } from 'lucide-react'
import Image from 'next/image'

export default function AdminPaymentsDashboard() {
  const supabase = createClientComponentClient()
  const [requests, setRequests] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [processingId, setProcessingId] = useState<string | null>(null)

  const fetchRequests = async () => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('payment_requests')
      .select('*, users(full_name, email)')
      .order('created_at', { ascending: false })
      
    if (data) setRequests(data)
    setIsLoading(false)
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const handleAction = async (id: string, action: 'approved' | 'rejected') => {
    if (!confirm(\`Are you sure you want to mark this payment as \${action}?\`)) return

    setProcessingId(id)
    try {
      const response = await fetch('/api/admin/approve-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          paymentRequestId: id, 
          action,
          notes: \`Manual \${action} by admin\`
        })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      
      alert(\`Success: \${data.message}\`)
      fetchRequests() // Refresh the list
    } catch (err: any) {
      alert(\`Error: \${err.message}\`)
    } finally {
      setProcessingId(null)
    }
  }

  const filteredRequests = requests.filter(r => 
    r.utr_number.includes(searchTerm) || 
    r.users?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Payment Verification Queue</h1>
            <p className="text-zinc-400 mt-2">Admin Dashboard to verify UTRs and activate plans.</p>
          </div>
          <div className="flex items-center space-x-2">
            <Search className="w-5 h-5 text-zinc-500" />
            <Input 
              placeholder="Search UTR or Email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-zinc-900 border-zinc-800 w-64"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-zinc-500">Loading requests...</div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredRequests.map((req) => (
              <Card key={req.id} className="bg-zinc-900 border-zinc-800 flex flex-col md:flex-row overflow-hidden">
                
                {/* Left Side: Receipt Image */}
                <div className="w-full md:w-1/3 bg-zinc-950 flex items-center justify-center p-4 border-r border-zinc-800">
                  <a href={req.screenshot_url} target="_blank" rel="noreferrer" className="group relative block w-full aspect-[9/16] max-h-64 rounded-md overflow-hidden bg-zinc-800">
                    <img 
                      src={req.screenshot_url} 
                      alt="Payment Receipt" 
                      className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/50 transition-opacity">
                      <ExternalLink className="w-8 h-8 text-white" />
                    </div>
                  </a>
                </div>

                {/* Right Side: Details & Actions */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold">{req.users?.full_name}</h3>
                        <p className="text-zinc-400 text-sm">{req.users?.email}</p>
                      </div>
                      <Badge variant="outline" className={
                        req.status === 'approved' ? 'border-emerald-500 text-emerald-500' :
                        req.status === 'rejected' ? 'border-red-500 text-red-500' :
                        'border-amber-500 text-amber-500'
                      }>
                        {req.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                      <div>
                        <p className="text-zinc-500">Plan Requested</p>
                        <p className="font-semibold">{req.plan_id.replace('_', ' ').toUpperCase()}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Amount Sent</p>
                        <p className="font-semibold text-emerald-400">₹{req.amount}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">UTR Number</p>
                        <p className="font-mono">{req.utr_number}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Payment Date</p>
                        <p>{new Date(req.payment_date).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {req.notes && (
                      <div className="mb-4 bg-zinc-800/50 p-3 rounded text-sm">
                        <p className="text-zinc-400 font-medium mb-1">User Notes:</p>
                        <p className="text-zinc-300">{req.notes}</p>
                      </div>
                    )}
                  </div>

                  {req.status === 'pending_review' && (
                    <div className="flex space-x-3 mt-4">
                      <Button 
                        className="bg-emerald-600 hover:bg-emerald-500 flex-1"
                        disabled={processingId === req.id}
                        onClick={() => handleAction(req.id, 'approved')}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" /> 
                        {processingId === req.id ? 'Processing...' : 'Verify & Activate Plan'}
                      </Button>
                      <Button 
                        variant="destructive"
                        className="flex-1"
                        disabled={processingId === req.id}
                        onClick={() => handleAction(req.id, 'rejected')}
                      >
                        <XCircle className="w-4 h-4 mr-2" /> Reject
                      </Button>
                    </div>
                  )}

                  {req.status !== 'pending_review' && (
                    <div className="mt-4 text-sm text-zinc-500 border-t border-zinc-800 pt-4">
                      This request has been resolved. No further action can be taken.
                    </div>
                  )}

                </div>
              </Card>
            ))}

            {filteredRequests.length === 0 && (
              <div className="text-center py-12 text-zinc-500 bg-zinc-900 border border-zinc-800 rounded-lg">
                No payment requests found matching your criteria.
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
