"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { PRICING_PLANS } from "@/lib/pricing"
import { CreditCard, Calendar, AlertCircle } from "lucide-react"

export function BillingInfo() {
  const { subscriptions, user } = useStore()

  const userSubscription = subscriptions.find((s) => s.userId === user?.id)
  const currentPlan = userSubscription ? PRICING_PLANS.find((p) => p.id === userSubscription.planId) : null

  if (!userSubscription || !currentPlan) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-6">
          <div className="text-center">
            <AlertCircle size={32} className="mx-auto text-yellow-400 mb-2" />
            <p className="text-slate-400">No active subscription</p>
            <p className="text-xs text-slate-500 mt-1">Choose a plan to get started</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white">Billing Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <CreditCard size={20} className="text-blue-400" />
            <div>
              <p className="text-sm text-slate-400">Current Plan</p>
              <p className="text-lg font-semibold text-white">{currentPlan.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar size={20} className="text-green-400" />
            <div>
              <p className="text-sm text-slate-400">Renewal Date</p>
              <p className="text-lg font-semibold text-white">{userSubscription.renewalDate}</p>
            </div>
          </div>

          <div className="bg-slate-800 rounded-lg p-3 mt-4">
            <p className="text-sm text-slate-400">Monthly Amount</p>
            <p className="text-2xl font-bold text-white">${userSubscription.amount}</p>
          </div>

          <div className="text-xs text-slate-400 space-y-1 mt-4 pt-4 border-t border-slate-700">
            <p>
              Status: <span className="capitalize text-green-400 font-medium">{userSubscription.status}</span>
            </p>
            <p>Vehicles Limit: {currentPlan.vehicles}</p>
            <p>Requests Limit: {currentPlan.requests}/month</p>
            <p>Admin Users: {currentPlan.admins}</p>
          </div>
        </div>

        {userSubscription.status === "active" && (
          <Button variant="outline" className="w-full bg-transparent">
            Cancel Subscription
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
