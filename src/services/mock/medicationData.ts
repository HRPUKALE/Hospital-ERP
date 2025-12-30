import { faker } from '@faker-js/faker'

export interface Medication {
  id: string
  name: string
  genericName: string
  dosageForms: string[]
  strengths: string[]
  category: string
  interactions: DrugInteraction[]
  sideEffects: string[]
  pregnancyCategory: 'A' | 'B' | 'C' | 'D' | 'X'
  renalAdjustment: boolean
  hepaticAdjustment: boolean
  controlledSubstance: boolean
  schedule?: 'H' | 'X'
}

export interface DrugInteraction {
  withDrug: string
  severity: 'Mild' | 'Moderate' | 'High' | 'Severe'
  effect: string
  recommendation: string
}

const commonMedications = [
  { name: 'Paracetamol', generic: 'Acetaminophen', category: 'Analgesic' },
  { name: 'Ibuprofen', generic: 'Ibuprofen', category: 'NSAID' },
  { name: 'Amoxicillin', generic: 'Amoxicillin', category: 'Antibiotic' },
  { name: 'Metformin', generic: 'Metformin', category: 'Antidiabetic' },
  { name: 'Amlodipine', generic: 'Amlodipine', category: 'Antihypertensive' },
  { name: 'Atorvastatin', generic: 'Atorvastatin', category: 'Statin' },
  { name: 'Omeprazole', generic: 'Omeprazole', category: 'PPI' },
  { name: 'Aspirin', generic: 'Acetylsalicylic Acid', category: 'Antiplatelet' },
  { name: 'Warfarin', generic: 'Warfarin', category: 'Anticoagulant' },
  { name: 'Insulin', generic: 'Insulin', category: 'Antidiabetic' },
]

const interactionEffects = [
  'Increased bleeding risk',
  'Increased INR',
  'Liver toxicity',
  'Kidney damage',
  'Increased sedation',
  'Reduced effectiveness',
  'Increased side effects',
  'Cardiac arrhythmia',
]

export function generateMedicationDatabase(): Medication[] {
  const medications: Medication[] = []

  commonMedications.forEach((med, index) => {
    const interactions: DrugInteraction[] = []
    
    // Generate 1-3 interactions per medication
    const numInteractions = faker.number.int({ min: 1, max: 3 })
    for (let i = 0; i < numInteractions; i++) {
      const otherMed = commonMedications[faker.number.int({ min: 0, max: commonMedications.length - 1 })]
      if (otherMed.name !== med.name) {
        interactions.push({
          withDrug: otherMed.name,
          severity: faker.helpers.arrayElement(['Mild', 'Moderate', 'High', 'Severe']),
          effect: faker.helpers.arrayElement(interactionEffects),
          recommendation: faker.lorem.sentence(),
        })
      }
    }

    medications.push({
      id: `med-${index + 1}`,
      name: med.name,
      genericName: med.generic,
      dosageForms: faker.helpers.arrayElements(['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream'], { min: 1, max: 3 }),
      strengths: Array.from({ length: faker.number.int({ min: 1, max: 3 }) }, () => 
        `${faker.number.int({ min: 50, max: 1000 })}mg`
      ),
      category: med.category,
      interactions,
      sideEffects: Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () => 
        faker.helpers.arrayElement(['Nausea', 'Dizziness', 'Headache', 'Drowsiness', 'Rash', 'Diarrhea'])
      ),
      pregnancyCategory: faker.helpers.arrayElement(['A', 'B', 'C', 'D', 'X']),
      renalAdjustment: faker.datatype.boolean(),
      hepaticAdjustment: faker.datatype.boolean(),
      controlledSubstance: med.name === 'Warfarin' || faker.datatype.boolean({ probability: 0.1 }),
      schedule: faker.helpers.maybe(() => faker.helpers.arrayElement(['H', 'X']), { probability: 0.1 }),
    })
  })

  // Add more medications to reach 100+
  for (let i = commonMedications.length; i < 100; i++) {
    const name = faker.word.noun().charAt(0).toUpperCase() + faker.word.noun().slice(1) + 'in'
    medications.push({
      id: `med-${i + 1}`,
      name,
      genericName: name,
      dosageForms: ['Tablet', 'Capsule'],
      strengths: ['500mg', '250mg'],
      category: faker.helpers.arrayElement(['Antibiotic', 'Analgesic', 'Antihypertensive', 'Antidiabetic']),
      interactions: [],
      sideEffects: ['Nausea', 'Dizziness'],
      pregnancyCategory: 'B',
      renalAdjustment: false,
      hepaticAdjustment: false,
      controlledSubstance: false,
    })
  }

  return medications
}

// Export singleton
let cachedMedications: Medication[] | null = null

export function getMedicationDatabase(): Medication[] {
  if (!cachedMedications) {
    cachedMedications = generateMedicationDatabase()
  }
  return cachedMedications
}

export function findMedicationByName(name: string): Medication | undefined {
  return getMedicationDatabase().find(
    (med) => med.name.toLowerCase().includes(name.toLowerCase()) ||
             med.genericName.toLowerCase().includes(name.toLowerCase())
  )
}

export function checkDrugInteractions(medications: string[]): DrugInteraction[] {
  const allInteractions: DrugInteraction[] = []
  const medDb = getMedicationDatabase()

  for (let i = 0; i < medications.length; i++) {
    for (let j = i + 1; j < medications.length; j++) {
      const med1 = medDb.find(m => m.name === medications[i] || m.genericName === medications[i])
      const med2 = medDb.find(m => m.name === medications[j] || m.genericName === medications[j])
      
      if (med1 && med2) {
        const interaction = med1.interactions.find(int => int.withDrug === med2.name || int.withDrug === med2.genericName)
        if (interaction) {
          allInteractions.push(interaction)
        }
      }
    }
  }

  return allInteractions
}

