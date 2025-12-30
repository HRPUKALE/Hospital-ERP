import { HospitalAdminLoginForm } from '../components/HospitalAdminLoginForm'
import { Building2, ShieldCheck, Activity } from 'lucide-react'

export function HospitalAdminLoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 relative overflow-hidden">

            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='1' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E")`,
            }}></div>

            <div className="relative z-10 w-full max-w-lg p-6">

                {/* Branding Header */}
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 bg-blue-600 rounded-xl shadow-lg">
                            <Building2 className="h-10 w-10 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                        Hospital Administration
                    </h1>
                    <p className="text-muted-foreground mt-2">Secure Management Portal</p>
                </div>

                {/* Login Container */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">

                    {/* Trust Indicators */}
                    <div className="px-6 py-3 bg-slate-100 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                            <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                            <span>Official Access</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Activity className="h-3.5 w-3.5 text-blue-600" />
                            <span>Authorized Personnel</span>
                        </div>
                    </div>

                    <div className="p-8">
                        <HospitalAdminLoginForm />
                    </div>

                    {/* Footer Notice */}
                    <div className="px-8 py-4 bg-slate-50 dark:bg-slate-900 text-center text-xs text-muted-foreground border-t border-slate-200 dark:border-slate-800">
                        Compliance with <strong>NABH</strong> & <strong>ABDM</strong> Standards
                    </div>
                </div>
            </div>
        </div>
    )
}
