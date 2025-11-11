import { SignupForm } from "@/components/auth/signup-form"
import { Logo } from "@/components/logo"

export const metadata = {
  title: "Sign Up - Roll & Charge Fleet Manager",
  description: "Create your fleet management account",
}

export default function SignupPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-800 p-12 flex-col justify-between">
        <div>
          <Logo className="h-10 w-auto text-white" />
        </div>
        <div className="space-y-6">
          <h1 className="text-5xl font-bold text-white leading-tight">
            Start managing your fleet today
          </h1>
          <p className="text-xl text-teal-100">
            Join thousands of fleet managers who trust Roll & Charge for their daily operations.
          </p>
          <div className="space-y-4 pt-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
              <div>
                <div className="text-white font-semibold">Real-time tracking</div>
                <div className="text-teal-200 text-sm">Monitor your entire fleet in real-time</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
              <div>
                <div className="text-white font-semibold">Automated maintenance</div>
                <div className="text-teal-200 text-sm">Never miss a service schedule</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
              <div>
                <div className="text-white font-semibold">Cost optimization</div>
                <div className="text-teal-200 text-sm">Reduce operational expenses by 30%</div>
              </div>
            </div>
          </div>
        </div>
        <div className="text-teal-200 text-sm">
          © 2025 Roll & Charge. All rights reserved.
        </div>
      </div>

      {/* Right side - Signup form */}
      <div className="flex-1 flex items-center justify-center bg-white px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden text-center mb-8">
            <Logo className="h-10 w-auto mx-auto text-teal-600" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Create your account</h2>
            <p className="mt-2 text-sm text-gray-600">
              Start your 14-day free trial. No credit card required.
            </p>
          </div>
          <SignupForm />
        </div>
      </div>
    </div>
  )
}
