import { LoginForm } from '../components/LoginForm'
import { Building2, ShieldCheck, Activity } from 'lucide-react'

export function LoginPage() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 relative overflow-hidden">

      {/* Background Pattern */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
          opacity: '0.6'
        }}></div>
      </div>

      <div className="relative z-10 w-full max-w-lg p-4">

        {/* Branding Header */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="p-3 bg-blue-600 rounded-xl shadow-lg">
              <Building2 className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            HealthSphere ERP
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Central Management Portal</p>
        </div>

        {/* Login Container */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">

          {/* Trust Indicators */}
          <div className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
              <span>Secure Access</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-blue-600" />
              <span>Staff & Patients</span>
            </div>
          </div>

          <div className="p-6">
            <LoginForm />
          </div>

          {/* Footer Notice */}
          <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900 text-center text-xs text-muted-foreground border-t border-slate-200 dark:border-slate-800">
            Compliance with <strong>NABH</strong> & <strong>ABDM</strong> Standards
          </div>
        </div>
      </div>
    </div>
  )
}

