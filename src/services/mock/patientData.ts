import { faker } from '@faker-js/faker'
import { Patient, Address, EmergencyContact, Allergy, CurrentMedication, PastSurgery, FamilyHistory, InsuranceDetails, DigitalSignature } from '@/types/patient'
import { generateUHD } from '@/lib/utils'

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] as const
const genders = ['Male', 'Female', 'Other'] as const
const insuranceProviders = ['Star Health', 'HDFC Ergo', 'ICICI Lombard', 'Bajaj Allianz', 'Reliance General']
const allergies = ['Penicillin', 'Aspirin', 'Peanuts', 'Dust', 'Latex', 'Shellfish', 'Eggs', 'Soy']

function generateAddress(): Address {
  return {
    line1: faker.location.streetAddress(),
    line2: faker.location.secondaryAddress(),
    city: faker.location.city(),
    state: faker.location.state(),
    pincode: faker.location.zipCode('######'),
    country: 'India',
  }
}

function generateEmergencyContact(): EmergencyContact {
  return {
    name: faker.person.fullName(),
    relationship: faker.helpers.arrayElement(['Spouse', 'Parent', 'Child', 'Sibling', 'Friend', 'Other']),
    mobile: faker.phone.number('##########'),
    email: faker.internet.email(),
    address: faker.location.streetAddress(),
    canMakeMedicalDecisions: faker.datatype.boolean(),
  }
}

function generateAllergy(): Allergy {
  return {
    type: faker.helpers.arrayElement(['drug', 'food', 'environmental', 'other']),
    name: faker.helpers.arrayElement(allergies),
    severity: faker.helpers.arrayElement(['Mild', 'Moderate', 'Severe', 'Anaphylactic']),
    reaction: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.7 }),
  }
}

function generateCurrentMedication(): CurrentMedication {
  const medications = ['Paracetamol', 'Metformin', 'Amlodipine', 'Atorvastatin', 'Omeprazole']
  return {
    name: faker.helpers.arrayElement(medications),
    dosage: faker.helpers.arrayElement(['500mg', '250mg', '10mg', '20mg']),
    frequency: faker.helpers.arrayElement(['Once daily', 'Twice daily', 'Three times daily', 'As needed']),
    startDate: faker.date.past({ years: 1 }),
    prescribedBy: `Dr. ${faker.person.fullName()}`,
  }
}

function generatePastSurgery(): PastSurgery {
  const surgeries = ['Appendectomy', 'Gallbladder Removal', 'Knee Replacement', 'Cataract Surgery', 'Hernia Repair']
  return {
    procedure: faker.helpers.arrayElement(surgeries),
    date: faker.date.past({ years: 10 }),
    hospital: faker.company.name() + ' Hospital',
    surgeon: `Dr. ${faker.person.fullName()}`,
  }
}

function generateFamilyHistory(): FamilyHistory {
  const conditions = ['Diabetes', 'Hypertension', 'Heart Disease', 'Cancer', 'Asthma']
  return {
    condition: faker.helpers.arrayElement(conditions),
    relation: faker.helpers.arrayElement(['Parent', 'Sibling', 'Grandparent', 'Other']),
    ageAtDiagnosis: faker.number.int({ min: 30, max: 80 }),
  }
}

function generateInsurance(): InsuranceDetails {
  return {
    provider: faker.helpers.arrayElement(insuranceProviders),
    policyNumber: faker.string.alphanumeric(10).toUpperCase(),
    policyHolder: faker.person.fullName(),
    relationship: faker.helpers.arrayElement(['Self', 'Spouse', 'Parent', 'Employer']),
    coverageType: faker.helpers.arrayElement(['Cashless', 'Reimbursement']),
    sumInsured: faker.number.int({ min: 100000, max: 10000000 }),
    validity: {
      from: faker.date.past({ years: 1 }),
      to: faker.date.future({ years: 1 }),
    },
    tpa: faker.helpers.maybe(() => faker.company.name(), { probability: 0.5 }),
  }
}

function generateDigitalSignature(): DigitalSignature {
  return {
    signed: true,
    signature: faker.string.alphanumeric(20),
    witness: faker.person.fullName(),
    date: faker.date.recent({ days: 30 }),
  }
}

