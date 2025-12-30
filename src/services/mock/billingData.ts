import { faker } from '@faker-js/faker'

export interface CPTCode {
  code: string
  description: string
  category: string
  price: number
}

export interface InsuranceRule {
  provider: string
  coveragePercentage: number
  copay: number
  deductible: number
  maxCoverage: number
  requiresPreAuth: boolean
  preAuthValidity: number // days
}

const cptCodes: CPTCode[] = [
  // Consultation Services
  { code: '99213', description: 'Office Visit - Established Patient', category: 'Consultation', price: 500 },
  { code: '99214', description: 'Office Visit - Established Patient (Extended)', category: 'Consultation', price: 800 },
  { code: '99203', description: 'Office Visit - New Patient', category: 'Consultation', price: 1000 },
  { code: '99215', description: 'Office Visit - Complex', category: 'Consultation', price: 1200 },
  { code: '99204', description: 'New Patient - Detailed', category: 'Consultation', price: 1500 },
  { code: '99205', description: 'New Patient - Comprehensive', category: 'Consultation', price: 2000 },
  { code: '99281', description: 'Emergency Department Visit - Level 1', category: 'Consultation', price: 600 },
  { code: '99282', description: 'Emergency Department Visit - Level 2', category: 'Consultation', price: 900 },
  { code: '99283', description: 'Emergency Department Visit - Level 3', category: 'Consultation', price: 1200 },
  { code: '99284', description: 'Emergency Department Visit - Level 4', category: 'Consultation', price: 1800 },
  { code: '99285', description: 'Emergency Department Visit - Level 5', category: 'Consultation', price: 2500 },
  
  // Laboratory Tests
  { code: '80053', description: 'Comprehensive Metabolic Panel', category: 'Lab', price: 800 },
  { code: '85025', description: 'Complete Blood Count (CBC)', category: 'Lab', price: 300 },
  { code: '80048', description: 'Basic Metabolic Panel', category: 'Lab', price: 500 },
  { code: '80069', description: 'Renal Function Panel', category: 'Lab', price: 600 },
  { code: '80061', description: 'Lipid Panel', category: 'Lab', price: 450 },
  { code: '84443', description: 'Thyroid Stimulating Hormone (TSH)', category: 'Lab', price: 400 },
  { code: '80051', description: 'Electrolyte Panel', category: 'Lab', price: 350 },
  { code: '81001', description: 'Urine Analysis', category: 'Lab', price: 200 },
  { code: '87040', description: 'Blood Culture', category: 'Lab', price: 600 },
  { code: '86703', description: 'Hepatitis B Surface Antigen', category: 'Lab', price: 500 },
  { code: '86704', description: 'Hepatitis C Antibody', category: 'Lab', price: 550 },
  { code: '87340', description: 'COVID-19 RT-PCR Test', category: 'Lab', price: 800 },
  { code: '85027', description: 'Hemoglobin A1C', category: 'Lab', price: 450 },
  { code: '80076', description: 'Liver Function Test (LFT)', category: 'Lab', price: 700 },
  { code: '80047', description: 'Basic Metabolic Panel with eGFR', category: 'Lab', price: 550 },
  
  // Radiology Services
  { code: '71020', description: 'Chest X-Ray (PA & Lateral)', category: 'Radiology', price: 500 },
  { code: '71010', description: 'Chest X-Ray (Single View)', category: 'Radiology', price: 350 },
  { code: '70450', description: 'CT Head without Contrast', category: 'Radiology', price: 3000 },
  { code: '70460', description: 'CT Head with Contrast', category: 'Radiology', price: 3500 },
  { code: '70470', description: 'CT Chest without Contrast', category: 'Radiology', price: 3200 },
  { code: '72141', description: 'MRI Brain without Contrast', category: 'Radiology', price: 5000 },
  { code: '72146', description: 'MRI Brain with Contrast', category: 'Radiology', price: 6000 },
  { code: '76700', description: 'Ultrasound Abdomen Complete', category: 'Radiology', price: 1500 },
  { code: '76705', description: 'Ultrasound Pelvis', category: 'Radiology', price: 1200 },
  { code: '76805', description: 'Ultrasound Obstetric', category: 'Radiology', price: 1800 },
  { code: '93000', description: 'Electrocardiogram (ECG/EKG)', category: 'Radiology', price: 400 },
  { code: '93015', description: 'ECG with Interpretation', category: 'Radiology', price: 600 },
  { code: '73060', description: 'X-Ray Ankle (2 Views)', category: 'Radiology', price: 400 },
  { code: '73070', description: 'X-Ray Knee (3 Views)', category: 'Radiology', price: 450 },
  { code: '73080', description: 'X-Ray Wrist (2 Views)', category: 'Radiology', price: 400 },
  
  // Procedures
  { code: '36415', description: 'Routine Venipuncture', category: 'Procedure', price: 100 },
  { code: '36416', description: 'Venipuncture - Difficult', category: 'Procedure', price: 150 },
  { code: '36420', description: 'Venipuncture - Therapeutic Phlebotomy', category: 'Procedure', price: 200 },
  { code: '36425', description: 'Venipuncture - Age 3+', category: 'Procedure', price: 120 },
  { code: '36410', description: 'Venipuncture - Under Age 3', category: 'Procedure', price: 180 },
  { code: '36406', description: 'IV Infusion - Initial', category: 'Procedure', price: 250 },
  { code: '36410', description: 'IV Infusion - Subsequent', category: 'Procedure', price: 150 },
  { code: '36415', description: 'IV Push - Single Drug', category: 'Procedure', price: 100 },
  { code: '36416', description: 'IV Push - Multiple Drugs', category: 'Procedure', price: 150 },
  { code: '36420', description: 'IV Infusion - Hydration', category: 'Procedure', price: 300 },
  { code: '36425', description: 'IV Infusion - Medication', category: 'Procedure', price: 350 },
  { code: '36430', description: 'IV Infusion - Blood Products', category: 'Procedure', price: 400 },
  { code: '36440', description: 'IV Infusion - Chemotherapy', category: 'Procedure', price: 500 },
  { code: '36450', description: 'IV Infusion - TPN', category: 'Procedure', price: 450 },
  { code: '36455', description: 'IV Infusion - Pain Management', category: 'Procedure', price: 400 },
  
  // Surgery Services
  { code: '10021', description: 'Fine Needle Aspiration', category: 'Surgery', price: 2000 },
  { code: '10040', description: 'Acne Surgery', category: 'Surgery', price: 1500 },
  { code: '10060', description: 'Incision and Drainage - Abscess', category: 'Surgery', price: 2500 },
  { code: '10080', description: 'Incision and Drainage - Complicated', category: 'Surgery', price: 3500 },
  { code: '10120', description: 'Removal of Foreign Body', category: 'Surgery', price: 2000 },
  { code: '10140', description: 'Debridement - Extensive', category: 'Surgery', price: 4000 },
  { code: '11042', description: 'Debridement - Subcutaneous Tissue', category: 'Surgery', price: 3000 },
  { code: '11043', description: 'Debridement - Muscle and/or Fascia', category: 'Surgery', price: 5000 },
  { code: '11044', description: 'Debridement - Bone', category: 'Surgery', price: 6000 },
  { code: '12001', description: 'Simple Repair - Face', category: 'Surgery', price: 1500 },
  { code: '12002', description: 'Simple Repair - Trunk', category: 'Surgery', price: 1200 },
  { code: '12004', description: 'Simple Repair - Extremities', category: 'Surgery', price: 1000 },
  { code: '12011', description: 'Intermediate Repair - Face', category: 'Surgery', price: 2500 },
  { code: '12013', description: 'Intermediate Repair - Extremities', category: 'Surgery', price: 2000 },
  { code: '12031', description: 'Complex Repair - Face', category: 'Surgery', price: 4000 },
  { code: '12032', description: 'Complex Repair - Trunk', category: 'Surgery', price: 3500 },
  { code: '12034', description: 'Complex Repair - Extremities', category: 'Surgery', price: 3000 },
  
  // Cardiology Services
  { code: '93000', description: 'ECG - Complete', category: 'Cardiology', price: 400 },
  { code: '93015', description: 'ECG with Interpretation', category: 'Cardiology', price: 600 },
  { code: '93017', description: 'ECG - Rhythm Strip', category: 'Cardiology', price: 300 },
  { code: '93040', description: 'ECG - Rhythm Evaluation', category: 'Cardiology', price: 500 },
  { code: '93041', description: 'ECG - Interpretation', category: 'Cardiology', price: 400 },
  { code: '93306', description: 'Echocardiogram - Complete', category: 'Cardiology', price: 3500 },
  { code: '93307', description: 'Echocardiogram - Limited', category: 'Cardiology', price: 2500 },
  { code: '93308', description: 'Echocardiogram - Follow-up', category: 'Cardiology', price: 2000 },
  { code: '93350', description: 'Echocardiogram - Stress', category: 'Cardiology', price: 5000 },
  { code: '93351', description: 'Echocardiogram - Transesophageal', category: 'Cardiology', price: 6000 },
  { code: '93015', description: 'Stress Test - Exercise', category: 'Cardiology', price: 4000 },
  { code: '93017', description: 'Stress Test - Pharmacological', category: 'Cardiology', price: 4500 },
  { code: '93018', description: 'Holter Monitor - 24 Hour', category: 'Cardiology', price: 3000 },
  { code: '93024', description: 'Holter Monitor - 48 Hour', category: 'Cardiology', price: 4000 },
  { code: '93025', description: 'Event Monitor - 30 Day', category: 'Cardiology', price: 5000 },
  
  // Room Charges
  { code: 'ROOM001', description: 'General Ward - Single Day', category: 'Room', price: 1500 },
  { code: 'ROOM002', description: 'Semi-Private Room - Single Day', category: 'Room', price: 2500 },
  { code: 'ROOM003', description: 'Private Room - Single Day', category: 'Room', price: 4000 },
  { code: 'ROOM004', description: 'Deluxe Room - Single Day', category: 'Room', price: 6000 },
  { code: 'ROOM005', description: 'ICU - Single Day', category: 'Room', price: 8000 },
  { code: 'ROOM006', description: 'CCU - Single Day', category: 'Room', price: 8500 },
  { code: 'ROOM007', description: 'NICU - Single Day', category: 'Room', price: 10000 },
  { code: 'ROOM008', description: 'Emergency Observation - Single Day', category: 'Room', price: 3000 },
  
  // Pharmacy (Common Medications)
  { code: 'PHARM001', description: 'Paracetamol 500mg - Tablet', category: 'Pharmacy', price: 5 },
  { code: 'PHARM002', description: 'Ibuprofen 400mg - Tablet', category: 'Pharmacy', price: 8 },
  { code: 'PHARM003', description: 'Amoxicillin 500mg - Capsule', category: 'Pharmacy', price: 15 },
  { code: 'PHARM004', description: 'Azithromycin 500mg - Tablet', category: 'Pharmacy', price: 25 },
  { code: 'PHARM005', description: 'Omeprazole 20mg - Capsule', category: 'Pharmacy', price: 12 },
  { code: 'PHARM006', description: 'Metformin 500mg - Tablet', category: 'Pharmacy', price: 10 },
  { code: 'PHARM007', description: 'Atorvastatin 10mg - Tablet', category: 'Pharmacy', price: 18 },
  { code: 'PHARM008', description: 'Amlodipine 5mg - Tablet', category: 'Pharmacy', price: 8 },
  { code: 'PHARM009', description: 'Salbutamol Inhaler', category: 'Pharmacy', price: 150 },
  { code: 'PHARM010', description: 'Insulin Glargine 100IU/ml - Vial', category: 'Pharmacy', price: 450 },
]

