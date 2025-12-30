import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
    AlertCircle,
    AlertTriangle,
    AlertOctagon,
    CheckCircle2,
    Activity,
    Heart,
    Thermometer,
    Wind,
    Droplet,
    Brain
} from 'lucide-react'
import {
    calculateEarlyWarningScore,
    getAlertColor,
    hasCriticalParameter,
    getCriticalParameters,
    getMonitoringFrequency,
    type EWSInput
} from '@/lib/utils/ewsCalculator'
import type { ConsciousnessLevel } from '@/types/nursing'

interface EarlyWarningScoreDisplayProps {
    vitals: {
        respiratoryRate: number
        spo2: number
        temperature: number
        systolicBP: number
        heartRate: number
        consciousness?: ConsciousnessLevel
    }
    showDetails?: boolean
}

export function EarlyWarningScoreDisplay({ vitals, showDetails = true }: EarlyWarningScoreDisplayProps) {
    const ewsResult = useMemo(() => {
        const input: EWSInput = {
            respiratoryRate: vitals.respiratoryRate,
            spo2: vitals.spo2,
            temperature: vitals.temperature,
            systolicBP: vitals.systolicBP,
            heartRate: vitals.heartRate,
            consciousness: vitals.consciousness || 'Alert',
        }
        return calculateEarlyWarningScore(input)
    }, [vitals])

    const isCritical = hasCriticalParameter(ewsResult)
    const criticalParams = getCriticalParameters(ewsResult, {
        respiratoryRate: vitals.respiratoryRate,
        spo2: vitals.spo2,
        temperature: vitals.temperature,
        systolicBP: vitals.systolicBP,
        heartRate: vitals.heartRate,
        consciousness: vitals.consciousness || 'Alert',
    })

    const getAlertIcon = () => {
        switch (ewsResult.alertLevel) {
            case 'green':
                return <CheckCircle2 className="h-5 w-5" />
            case 'yellow':
                return <AlertCircle className="h-5 w-5" />
            case 'orange':
                return <AlertTriangle className="h-5 w-5" />
            case 'red':
                return <AlertOctagon className="h-5 w-5" />
        }
    }

    const getAlertBgColor = () => {
        switch (ewsResult.alertLevel) {
            case 'green':
                return 'bg-green-500'
            case 'yellow':
                return 'bg-yellow-500'
            case 'orange':
                return 'bg-orange-500'
            case 'red':
                return 'bg-red-500'
        }
    }

    const getAlertTextColor = () => {
        switch (ewsResult.alertLevel) {
            case 'green':
                return 'text-green-700'
            case 'yellow':
                return 'text-yellow-700'
            case 'orange':
                return 'text-orange-700'
            case 'red':
                return 'text-red-700'
        }
    }

    const getAlertBorderColor = () => {
        switch (ewsResult.alertLevel) {
            case 'green':
                return 'border-green-200'
            case 'yellow':
                return 'border-yellow-200'
            case 'orange':
                return 'border-orange-200'
            case 'red':
                return 'border-red-200'
        }
    }

    return (
        <Card className={`border-2 ${getAlertBorderColor()}`}>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-full ${getAlertBgColor()} text-white`}>
                            {getAlertIcon()}
                        </div>
                        <div>
                            <CardTitle className="text-lg">Early Warning Score (EWS)</CardTitle>
                            <CardDescription>Patient deterioration risk assessment</CardDescription>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className={`text-4xl font-bold ${getAlertTextColor()}`}>
                            {ewsResult.totalScore}
                        </div>
                        <Badge
                            variant="outline"
                            className={`${getAlertColor(ewsResult.alertLevel)} font-semibold uppercase text-xs mt-1`}
                        >
                            {ewsResult.alertLevel} Alert
                        </Badge>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Critical Alert Banner */}
                {(ewsResult.alertLevel === 'red' || ewsResult.alertLevel === 'orange' || isCritical) && (
                    <Alert variant="destructive" className="border-2">
                        <AlertOctagon className="h-4 w-4" />
                        <AlertDescription className="font-semibold">
                            {ewsResult.actionRequired}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Action Required */}
                <div className={`p-3 rounded-lg border-2 ${getAlertBorderColor()} bg-opacity-10`}>
                    <div className="flex items-start gap-2">
                        <Activity className={`h-5 w-5 mt-0.5 ${getAlertTextColor()}`} />
                        <div className="flex-1">
                            <p className="font-semibold text-sm mb-1">Clinical Response Required:</p>
                            <p className="text-sm text-muted-foreground">{ewsResult.clinicalResponse}</p>
                        </div>
                    </div>
                </div>

                {/* Monitoring Frequency */}
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <span className="text-sm font-medium">Monitoring Frequency:</span>
                    <Badge variant="secondary" className="font-semibold">
                        {getMonitoringFrequency(ewsResult.alertLevel)}
                    </Badge>
                </div>

                {/* Critical Parameters */}
                {criticalParams.length > 0 && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="font-semibold text-sm text-red-700 dark:text-red-400 mb-2">
                            Critical Parameters Detected:
                        </p>
                        <ul className="space-y-1">
                            {criticalParams.map((param, idx) => (
                                <li key={idx} className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                                    <AlertTriangle className="h-3 w-3" />
                                    {param}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Detailed Scores */}
                {showDetails && (
                    <div className="space-y-2">
                        <p className="text-sm font-semibold mb-3">Component Scores:</p>

                        <div className="grid grid-cols-2 gap-2">
                            {/* Respiratory Rate */}
                            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-900 rounded">
                                <div className="flex items-center gap-2">
                                    <Wind className="h-4 w-4 text-slate-600" />
                                    <span className="text-xs">Resp. Rate</span>
                                </div>
                                <Badge variant={ewsResult.respiratoryRateScore > 0 ? 'destructive' : 'secondary'} className="text-xs">
                                    {ewsResult.respiratoryRateScore}
                                </Badge>
                            </div>

                            {/* SpO2 */}
                            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-900 rounded">
                                <div className="flex items-center gap-2">
                                    <Droplet className="h-4 w-4 text-slate-600" />
                                    <span className="text-xs">SpO2</span>
                                </div>
                                <Badge variant={ewsResult.spo2Score > 0 ? 'destructive' : 'secondary'} className="text-xs">
                                    {ewsResult.spo2Score}
                                </Badge>
                            </div>

                            {/* Temperature */}
                            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-900 rounded">
                                <div className="flex items-center gap-2">
                                    <Thermometer className="h-4 w-4 text-slate-600" />
                                    <span className="text-xs">Temperature</span>
                                </div>
                                <Badge variant={ewsResult.temperatureScore > 0 ? 'destructive' : 'secondary'} className="text-xs">
                                    {ewsResult.temperatureScore}
                                </Badge>
                            </div>

                            {/* Blood Pressure */}
                            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-900 rounded">
                                <div className="flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-slate-600" />
                                    <span className="text-xs">Systolic BP</span>
                                </div>
                                <Badge variant={ewsResult.systolicBPScore > 0 ? 'destructive' : 'secondary'} className="text-xs">
                                    {ewsResult.systolicBPScore}
                                </Badge>
                            </div>

                            {/* Heart Rate */}
                            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-900 rounded">
                                <div className="flex items-center gap-2">
                                    <Heart className="h-4 w-4 text-slate-600" />
                                    <span className="text-xs">Heart Rate</span>
                                </div>
                                <Badge variant={ewsResult.heartRateScore > 0 ? 'destructive' : 'secondary'} className="text-xs">
                                    {ewsResult.heartRateScore}
                                </Badge>
                            </div>

                            {/* Consciousness */}
                            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-900 rounded">
                                <div className="flex items-center gap-2">
                                    <Brain className="h-4 w-4 text-slate-600" />
                                    <span className="text-xs">Consciousness</span>
                                </div>
                                <Badge variant={ewsResult.consciousnessScore > 0 ? 'destructive' : 'secondary'} className="text-xs">
                                    {ewsResult.consciousnessScore}
                                </Badge>
                            </div>
                        </div>
                    </div>
                )}

                {/* Score Legend */}
                <div className="pt-3 border-t">
                    <p className="text-xs font-semibold mb-2">Score Interpretation:</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span>0-2: Low Risk</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                            <span>3-4: Medium Risk</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                            <span>5-6: High Risk</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <span>7+: Critical Risk</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
