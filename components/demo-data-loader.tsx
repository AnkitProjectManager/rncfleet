"use client"

import { useEffect, useState } from "react"
import { useStore } from "@/lib/store"
import { generateDemoAdmins } from "@/lib/demo-data"

export function DemoDataLoader() {
  const { admins, addAdmin } = useStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Wait for component to mount (after hydration)
    setMounted(true)
  }, [])

  useEffect(() => {
    // Only load demo data after hydration is complete and if no admins exist
    if (mounted && admins.length === 0) {
      const demoAdmins = generateDemoAdmins()
      demoAdmins.forEach((admin) => {
        addAdmin(admin)
      })
      console.log("✅ Demo administrator data loaded successfully")
    }
  }, [mounted, admins.length, addAdmin])

  return null // This component doesn't render anything
}
