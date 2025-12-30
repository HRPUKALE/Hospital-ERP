import type {
    NurseAssignmentProfile,
    PatientAssignmentRequirements,
    AssignmentRecommendation,
} from '@/types/nurseAssignment'

/**
 * Calculate workload score for a nurse
 * Higher score = more capacity available
 */
function calculateWorkloadScore(nurse: NurseAssignmentProfile): number {
    const { workloadPercentage, isOverloaded } = nurse.workload

    if (isOverloaded || workloadPercentage > 95) return 0
    if (workloadPercentage > 85) return 20
    if (workloadPercentage > 70) return 50
    if (workloadPercentage > 50) return 80
    return 100
}

/**
 * Calculate skill match score
 * Higher score = better skill match
 */
function calculateSkillMatchScore(
    nurse: NurseAssignmentProfile,
    patient: PatientAssignmentRequirements
): number {
    const { competencies } = nurse
    let score = 0
    const issues: string[] = []

    // Base score from experience level
    const experienceScores = {
        'expert': 100,
        'proficient': 80,
        'competent': 60,
        'advanced-beginner': 40,
        'novice': 20,
    }
    score = experienceScores[competencies.experienceLevel] || 50

    // Check required certifications
    if (patient.requiresICUCert) {
        const hasICU = competencies.certifications.some(cert =>
            cert.toLowerCase().includes('icu') || cert.toLowerCase().includes('ccrn')
        )
        if (!hasICU) {
            score -= 40
            issues.push('Missing ICU certification')
        }
    }

    // Check ventilator management
    if (patient.requiresVentilator && !competencies.specialSkills.ventilatorManagement) {
        score -= 30
        issues.push('No ventilator training')
    }

    // Check critical care
    if (patient.requiresCriticalCare && !competencies.specialSkills.criticalCare) {
        score -= 25
        issues.push('Limited critical care experience')
    }

    // High acuity requires experienced nurse
    if (patient.acuityLevel >= 4 && competencies.experienceLevel === 'novice') {
        score -= 50
        issues.push('Novice nurse - high acuity patient needs experienced nurse')
    }

    return Math.max(0, Math.min(100, score))
}

/**
 * Calculate continuity score
 * Higher score = better continuity of care
 */
