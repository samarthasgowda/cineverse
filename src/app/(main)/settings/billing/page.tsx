'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, CreditCard, Receipt, Zap } from 'lucide-react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

// We extend the Window interface to recognize the Razorpay checkout script
declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function BillingDashboardPage() {
  const supabase = createClientComponentClient()
  const [user, setUser] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [credits, setCredits] = useState(0)
  const [activePlan, setActivePlan] = useState('free')

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        setUser(data.user)
        // Fetch extended user profile data (credits, plan)
        const { data: profile } = await supabase
          .from('users')
          .select('proposal_credits_balance, active_plan')
          .eq('id', data.user.id)
          .single()
          
        if (profile) {
          setCredits(profile.proposal_credits_balance)
          setActivePlan(profile.active_plan)
        }
      }
    }
    fetchUser()
  }, [])

  const handleSubscribe = async (planId: string) => {
    if (!user) return
    setIsProcessing(true)

    try {
      // 1. Load Razorpay Script
      const isLoaded = await loadRazorpayScript()
      if (!isLoaded) {
        alert("Failed to load Razorpay SDK. Check your connection.")
        setIsProcessing(false)
        return
      }

      // 2. Call our backend to generate a Subscription ID
      const response = await fetch('/api/billing/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, planId })
      })
      const data = await response.json()

      if (!response.ok || !data.subscriptionId) {
        throw new Error(data.error || "Failed to initiate subscription")
      }

      // 3. Open Razorpay Checkout Modal
      const options = {
        key: data.keyId,
        subscription_id: data.subscriptionId,
        name: "CineVerse",
        description: "Professional Subscription",
        image: "https://i.imgur.com/your-logo.png", // Replace with actual logo URL
        handler: function (response: any) {
          // In production, the webhook actually handles the fulfillment securely.
          // This client-side handler is mostly to show a success UI state to the user.
          alert(\`Payment successful! Payment ID: \${response.razorpay_payment_id}\`)
          
          // Optimistically update the UI while webhook processes
          setActivePlan(planId)
          if (planId === 'industry_pro') setCredits(prev => prev + 100)
        },
        prefill: {
          email: user.email,
        },
        theme: {
          color: "#4f46e5" // indigo-600
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', function (response: any){
        alert(\`Payment Failed: \${response.error.description}\`)
      })
      rzp.open()

    } catch (err: any) {
      alert(err.message)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Plans</h1>
          <p className="text-zinc-400 mt-2">Manage your subscriptions, proposal credits, and invoices.</p>
        </div>

        {/* Current Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Current Plan</CardTitle>
              <Zap className="h-4 w-4 text-indigo-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold uppercase">{activePlan.replace('_', ' ')}</div>
              <p className="text-xs text-zinc-500 mt-1">Billed via Razorpay</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Proposal Credits</CardTitle>
              <CreditCard className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activePlan === 'production_enterprise' ? 'Unlimited' : credits}</div>
              <p className="text-xs text-zinc-500 mt-1">Available for casting & hiring</p>
            </CardContent>
          </Card>
        </div>

        {/* Plans */}
        <h2 className="text-2xl font-semibold pt-8">Upgrade Your Account</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Creator Premium */}
          <Card className="bg-zinc-900 border-zinc-800 flex flex-col">
            <CardHeader>
              <CardTitle>Creator Premium</CardTitle>
              <CardDescription>For ambitious filmmakers.</CardDescription>
              <div className="mt-4 text-3xl font-bold">₹999<span className="text-lg font-normal text-zinc-500">/mo</span></div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <FeatureItem text="Advanced Analytics" />
              <FeatureItem text="AI Script Analysis Credits" />
              <FeatureItem text="Enhanced Discovery Ranking" />
              <FeatureItem text="Custom Portfolio Themes" />
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-zinc-800 hover:bg-zinc-700" 
                onClick={() => handleSubscribe('creator_premium')}
                disabled={isProcessing || activePlan === 'creator_premium'}
              >
                {activePlan === 'creator_premium' ? 'Current Plan' : 'Subscribe'}
              </Button>
            </CardFooter>
          </Card>

          {/* Industry Professional */}
          <Card className="bg-zinc-900 border-indigo-500/50 shadow-[0_0_30px_-5px_rgba(79,70,229,0.3)] relative flex flex-col">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Badge className="bg-indigo-600">Most Popular</Badge>
            </div>
            <CardHeader>
              <CardTitle>Industry Professional</CardTitle>
              <CardDescription>For casting directors and agents.</CardDescription>
              <div className="mt-4 text-3xl font-bold">₹4,999<span className="text-lg font-normal text-zinc-500">/mo</span></div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <FeatureItem text="100 Proposal Credits / month" />
              <FeatureItem text="Advanced Talent Search & CRM" />
              <FeatureItem text="Post Casting Calls" />
              <FeatureItem text="AI Talent Match Engine" />
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-indigo-600 hover:bg-indigo-500"
                onClick={() => handleSubscribe('industry_pro')}
                disabled={isProcessing || activePlan === 'industry_pro'}
              >
                {activePlan === 'industry_pro' ? 'Current Plan' : 'Subscribe via Razorpay'}
              </Button>
            </CardFooter>
          </Card>

          {/* Production Enterprise */}
          <Card className="bg-zinc-900 border-zinc-800 flex flex-col">
            <CardHeader>
              <CardTitle>Production House</CardTitle>
              <CardDescription>For large scale studios.</CardDescription>
              <div className="mt-4 text-3xl font-bold">₹19,999<span className="text-lg font-normal text-zinc-500">/mo</span></div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <FeatureItem text="Unlimited Proposal Credits" />
              <FeatureItem text="Full Team Management (RBAC)" />
              <FeatureItem text="Production CRM & Pipelines" />
              <FeatureItem text="Dedicated Account Manager" />
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-zinc-800 hover:bg-zinc-700"
                onClick={() => handleSubscribe('production_enterprise')}
                disabled={isProcessing || activePlan === 'production_enterprise'}
              >
                 {activePlan === 'production_enterprise' ? 'Current Plan' : 'Subscribe'}
              </Button>
            </CardFooter>
          </Card>

        </div>

      </div>
    </div>
  )
}

function FeatureItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2 className="w-5 h-5 text-indigo-500" />
      <span className="text-sm text-zinc-300">{text}</span>
    </div>
  )
}
