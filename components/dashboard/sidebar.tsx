"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Logo, LogoIcon } from "@/components/logo"
import { Truck, Wrench, Users, LogOut, Home, Menu, X, Settings, Battery, Zap, FileText } from "lucide-react"
import { useState } from "react"

export function Sidebar() {
  const [open, setOpen] = useState(true)
  const router = useRouter()
  const { user, logout } = useStore()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/dashboard/vehicles", label: "EV Fleet", icon: Zap },
    { href: "/dashboard/requests", label: "Service & Charging", icon: Battery },
    { href: "/dashboard/quotations", label: "Quotations", icon: FileText },
    { href: "/dashboard/fleet-controls", label: "Fleet Controls", icon: Settings },
    { href: "/dashboard/admins", label: "Administrators", icon: Users },
  ]

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-40 lg:hidden p-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition-colors shadow-lg"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside
        className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-teal-50 to-emerald-50 border-r border-teal-100 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        } w-64 z-30 flex flex-col shadow-sm`}
      >
        <div className="p-6 border-b border-teal-100">
          <Logo className="text-gray-900" />
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <button
                onClick={() => setOpen(false)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-gray-700 hover:bg-teal-100 hover:text-teal-700 transition-colors text-sm font-medium"
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-teal-100 space-y-3 bg-white/50">
          <div className="text-sm">
            <p className="font-semibold text-gray-900 text-sm">{user?.name}</p>
            <p className="text-xs capitalize text-teal-600">{user?.role}</p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="w-full justify-start border-teal-200 hover:bg-teal-50 text-gray-700 text-sm">
            <LogOut size={16} className="mr-2" />
            <span>Logout</span>
          </Button>
        </div>
      </aside>

      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 bg-black/50 z-20 lg:hidden" />}
    </>
  )
}