const insuranceProviders = ['Star Health', 'HDFC Ergo', 'ICICI Lombard', 'Bajaj Allianz', 'Reliance General']

export function generateCPTCodes(): CPTCode[] {
  // Return the comprehensive list of CPT codes
  // Additional codes can be added here if needed
  return cptCodes
}

export function generateInsuranceRules(): InsuranceRule[] {
  return insuranceProviders.map(provider => ({
    provider,
    coveragePercentage: faker.number.int({ min: 70, max: 90 }),
    copay: faker.number.int({ min: 100, max: 500 }),
    deductible: faker.number.int({ min: 5000, max: 25000 }),
    maxCoverage: faker.number.int({ min: 500000, max: 10000000 }),
    requiresPreAuth: faker.datatype.boolean({ probability: 0.3 }),
    preAuthValidity: faker.number.int({ min: 7, max: 30 }),
  }))
}

// Export singletons
let cachedCPTCodes: CPTCode[] | null = null
let cachedInsuranceRules: InsuranceRule[] | null = null

export function getCPTCodes(): CPTCode[] {
  if (!cachedCPTCodes) {
    cachedCPTCodes = generateCPTCodes()
  }
  return cachedCPTCodes
}

export function getInsuranceRules(): InsuranceRule[] {
  if (!cachedInsuranceRules) {
    cachedInsuranceRules = generateInsuranceRules()
  }
  return cachedInsuranceRules
}

export function findCPTByCode(code: string): CPTCode | undefined {
  return getCPTCodes().find(cpt => cpt.code === code)
}

export function getInsuranceRule(provider: string): InsuranceRule | undefined {
  return getInsuranceRules().find(rule => rule.provider === provider)
}