export function generateMockPatients(count: number = 1000): Patient[] {
  const patients: Patient[] = []

  for (let i = 0; i < count; i++) {
    const dateOfBirth = faker.date.birthdate({ min: 1, max: 90, mode: 'age' })
    const age = new Date().getFullYear() - dateOfBirth.getFullYear()

    const patient: Patient = {
      id: `patient-${i + 1}`,
      uhd: generateUHD(),
      personalDetails: {
        fullName: faker.person.fullName(),
        dateOfBirth,
        age,
        gender: faker.helpers.arrayElement(genders),
        maritalStatus: faker.helpers.arrayElement(['Single', 'Married', 'Divorced', 'Widowed']),
        bloodGroup: faker.helpers.arrayElement(bloodGroups),
        nationality: 'Indian',
        religion: faker.helpers.arrayElement(['Hindu', 'Muslim', 'Christian', 'Sikh', 'Other']),
        languages: faker.helpers.arrayElements(['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali'], { min: 1, max: 3 }),
      },
      identification: {
        type: faker.helpers.arrayElement(['Aadhar', 'PAN', 'Passport', 'Driving License', 'Voter ID']),
        number: faker.string.alphanumeric(12).toUpperCase(),
        expiryDate: faker.date.future({ years: 5 }),
      },
      contact: {
        mobile: faker.phone.number('##########'),
        alternateMobile: faker.helpers.maybe(() => faker.phone.number('##########'), { probability: 0.5 }),
        email: faker.internet.email(),
        address: {
          current: generateAddress(),
          permanent: faker.helpers.maybe(() => generateAddress(), { probability: 0.3 }),
        },
        emergencyContacts: Array.from({ length: faker.number.int({ min: 1, max: 3 }) }, () => generateEmergencyContact()),
      },
      medical: {
        knownAllergies: Array.from({ length: faker.number.int({ min: 0, max: 3 }) }, () => generateAllergy()),
        currentMedications: Array.from({ length: faker.number.int({ min: 0, max: 4 }) }, () => generateCurrentMedication()),
        chronicConditions: faker.helpers.arrayElements(['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease'], { min: 0, max: 3 }),
        pastSurgeries: Array.from({ length: faker.number.int({ min: 0, max: 2 }) }, () => generatePastSurgery()),
        familyHistory: Array.from({ length: faker.number.int({ min: 0, max: 3 }) }, () => generateFamilyHistory()),
      },
      lifestyle: {
        smoking: {
          status: faker.helpers.arrayElement(['Never', 'Former', 'Current']),
          years: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 30 }), { probability: 0.3 }),
          cigarettesPerDay: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 40 }), { probability: 0.2 }),
          quitDate: faker.helpers.maybe(() => faker.date.past({ years: 5 }), { probability: 0.2 }),
        },
        alcohol: {
          status: faker.helpers.arrayElement(['Never', 'Occasional', 'Regular']),
          unitsPerWeek: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 20 }), { probability: 0.4 }),
          type: faker.helpers.maybe(() => faker.helpers.arrayElement(['Beer', 'Wine', 'Whiskey']), { probability: 0.3 }),
        },
        diet: faker.helpers.arrayElement(['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Other']),
        physicalActivity: faker.helpers.arrayElement(['Sedentary', 'Light', 'Moderate', 'Heavy']),
        occupation: faker.person.jobTitle(),
      },
      insurance: {
        primaryInsurance: generateInsurance(),
        secondaryInsurance: faker.helpers.maybe(() => generateInsurance(), { probability: 0.2 }),
        governmentScheme: faker.helpers.maybe(
          () => ({
            schemeName: faker.helpers.arrayElement(['Ayushman Bharat', 'ESIC', 'CGHS', 'ECHS']),
            beneficiaryId: faker.string.alphanumeric(12).toUpperCase(),
            verificationStatus: faker.helpers.arrayElement(['Pending', 'Verified', 'Rejected']),
          }),
          { probability: 0.3 }
        ),
      },
      consents: {
        generalConsent: generateDigitalSignature(),
        privacyConsent: generateDigitalSignature(),
        financialConsent: generateDigitalSignature(),
        photoConsent: faker.helpers.maybe(() => generateDigitalSignature(), { probability: 0.5 }),
      },
      createdAt: faker.date.past({ years: 2 }),
      updatedAt: faker.date.recent({ days: 30 }),
      createdBy: faker.helpers.arrayElement(['receptionist-1', 'receptionist-2', 'receptionist-3']),
      hospitalId: faker.helpers.arrayElement(['hosp-1', 'hosp-2', 'hosp-3', 'hosp-4', 'hosp-5']),

      // Indian Market Fields
      abhaNumber: faker.string.numeric(14),
      abhaAddress: `${faker.person.firstName().toLowerCase()}@abdm`,
      isMLC: faker.datatype.boolean({ probability: 0.1 }), // 10% chance of MLC
      mlcNumber: faker.datatype.boolean({ probability: 0.1 }) ? `MLC-${faker.string.alphanumeric(6).toUpperCase()}` : undefined,
      caste: faker.helpers.arrayElement(['General', 'OBC', 'SC', 'ST', 'Other']),
      economicStatus: faker.helpers.arrayElement(['APL', 'BPL']),
      rationCardNumber: faker.string.numeric(12),
      guardianName: faker.person.fullName(),
      guardianRelationship: faker.helpers.arrayElement(['Father', 'Mother', 'Spouse', 'Son', 'Daughter']),
    }

    patients.push(patient)
  }

  // Cache the patients
  cachedPatients = patients
  return patients
}

// Export singleton instance
let cachedPatients: Patient[] | null = null

export function getMockPatients(): Patient[] {
  if (!cachedPatients) {
    cachedPatients = generateMockPatients(1000)
  }
  return cachedPatients || []
}

