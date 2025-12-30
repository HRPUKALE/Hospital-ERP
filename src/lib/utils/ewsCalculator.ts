import type { ConsciousnessLevel } from '@/types/nursing'

/**
 * Early Warning Score (EWS) Calculator
 * Based on National Early Warning Score (NEWS2) system
 * Used to detect patient deterioration early
 */

export interface EWSInput {
    respiratoryRate: number // breaths per minute
    spo2: number // oxygen saturation percentage
    temperature: number // Celsius
    systolicBP: number // mmHg
    heartRate: number // beats per minute
    consciousness: ConsciousnessLevel
}

export interface EWSResult {
    respiratoryRateScore: number
    spo2Score: number
    temperatureScore: number
    systolicBPScore: number
    heartRateScore: number
    consciousnessScore: number
    totalScore: number
    alertLevel: 'green' | 'yellow' | 'orange' | 'red'
    actionRequired: string
    clinicalResponse: string
}

/**
 * Calculate Respiratory Rate Score
 * ≤8 or ≥25 = 3 points
 * 9-11 or 21-24 = 1 point
 * 12-20 = 0 points
 */
export function calculateRespiratoryRateScore(rate: number): number {
    if (rate <= 8 || rate >= 25) return 3
    if ((rate >= 9 && rate <= 11) || (rate >= 21 && rate <= 24)) return 1
    if (rate >= 12 && rate <= 20) return 0
    return 0
}

/**
 * Calculate SpO2 Score
 * ≤91% = 3 points
 * 92-93% = 2 points
 * 94-95% = 1 point
 * ≥96% = 0 points
 */
export function calculateSpO2Score(spo2: number): number {
    if (spo2 <= 91) return 3
    if (spo2 >= 92 && spo2 <= 93) return 2
    if (spo2 >= 94 && spo2 <= 95) return 1
    if (spo2 >= 96) return 0
    return 0
}

/**
 * Calculate Temperature Score
 * ≤35°C or ≥39.1°C = 2 points
 * 35.1-36°C or 38.1-39°C = 1 point
 * 36.1-38°C = 0 points
 */
export function calculateTemperatureScore(temp: number): number {
    if (temp <= 35 || temp >= 39.1) return 2
    if ((temp >= 35.1 && temp <= 36) || (temp >= 38.1 && temp <= 39)) return 1
    if (temp >= 36.1 && temp <= 38) return 0
    return 0
}

/**
 * Calculate Systolic BP Score
 * ≤90 or ≥220 = 3 points
 * 91-100 or 201-219 = 2 points
 * 101-110 = 1 point
 * 111-200 = 0 points
 */
export function calculateSystolicBPScore(bp: number): number {
    if (bp <= 90 || bp >= 220) return 3
    if ((bp >= 91 && bp <= 100) || (bp >= 201 && bp <= 219)) return 2
    if (bp >= 101 && bp <= 110) return 1
    if (bp >= 111 && bp <= 200) return 0
    return 0
}

/**
 * Calculate Heart Rate Score
 * ≤40 or ≥131 = 3 points
 * 41-50 or 111-130 = 1 point
 * 51-110 = 0 points
 */
export function calculateHeartRateScore(hr: number): number {
    if (hr <= 40 || hr >= 131) return 3
    if ((hr >= 41 && hr <= 50) || (hr >= 111 && hr <= 130)) return 1
    if (hr >= 51 && hr <= 110) return 0
    return 0
}

/**
 * Calculate Consciousness Score
 * Unresponsive = 3 points
 * Pain = 2 points (responds to pain only)
 * Voice = 1 point (responds to voice)
 * Alert = 0 points
 */
export function calculateConsciousnessScore(consciousness: ConsciousnessLevel): number {
    switch (consciousness) {
        case 'Unresponsive':
            return 3
        case 'Pain':
            return 2
        case 'Voice':
            return 1
        case 'Alert':
            return 0
        default:
            return 0
    }
}

/**
 * Determine Alert Level based on total score
 * Green: 0-2 (Low risk)
 * Yellow: 3-4 (Medium risk)
 * Orange: 5-6 (High risk)
 * Red: 7+ (Critical risk)
 */
export function getAlertLevel(totalScore: number): 'green' | 'yellow' | 'orange' | 'red' {
    if (totalScore >= 7) return 'red'
    if (totalScore >= 5) return 'orange'
    if (totalScore >= 3) return 'yellow'
    return 'green'
}

/**
 * Get required action based on alert level
 */
export function getActionRequired(alertLevel: 'green' | 'yellow' | 'orange' | 'red'): string {
    switch (alertLevel) {
        case 'green':
            return 'Continue routine monitoring'
        case 'yellow':
            return 'Increase monitoring frequency to hourly'
        case 'orange':
            return 'Urgent medical review required within 30 minutes'
        case 'red':
            return 'EMERGENCY - Immediate medical team response required'
        default:
            return 'Continue monitoring'
    }
}

/**
 * Get clinical response protocol based on alert level
 */
