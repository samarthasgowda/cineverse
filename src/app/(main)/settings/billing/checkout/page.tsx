'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from '@/lib/supabase/client'
import { QrCode, Upload, CheckCircle2 } from 'lucide-react'

const PLAN_PRICES: Record<string, number> = {
  'creator_premium': 999,
  'industry_pro': 4999,
  'production_enterprise': 19999
}

const PLAN_NAMES: Record<string, string> = {
  'creator_premium': 'Creator Premium',
  'industry_pro': 'Industry Professional',
  'production_enterprise': 'Production Enterprise'
}

function CheckoutForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const planId = searchParams.get('plan') || 'creator_premium'
  const amount = PLAN_PRICES[planId] || 999

  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  
  const [utrNumber, setUtrNumber] = useState('')
  const [paymentDate, setPaymentDate] = useState('')
  const [notes, setNotes] = useState('')
  const [file, setFile] = useState<File | null>(null)
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser()
      if (data.user) setUser(data.user)
    }
    fetchUser()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !file || !utrNumber || !paymentDate) return
    
    setIsSubmitting(true)
    try {
      // 1. Upload Screenshot to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const filePath = `\${user.id}/\${Date.now()}.\${fileExt}`
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment_receipts')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('payment_receipts')
        .getPublicUrl(filePath)

      // 2. Create Payment Request Record
      const { error: dbError } = await supabase
        .from('payment_requests')
        .insert({
          user_id: user.id,
          plan_id: planId,
          amount: amount,
          utr_number: utrNumber,
          screenshot_url: publicUrl,
          payment_date: paymentDate,
          notes: notes,
          status: 'pending_review'
        })

      if (dbError) throw dbError

      setIsSuccess(true)
    } catch (error: any) {
      alert(`Error submitting payment: \${error.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white p-8 flex items-center justify-center">
        <Card className="max-w-md bg-zinc-900 border-zinc-800 text-center py-8">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="h-16 w-16 text-emerald-500" />
            </div>
            <CardTitle className="text-2xl">Payment Submitted</CardTitle>
            <CardDescription>
              Your payment proof has been successfully uploaded.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-zinc-400">
              Our team will verify your UTR number (\${utrNumber}) against our bank records. 
              <strong> Verification typically takes 1–5 business days.</strong>
            </p>
            <p className="text-zinc-400">
              You will receive an email notification once your <strong>{PLAN_NAMES[planId]}</strong> plan is activated.
            </p>
          </CardContent>
          <CardFooter>
            <Button className="w-full bg-zinc-800" onClick={() => router.push('/settings/billing')}>
              Return to Billing
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Complete Your Payment</h1>
          <p className="text-zinc-400 mt-2">Scan the QR code below to pay securely via UPI.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column: QR Code & Instructions */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
              <CardDescription>Plan: {PLAN_NAMES[planId]}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
              
              <div className="bg-white p-4 rounded-xl">
                {/* Placeholder for real QR Code Image */}
                <div className="w-48 h-48 bg-zinc-200 flex items-center justify-center rounded-lg border-2 border-dashed border-zinc-400">
                  <QrCode className="h-16 w-16 text-zinc-400" />
                </div>
              </div>

              <div className="w-full space-y-4 text-center md:text-left">
                <div className="bg-zinc-800/50 p-4 rounded-lg flex justify-between items-center">
                  <span className="text-zinc-400">Amount due</span>
                  <span className="text-2xl font-bold">₹{amount}</span>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-zinc-400">UPI ID</p>
                  <p className="font-mono text-lg">cineverse@bankname</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-zinc-400">Account Holder</p>
                  <p className="font-medium text-lg">CineVerse Media Pvt. Ltd.</p>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* Right Column: Upload Proof */}
          <Card className="bg-zinc-900 border-zinc-800">
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Upload Proof of Payment</CardTitle>
                <CardDescription>Enter the transaction details after successful payment.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                <div className="space-y-2">
                  <Label htmlFor="utr">UTR / Reference Number *</Label>
                  <Input 
                    id="utr" 
                    required 
                    placeholder="e.g. 308412345678" 
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    className="bg-zinc-950 border-zinc-800"
                  />
                  <p className="text-xs text-zinc-500">The 12-digit transaction ID from your banking app.</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Payment Date *</Label>
                  <Input 
                    id="date" 
                    type="date" 
                    required 
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="bg-zinc-950 border-zinc-800"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file">Payment Screenshot *</Label>
                  <Input 
                    id="file" 
                    type="file" 
                    accept="image/*" 
                    required 
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="bg-zinc-950 border-zinc-800 cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea 
                    id="notes" 
                    placeholder="Any name mismatches or special instructions..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-zinc-950 border-zinc-800 min-h-[100px]"
                  />
                </div>

              </CardContent>
              <CardFooter>
                <Button 
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-500"
                  disabled={!file || !utrNumber || !paymentDate || isSubmitting}
                >
                  {isSubmitting ? 'Uploading...' : 'Submit Payment for Verification'}
                </Button>
              </CardFooter>
            </form>
          </Card>

        </div>
      </div>
    </div>
  )
}

export default function ManualCheckoutPage() {
  return (
    <Suspense fallback={<div>Loading checkout...</div>}>
      <CheckoutForm />
    </Suspense>
  )
}
