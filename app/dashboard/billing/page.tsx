"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"
import { PRICING_PLANS } from "@/lib/pricing"
import { PricingCard } from "@/components/dashboard/pricing-card"
import { BillingInfo } from "@/components/dashboard/billing-info"
import { AlertCircle } from "lucide-react"

export default function BillingPage() {
  const { user, addSubscription, subscriptions } = useStore()
  const [showBillingInfo, setShowBillingInfo] = useState(true)

  const userSubscription = subscriptions.find((s) => s.userId === user?.id)
  const currentPlanId = userSubscription?.planId

  const handleSelectPlan = (planId: string) => {
    if (!user) return

    // Cancel existing subscription if any
    if (userSubscription) {
      // In a real app, this would call a backend API to handle cancellation
    }

    // Create new subscription
    const plan = PRICING_PLANS.find((p) => p.id === planId)
    if (!plan) return

    // Remove old subscription if exists
    if (userSubscription) {
      // This would be handled by updateSubscription in a real scenario
    }

    const newDate = new Date()
    newDate.setMonth(newDate.getMonth() + 1)

    addSubscription({
      id: crypto.randomUUID(),
      userId: user.id,
      planId,
      status: "active",
      startDate: new Date().toISOString().split("T")[0],
      renewalDate: newDate.toISOString().split("T")[0],
      amount: plan.price,
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing & Subscription</h1>
        <p className="text-sm text-gray-600 mt-1">Manage your subscription and payment information</p>
      </div>

      {showBillingInfo && userSubscription && (
        <div className="mb-6">
          <BillingInfo />
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing Plans</h2>
        <p className="text-sm text-gray-600 mb-6">Choose the plan that best fits your fleet management needs</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRICING_PLANS.map((plan) => (
            <PricingCard
              key={plan.id}
              name={plan.name}
              price={plan.price}
              vehicles={plan.vehicles}
              requests={plan.requests}
              admins={plan.admins}
              features={plan.features}
              isCurrentPlan={currentPlanId === plan.id}
              onSelect={() => handleSelectPlan(plan.id)}
            />
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-900">Demo Mode</p>
            <p className="text-sm text-gray-700 mt-1">
              This is a demo billing system. In production, this would integrate with Stripe for real payment
              processing. You can simulate plan selection by clicking "Select Plan" on any pricing tier.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