export function getClinicalResponse(alertLevel: 'green' | 'yellow' | 'orange' | 'red', totalScore: number): string {
    switch (alertLevel) {
        case 'green':
            return 'Routine vital signs monitoring every 4-6 hours. No immediate action required.'
        case 'yellow':
            return 'Increase vital signs monitoring to every 1-2 hours. Inform nurse in charge. Consider medical review if score persists or increases.'
        case 'orange':
            return 'URGENT: Increase vital signs monitoring to every 30 minutes. Notify medical team immediately. Prepare for potential transfer to higher level of care.'
        case 'red':
            return 'CRITICAL: Activate rapid response team/code blue team. Continuous monitoring required. Senior physician review immediately. Prepare for ICU transfer.'
        default:
            return 'Continue monitoring as per protocol'
    }
}

/**
 * Main EWS Calculator Function
 * Calculates all component scores and returns comprehensive result
 */
export function calculateEarlyWarningScore(input: EWSInput): EWSResult {
    const respiratoryRateScore = calculateRespiratoryRateScore(input.respiratoryRate)
    const spo2Score = calculateSpO2Score(input.spo2)
    const temperatureScore = calculateTemperatureScore(input.temperature)
    const systolicBPScore = calculateSystolicBPScore(input.systolicBP)
    const heartRateScore = calculateHeartRateScore(input.heartRate)
    const consciousnessScore = calculateConsciousnessScore(input.consciousness)

    const totalScore =
        respiratoryRateScore +
        spo2Score +
        temperatureScore +
        systolicBPScore +
        heartRateScore +
        consciousnessScore

    const alertLevel = getAlertLevel(totalScore)
    const actionRequired = getActionRequired(alertLevel)
    const clinicalResponse = getClinicalResponse(alertLevel, totalScore)

    return {
        respiratoryRateScore,
        spo2Score,
        temperatureScore,
        systolicBPScore,
        heartRateScore,
        consciousnessScore,
        totalScore,
        alertLevel,
        actionRequired,
        clinicalResponse,
    }
}

/**
 * Get color for alert level (for UI display)
 */
export function getAlertColor(alertLevel: 'green' | 'yellow' | 'orange' | 'red'): string {
    switch (alertLevel) {
        case 'green':
            return 'text-green-700 bg-green-50 border-green-200'
        case 'yellow':
            return 'text-yellow-700 bg-yellow-50 border-yellow-200'
        case 'orange':
            return 'text-orange-700 bg-orange-50 border-orange-200'
        case 'red':
            return 'text-red-700 bg-red-50 border-red-200'
        default:
            return 'text-gray-700 bg-gray-50 border-gray-200'
    }
}

/**
 * Get icon for alert level
 */
export function getAlertIcon(alertLevel: 'green' | 'yellow' | 'orange' | 'red'): string {
    switch (alertLevel) {
        case 'green':
            return 'CheckCircle2'
        case 'yellow':
            return 'AlertCircle'
        case 'orange':
            return 'AlertTriangle'
        case 'red':
            return 'AlertOctagon'
        default:
            return 'Info'
    }
}

/**
 * Determine if physician notification is required
 */
export function requiresPhysicianNotification(totalScore: number): boolean {
    return totalScore >= 5 // Orange or Red alert
}

/**
 * Get monitoring frequency recommendation
 */
export function getMonitoringFrequency(alertLevel: 'green' | 'yellow' | 'orange' | 'red'): string {
    switch (alertLevel) {
        case 'green':
            return 'Every 4-6 hours'
        case 'yellow':
            return 'Every 1-2 hours'
        case 'orange':
            return 'Every 30 minutes'
        case 'red':
            return 'Continuous monitoring'
        default:
            return 'As per protocol'
    }
}

/**
 * Check if any single parameter is critically abnormal
 * (Single parameter score of 3 requires immediate attention regardless of total)
 */
export function hasCriticalParameter(result: EWSResult): boolean {
    return (
        result.respiratoryRateScore === 3 ||
        result.spo2Score === 3 ||
        result.systolicBPScore === 3 ||
        result.heartRateScore === 3 ||
        result.consciousnessScore === 3
    )
}

/**
 * Get critical parameter details
 */
export function getCriticalParameters(result: EWSResult, input: EWSInput): string[] {
    const critical: string[] = []

    if (result.respiratoryRateScore === 3) {
        critical.push(`Respiratory Rate: ${input.respiratoryRate}/min (Critical)`)
    }
    if (result.spo2Score === 3) {
        critical.push(`SpO2: ${input.spo2}% (Critical)`)
    }
    if (result.temperatureScore === 2) {
        critical.push(`Temperature: ${input.temperature}°C (Abnormal)`)
    }
    if (result.systolicBPScore === 3) {
        critical.push(`Systolic BP: ${input.systolicBP} mmHg (Critical)`)
    }
    if (result.heartRateScore === 3) {
        critical.push(`Heart Rate: ${input.heartRate} bpm (Critical)`)
    }
    if (result.consciousnessScore === 3) {
        critical.push(`Consciousness: ${input.consciousness} (Critical)`)
    }

    return critical
}