function calculateContinuityScore(nurse: NurseAssignmentProfile): number {
    if (!nurse.hasCaredForPatient) return 0

    if (!nurse.lastCaredForPatient) return 50

    const daysSince = Math.floor(
        (Date.now() - nurse.lastCaredForPatient.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSince === 0) return 100 // Same day (shift change)
    if (daysSince === 1) return 90  // Yesterday
    if (daysSince <= 3) return 70   // Within 3 days
    if (daysSince <= 7) return 50   // Within a week
    return 30 // More than a week ago
}

/**
 * Calculate proximity score
 * Higher score = closer to patient's bed
 */
function calculateProximityScore(
    nurse: NurseAssignmentProfile,
    patient: PatientAssignmentRequirements
): number {
    // Extract floor and room from bed number (e.g., "A-101" = Floor A, Room 101)
    const patientFloor = patient.bedNumber.charAt(0)

    // Check if nurse has patients on same floor
    const nursePatientsOnSameFloor = nurse.currentAssignments.filter(
        assignment => assignment.bedNumber.charAt(0) === patientFloor
    )

    if (nursePatientsOnSameFloor.length === 0) return 40 // Different floor

    // Check if adjacent beds
    const patientRoom = parseInt(patient.bedNumber.split('-')[1])
    const hasAdjacentBed = nursePatientsOnSameFloor.some(assignment => {
        const nurseRoom = parseInt(assignment.bedNumber.split('-')[1])
        return Math.abs(nurseRoom - patientRoom) <= 2
    })

    if (hasAdjacentBed) return 100 // Adjacent beds
    return 80 // Same floor, not adjacent
}

/**
 * Calculate preference score
 * Higher score = better match with preferences
 */
function calculatePreferenceScore(
    nurse: NurseAssignmentProfile,
    patient: PatientAssignmentRequirements
): number {
    let score = 0

    // Patient requested this specific nurse
    if (patient.preferredNurseId === nurse.id) {
        score += 100
    }

    // Language match
    if (patient.preferredLanguage) {
        const hasLanguage = nurse.competencies.languages.some(
            lang => lang.toLowerCase() === patient.preferredLanguage?.toLowerCase()
        )
        if (hasLanguage) score += 50
    }

    // Previous nurse (continuity)
    if (patient.previousNurseId === nurse.id) {
        score += 80
    }

    return Math.min(100, score)
}

/**
 * Generate positive reasons for recommendation
 */
function generatePositiveReasons(
    nurse: NurseAssignmentProfile,
    patient: PatientAssignmentRequirements,
    scores: {
        workloadScore: number
        skillMatchScore: number
        continuityScore: number
        proximityScore: number
        preferenceScore: number
    }
): string[] {
    const reasons: string[] = []

    // Workload
    if (scores.workloadScore >= 80) {
        reasons.push(`Low workload (${nurse.workload.workloadPercentage}%) - has capacity`)
    } else if (scores.workloadScore >= 50) {
        reasons.push(`Moderate workload (${nurse.workload.workloadPercentage}%) - can take patient`)
    }

    // Skills
    if (scores.skillMatchScore >= 80) {
        reasons.push(`${nurse.competencies.experienceLevel} level nurse with required skills`)
    }

    if (patient.requiresICUCert && nurse.competencies.certifications.some(c => c.includes('ICU'))) {
        reasons.push('ICU certified')
    }

    if (patient.requiresVentilator && nurse.competencies.specialSkills.ventilatorManagement) {
        reasons.push('Ventilator management certified')
    }

    // Continuity
    if (scores.continuityScore >= 90) {
        reasons.push('Excellent continuity - cared for this patient recently')
    } else if (scores.continuityScore >= 50) {
        reasons.push('Good continuity - familiar with this patient')
    }

    // Proximity
    if (scores.proximityScore >= 90) {
        reasons.push('Geographically optimal - has nearby patients')
    }

    // Preferences
    if (patient.preferredNurseId === nurse.id) {
        reasons.push('Patient requested this nurse')
    }

    if (patient.preferredLanguage && nurse.competencies.languages.includes(patient.preferredLanguage)) {
        reasons.push(`Speaks ${patient.preferredLanguage}`)
    }

    return reasons
}

/**
 * Generate warnings
 */
function generateWarnings(
    nurse: NurseAssignmentProfile,
    patient: PatientAssignmentRequirements,
    scores: {
        workloadScore: number
        skillMatchScore: number
    }
): string[] {
    const warnings: string[] = []

    // Workload warnings
    if (nurse.workload.workloadPercentage >= 70 && nurse.workload.workloadPercentage < 85) {
        warnings.push('Moderate-high workload - monitor closely')
    } else if (nurse.workload.workloadPercentage >= 85) {
        warnings.push('High workload - near capacity')
    }

    // Skill warnings
    if (patient.requiresICUCert && !nurse.competencies.certifications.some(c => c.includes('ICU'))) {
        warnings.push('Not ICU certified - may need supervision')
    }

    if (patient.requiresVentilator && !nurse.competencies.specialSkills.ventilatorManagement) {
        warnings.push('No ventilator training - requires supervision')
    }

    // Experience warnings
    if (patient.acuityLevel >= 4 && nurse.competencies.experienceLevel === 'advanced-beginner') {
        warnings.push('Junior nurse with high-acuity patient - needs supervision')
    }

    // Fatigue warnings
    if (nurse.shift.hoursWorked >= 10) {
        warnings.push(`Long shift (${nurse.shift.hoursWorked} hours) - fatigue risk`)
    }

    return warnings
}

/**
 * Generate critical issues
 */
function generateCriticalIssues(
    nurse: NurseAssignmentProfile,
    patient: PatientAssignmentRequirements
): string[] {
    const issues: string[] = []

    // Overloaded
    if (nurse.workload.isOverloaded) {
        issues.push('Nurse is overloaded - at maximum capacity')
    }

    // Novice with critical patient
    if (patient.acuityLevel === 5 && nurse.competencies.experienceLevel === 'novice') {
        issues.push('Novice nurse cannot handle Level 5 acuity without supervision')
    }

    // Missing critical certification
    if (patient.requiresICUCert &&
        !nurse.competencies.certifications.some(c => c.toLowerCase().includes('icu')) &&
        patient.acuityLevel >= 4) {
        issues.push('Missing required ICU certification for high-acuity patient')
    }

    // Not available
    if (!nurse.status.isAvailable) {
        issues.push('Nurse is not currently available')
    }

    return issues
}

/**
 * Determine recommendation level
 */
function getRecommendationLevel(
    totalScore: number,
    criticalIssues: string[]
): AssignmentRecommendation['recommendationLevel'] {
    if (criticalIssues.length > 0) return 'not-recommended'
    if (totalScore >= 85) return 'excellent'
    if (totalScore >= 70) return 'good'
    if (totalScore >= 55) return 'acceptable'
    return 'poor'
}

/**
 * Main function: Calculate assignment recommendation for a nurse-patient pair
 */
export function calculateAssignmentRecommendation(
    nurse: NurseAssignmentProfile,
    patient: PatientAssignmentRequirements
): AssignmentRecommendation {
    // Calculate individual scores
    const workloadScore = calculateWorkloadScore(nurse)
    const skillMatchScore = calculateSkillMatchScore(nurse, patient)
    const continuityScore = calculateContinuityScore(nurse)
    const proximityScore = calculateProximityScore(nurse, patient)
    const preferenceScore = calculatePreferenceScore(nurse, patient)

    // Calculate weighted total score
    const totalScore =
        (workloadScore * 0.30) +
        (skillMatchScore * 0.25) +
        (continuityScore * 0.20) +
        (proximityScore * 0.15) +
        (preferenceScore * 0.10)

    // Generate reasons and warnings
    const scores = { workloadScore, skillMatchScore, continuityScore, proximityScore, preferenceScore }
    const positiveReasons = generatePositiveReasons(nurse, patient, scores)
    const warnings = generateWarnings(nurse, patient, scores)
    const criticalIssues = generateCriticalIssues(nurse, patient)

    // Determine recommendation level
    const recommendationLevel = getRecommendationLevel(totalScore, criticalIssues)

    // Can assign?
    const canAssign = criticalIssues.length === 0 && nurse.status.isAvailable
    const requiresOverride = criticalIssues.length > 0 || totalScore < 55

    return {
        nurseId: nurse.id,
        nurseName: nurse.name,
        workloadScore,
        skillMatchScore,
        continuityScore,
        proximityScore,
        preferenceScore,
        totalScore: Math.round(totalScore),
        recommendationLevel,
        positiveReasons,
        warnings,
        criticalIssues,
        canAssign,
        requiresOverride,
    }
}

/**
 * Get top N recommendations for a patient
 */
export function getTopRecommendations(
    nurses: NurseAssignmentProfile[],
    patient: PatientAssignmentRequirements,
    topN: number = 3
): AssignmentRecommendation[] {
    // Calculate recommendations for all nurses
    const recommendations = nurses.map(nurse =>
        calculateAssignmentRecommendation(nurse, patient)
    )

    // Sort by total score (descending)
    recommendations.sort((a, b) => b.totalScore - a.totalScore)

    // Return top N
    return recommendations.slice(0, topN)
}

/**
 * Get all recommendations (for manual selection)
 */
export function getAllRecommendations(
    nurses: NurseAssignmentProfile[],
    patient: PatientAssignmentRequirements
): AssignmentRecommendation[] {
    const recommendations = nurses.map(nurse =>
        calculateAssignmentRecommendation(nurse, patient)
    )

    // Sort by total score (descending)
    recommendations.sort((a, b) => b.totalScore - a.totalScore)

    return recommendations
}
