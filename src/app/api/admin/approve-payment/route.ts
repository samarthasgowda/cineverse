import { NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

// We need the service role key to bypass RLS for ledger entries on behalf of the admin
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify Admin Role
    const { data: adminUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 })
    }

    const { paymentRequestId, action, notes } = await req.json()

    if (!paymentRequestId || !['approved', 'rejected'].includes(action)) {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 })
    }

    // 1. Fetch the original payment request
    const { data: request, error: fetchErr } = await supabaseAdmin
      .from('payment_requests')
      .select('*')
      .eq('id', paymentRequestId)
      .single()

    if (fetchErr || !request) throw new Error('Payment request not found')
    if (request.status !== 'pending_review' && request.status !== 'under_verification') {
      throw new Error(\`Payment is already \${request.status}\`)
    }

    // 2. Update Request Status
    await supabaseAdmin
      .from('payment_requests')
      .update({ status: action })
      .eq('id', paymentRequestId)

    // 3. Log Admin Audit Trail
    await supabaseAdmin
      .from('payment_verifications')
      .insert({
        payment_request_id: paymentRequestId,
        admin_id: user.id,
        action: action,
        admin_notes: notes
      })

    // 4. Handle Approval Logic (Granting Plans & Credits)
    if (action === 'approved') {
      
      // Update User Plan
      await supabaseAdmin
        .from('users')
        .update({ active_plan: request.plan_id })
        .eq('id', request.user_id)

      // Grant Proposal Credits via Ledger
      let creditGrant = 0
      if (request.plan_id === 'industry_pro') creditGrant = 100
      if (request.plan_id === 'production_enterprise') creditGrant = 10000 // Effectively unlimited

      if (creditGrant > 0) {
        await supabaseAdmin
          .from('credit_transactions')
          .insert({
            user_id: request.user_id,
            amount: creditGrant,
            transaction_type: 'subscription_grant',
            description: 'Manual Payment Verification Grant',
            reference_id: paymentRequestId
          })
      }

      // Log Subscription Activation
      await supabaseAdmin
        .from('subscription_activations')
        .insert({
          user_id: request.user_id,
          plan_id: request.plan_id,
          activated_by_admin_id: user.id,
          payment_request_id: paymentRequestId
        })
    }

    return NextResponse.json({ status: 'ok', message: \`Payment \${action} successfully.\` })

  } catch (error: any) {
    console.error('Admin Approval Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
