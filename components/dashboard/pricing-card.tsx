"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Check } from "lucide-react"

interface PricingCardProps {
  name: string
  price: number
  vehicles: number
  requests: number
  admins: number
  features: string[]
  isCurrentPlan?: boolean
  onSelect: () => void
}

export function PricingCard({
  name,
  price,
  vehicles,
  requests,
  admins,
  features,
  isCurrentPlan,
  onSelect,
}: PricingCardProps) {
  return (
    <Card className={`bg-slate-900 border-slate-800 flex flex-col ${isCurrentPlan ? "ring-2 ring-blue-500" : ""}`}>
      <CardHeader>
        <CardTitle className="text-white">{name}</CardTitle>
        <div className="mt-4">
          <span className="text-4xl font-bold text-white">${price}</span>
          <span className="text-slate-400 ml-2">/month</span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="space-y-3 mb-6">
          <div className="text-sm text-slate-300">
            <p className="font-medium">{vehicles} vehicles</p>
            <p className="font-medium">{requests} requests/month</p>
            <p className="font-medium">{admins} administrators</p>
          </div>
        </div>

        <div className="space-y-2 mb-6 flex-1">
          {features.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <Check size={16} className="text-green-400 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-slate-300">{feature}</span>
            </div>
          ))}
        </div>

        <Button
          onClick={onSelect}
          disabled={isCurrentPlan}
          className={isCurrentPlan ? "w-full opacity-50 cursor-not-allowed" : "w-full"}
        >
          {isCurrentPlan ? "Current Plan" : "Select Plan"}
        </Button>
      </CardContent>
    </Card>
  )
}
