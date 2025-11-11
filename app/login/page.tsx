import { LoginForm } from "@/components/auth/login-form"
import { Logo } from "@/components/logo"

export const metadata = {
  title: "Login - Roll & Charge Fleet Manager",
  description: "Sign in to your fleet management account",
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-800 p-12 flex-col justify-between">
        <div>
          <Logo className="h-10 w-auto text-white" />
        </div>
        <div className="space-y-6">
          <h1 className="text-5xl font-bold text-white leading-tight">
            Manage your fleet with confidence
          </h1>
          <p className="text-xl text-teal-100">
            Track vehicles, optimize routes, and reduce costs with our comprehensive fleet management solution.
          </p>
          <div className="grid grid-cols-3 gap-6 pt-8">
            <div>
              <div className="text-3xl font-bold text-white">500+</div>
              <div className="text-teal-200 text-sm">Active Fleets</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">50K+</div>
              <div className="text-teal-200 text-sm">Vehicles Tracked</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">99.9%</div>
              <div className="text-teal-200 text-sm">Uptime</div>
            </div>
          </div>
        </div>
        <div className="text-teal-200 text-sm">
          © 2025 Roll & Charge. All rights reserved.
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex items-center justify-center bg-white px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden text-center mb-8">
            <Logo className="h-10 w-auto mx-auto text-teal-600" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
            <p className="mt-2 text-sm text-gray-600">
              Sign in to access your fleet dashboard
            </p>
          </div>
          <LoginForm />
          <p className="text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <a href="/signup" className="text-teal-600 hover:text-teal-700 font-semibold">
              Sign up for free
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
