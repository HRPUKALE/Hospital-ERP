import { faker } from '@faker-js/faker'

export interface LabTest {
  id: string
  name: string
  code: string
  category: string
  specimen: string
  container: string
  volume: string
  fastingRequired: boolean
  tat: string // Turnaround time
  price: number
  parameters: LabParameter[]
}

export interface LabParameter {
  name: string
  unit: string
  normalRange: string
  criticalLow?: number
  criticalHigh?: number
}

const testCategories = [
  { name: 'Complete Blood Count', code: 'CBC', category: 'Hematology' },
  { name: 'Blood Glucose', code: 'BG', category: 'Biochemistry' },
  { name: 'Lipid Profile', code: 'LP', category: 'Biochemistry' },
  { name: 'Liver Function Test', code: 'LFT', category: 'Biochemistry' },
  { name: 'Kidney Function Test', code: 'KFT', category: 'Biochemistry' },
  { name: 'Thyroid Function Test', code: 'TFT', category: 'Hormone' },
  { name: 'Urine Analysis', code: 'UA', category: 'Urine' },
  { name: 'Chest X-Ray', code: 'CXR', category: 'Radiology' },
  { name: 'ECG', code: 'ECG', category: 'Cardiology' },
  { name: 'Ultrasound', code: 'USG', category: 'Radiology' },
]

export function generateLabTestCatalog(): LabTest[] {
  const tests: LabTest[] = []

  testCategories.forEach((test, index) => {
    const parameters: LabParameter[] = []

    if (test.code === 'CBC') {
      parameters.push(
        { name: 'Hemoglobin', unit: 'g/dL', normalRange: '13.5-17.5', criticalLow: 7, criticalHigh: 20 },
        { name: 'WBC Count', unit: '10³/μL', normalRange: '4.0-11.0', criticalLow: 2, criticalHigh: 30 },
        { name: 'Platelet Count', unit: '10³/μL', normalRange: '150-450', criticalLow: 50, criticalHigh: 1000 },
        { name: 'RBC Count', unit: '10⁶/μL', normalRange: '4.5-5.5', criticalLow: 2.5, criticalHigh: 7 },
      )
    } else if (test.code === 'BG') {
      parameters.push(
        { name: 'Fasting Blood Glucose', unit: 'mg/dL', normalRange: '70-100', criticalLow: 40, criticalHigh: 400 },
        { name: 'Post Prandial', unit: 'mg/dL', normalRange: '<140', criticalHigh: 400 },
      )
    } else if (test.code === 'LP') {
      parameters.push(
        { name: 'Total Cholesterol', unit: 'mg/dL', normalRange: '<200', criticalHigh: 300 },
        { name: 'LDL', unit: 'mg/dL', normalRange: '<100', criticalHigh: 190 },
        { name: 'HDL', unit: 'mg/dL', normalRange: '>40', criticalLow: 20 },
        { name: 'Triglycerides', unit: 'mg/dL', normalRange: '<150', criticalHigh: 500 },
      )
    } else if (test.code === 'LFT') {
      parameters.push(
        { name: 'ALT', unit: 'U/L', normalRange: '7-56', criticalHigh: 300 },
        { name: 'AST', unit: 'U/L', normalRange: '10-40', criticalHigh: 300 },
        { name: 'Bilirubin Total', unit: 'mg/dL', normalRange: '0.3-1.2', criticalHigh: 5 },
        { name: 'Albumin', unit: 'g/dL', normalRange: '3.5-5.0', criticalLow: 2 },
      )
    } else if (test.code === 'KFT') {
      parameters.push(
        { name: 'Creatinine', unit: 'mg/dL', normalRange: '0.6-1.2', criticalHigh: 5 },
        { name: 'Urea', unit: 'mg/dL', normalRange: '15-45', criticalHigh: 100 },
        { name: 'eGFR', unit: 'mL/min/1.73m²', normalRange: '>60', criticalLow: 15 },
      )
    } else {
      // Generic parameters for other tests
      parameters.push({
        name: 'Result',
        unit: 'units',
        normalRange: 'Normal',
      })
    }

    tests.push({
      id: `test-${index + 1}`,
      name: test.name,
      code: test.code,
      category: test.category,
      specimen: test.category === 'Radiology' ? 'N/A' : faker.helpers.arrayElement(['Blood', 'Urine', 'Stool', 'Sputum']),
      container: test.category === 'Radiology' ? 'N/A' : faker.helpers.arrayElement(['EDTA Tube', 'Serum Tube', 'Urine Container']),
      volume: test.category === 'Radiology' ? 'N/A' : faker.helpers.arrayElement(['2mL', '5mL', '10mL']),
      fastingRequired: test.code === 'BG' || test.code === 'LP' || faker.datatype.boolean({ probability: 0.3 }),
      tat: faker.helpers.arrayElement(['2 hours', '4 hours', '24 hours', '48 hours']),
      price: faker.number.int({ min: 200, max: 2000 }),
      parameters,
    })
  })

  // Add more tests
  for (let i = testCategories.length; i < 50; i++) {
    tests.push({
      id: `test-${i + 1}`,
      name: `${faker.word.noun()} Test`,
      code: faker.string.alphanumeric(3).toUpperCase(),
      category: faker.helpers.arrayElement(['Hematology', 'Biochemistry', 'Microbiology', 'Immunology']),
      specimen: faker.helpers.arrayElement(['Blood', 'Urine', 'Stool']),
      container: faker.helpers.arrayElement(['EDTA Tube', 'Serum Tube']),
      volume: '2mL',
      fastingRequired: faker.datatype.boolean({ probability: 0.3 }),
      tat: faker.helpers.arrayElement(['4 hours', '24 hours']),
      price: faker.number.int({ min: 300, max: 1500 }),
      parameters: [
        {
          name: 'Result',
          unit: 'units',
          normalRange: 'Normal',
        },
      ],
    })
  }

  return tests
}

// Export singleton
let cachedTests: LabTest[] | null = null

export function getLabTestCatalog(): LabTest[] {
  if (!cachedTests) {
    cachedTests = generateLabTestCatalog()
  }
  return cachedTests
}

export function findLabTestByCode(code: string): LabTest | undefined {
  return getLabTestCatalog().find(test => test.code === code)
}

export function findLabTestByName(name: string): LabTest | undefined {
  return getLabTestCatalog().find(test => 
    test.name.toLowerCase().includes(name.toLowerCase())
  )
}

