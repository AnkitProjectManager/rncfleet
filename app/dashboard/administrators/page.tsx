"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function AdministratorsRedirect() {
  const router = useRouter()

  useEffect(() => {
    router.replace("/dashboard/admins")
  }, [router])

  return null
}
