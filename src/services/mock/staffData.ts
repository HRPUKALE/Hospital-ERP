import { faker } from '@faker-js/faker'
import { User, UserRole, Permission } from '@/types/user'
import { PERMISSION_MATRIX } from '@/lib/utils/permissionMatrix'

// Fixed names for staff to prevent profile changes
const FIXED_STAFF_NAMES = {
  'super-admin': ['John Smith', 'Sarah Johnson'],
  'hospital-admin': ['Michael Chen', 'Emily Rodriguez', 'David Kim', 'Lisa Anderson', 'Robert Taylor'],
  'doctor': [
    'Dr. James Wilson', 'Dr. Maria Garcia', 'Dr. William Brown', 'Dr. Jennifer Lee', 'Dr. Christopher Davis',
    'Dr. Amanda Martinez', 'Dr. Matthew Thompson', 'Dr. Jessica White', 'Dr. Daniel Harris', 'Dr. Ashley Clark',
    'Dr. Ryan Lewis', 'Dr. Nicole Walker', 'Dr. Kevin Hall', 'Dr. Stephanie Young', 'Dr. Brandon King',
    'Dr. Samantha Wright', 'Dr. Justin Lopez', 'Dr. Megan Hill', 'Dr. Tyler Green', 'Dr. Rachel Adams'
  ],
  'nurse': [
    'Patricia Moore', 'Linda Jackson', 'Barbara Martin', 'Elizabeth Thompson', 'Jennifer Garcia',
    'Maria Rodriguez', 'Susan Lewis', 'Margaret Lee', 'Dorothy Walker', 'Lisa Hall',
    'Nancy Allen', 'Karen Young', 'Betty King', 'Helen Wright', 'Sandra Lopez',
    'Donna Hill', 'Carol Green', 'Ruth Adams', 'Sharon Nelson', 'Michelle Baker',
    'Laura Gonzalez', 'Sarah Perez', 'Kimberly Torres', 'Deborah Flores', 'Angela Rivera',
    'Brenda Cooper', 'Amy Richardson', 'Cynthia Cox', 'Kathleen Howard', 'Pamela Ward'
  ],
  'receptionist': [
    'Amanda Foster', 'Jessica Butler', 'Melissa Simmons', 'Nicole Foster', 'Stephanie Bryant',
    'Rebecca Alexander', 'Shannon Russell', 'Tiffany Griffin', 'Rachel Diaz', 'Lauren Hayes'
  ],
  'pharmacist': [
    'Thomas Myers', 'Richard Ford', 'Joseph Rivera', 'Charles Hamilton', 'Daniel Graham',
    'Mark Sullivan', 'Paul Wallace', 'Steven Woods', 'Andrew Cole', 'Kenneth West'
  ],
  'lab-technician': [
    'Kevin Brooks', 'Brian Sanders', 'Timothy Price', 'Jason Bennett', 'Jeffrey Wood',
    'Ryan Barnes', 'Jacob Ross', 'Gary Henderson', 'Nicholas Coleman', 'Eric Jenkins',
    'Jonathan Perry', 'Brandon Powell', 'Tyler Long', 'Sean Patterson', 'Nathan Hughes'
  ],
}

// Cache for generated users
let cachedUsers: User[] | null = null

export function generateMockUsers(): User[] {
  // Return cached users if available
  if (cachedUsers) {
    return cachedUsers
  }

  const users: User[] = []

  // Super Admin (2 users)
  for (let i = 0; i < 2; i++) {
    users.push({
      id: `super-admin-${i + 1}`,
      email: `superadmin${i + 1}@hospitalerp.com`,
      name: FIXED_STAFF_NAMES['super-admin'][i] || `Super Admin ${i + 1}`,
      role: 'super-admin',
      permissions: PERMISSION_MATRIX['super-admin'],
      mfaEnabled: true,
      employeeId: `SA${String(i + 1).padStart(4, '0')}`,
    })
  }

  // Hospital Admin (5 users)
  for (let i = 0; i < 5; i++) {
    users.push({
      id: `hospital-admin-${i + 1}`,
      email: `admin${i + 1}@hospital.com`,
      mobile: `98765${String(i + 1).padStart(5, '0')}`,
      name: FIXED_STAFF_NAMES['hospital-admin'][i] || `Hospital Admin ${i + 1}`,
      role: 'hospital-admin',
      hospitalId: `hosp-${i + 1}`,
      permissions: PERMISSION_MATRIX['hospital-admin'],
      mfaEnabled: true,
      employeeId: `HA${String(i + 1).padStart(4, '0')}`,
      designation: 'Hospital Administrator',
    })
  }

  // Doctors (20 users)
  const specializations = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'General Medicine',
    'Surgery',
    'Dermatology',
    'Psychiatry',
  ]
  for (let i = 0; i < 20; i++) {
    users.push({
      id: `doctor-${i + 1}`,
      email: `doctor${i + 1}@hospital.com`,
      name: FIXED_STAFF_NAMES['doctor'][i] || `Dr. Doctor ${i + 1}`,
      role: 'doctor',
      hospitalId: `hosp-${Math.floor(i / 4) + 1}`,
      departmentId: `dept-${(i % 4) + 1}`,
      department: specializations[i % specializations.length],
      specialization: faker.person.jobArea(),
      permissions: PERMISSION_MATRIX['doctor'],
      mfaEnabled: faker.datatype.boolean(),
      avatar: faker.image.avatar(),
      employeeId: `EMP-${faker.string.alphanumeric(6).toUpperCase()}`,
      designation: 'Senior Consultant',

      // Indian Staff Details
      registrationNumber: `MCI-${faker.string.numeric(6)}`,
      qualification: 'MBBS, MD',
      panCard: faker.string.alphanumeric(10).toUpperCase(),
      bankDetails: {
        accountNumber: faker.finance.accountNumber(),
        ifscCode: 'SBIN0001234',
        bankName: 'State Bank of India',
      },
    })
  }

  // Nurses (30 users)
  const departments = ['General Ward', 'ICU', 'Emergency', 'OPD', 'Pediatrics']
  for (let i = 0; i < 30; i++) {
    users.push({
      id: `nurse-${i + 1}`,
      email: `nurse${i + 1}@hospital.com`,
      name: FIXED_STAFF_NAMES['nurse'][i] || `Nurse ${i + 1}`,
      role: 'nurse',
      hospitalId: `hosp-${Math.floor(i / 6) + 1}`,
      departmentId: `dept-${(i % 5) + 1}`,
      department: departments[i % departments.length],
      permissions: PERMISSION_MATRIX['nurse'],
      mfaEnabled: false,
      employeeId: `NUR${String(i + 1).padStart(4, '0')}`,
      designation: i < 10 ? 'Senior Nurse' : 'Staff Nurse',
    })
  }

  // Charge Nurses (5 users)
  for (let i = 0; i < 5; i++) {
    users.push({
      id: `charge-nurse-${i + 1}`,
      email: `chargenurse${i + 1}@hospital.com`,
      name: `Nurse Incharge ${['Sarah Martinez', 'Emily Thompson', 'Jessica Davis', 'Amanda Wilson', 'Michelle Brown'][i]}`,
      role: 'charge-nurse',
      hospitalId: `hosp-${i + 1}`,
      departmentId: `dept-${(i % 5) + 1}`,
      department: departments[i % departments.length],
      permissions: [...PERMISSION_MATRIX['nurse'], 'manage:staff' as Permission],
      mfaEnabled: false,
      employeeId: `CHN${String(i + 1).padStart(4, '0')}`,
      designation: 'Charge Nurse',
    })
  }

  // Receptionists (10 users)
  for (let i = 0; i < 10; i++) {
    users.push({
      id: `receptionist-${i + 1}`,
      email: `receptionist${i + 1}@hospital.com`,
      name: FIXED_STAFF_NAMES['receptionist'][i] || `Receptionist ${i + 1}`,
      role: 'receptionist',
      hospitalId: `hosp-${Math.floor(i / 2) + 1}`,
      department: 'Front Desk',
      permissions: PERMISSION_MATRIX['receptionist'],
      mfaEnabled: false,
      employeeId: `REC${String(i + 1).padStart(4, '0')}`,
      designation: 'Receptionist',
    })
  }

  // Pharmacists (8 users)
  for (let i = 0; i < 8; i++) {
    users.push({
      id: `pharmacist-${i + 1}`,
      email: `pharmacist${i + 1}@hospital.com`,
      name: FIXED_STAFF_NAMES['pharmacist'][i] || `Pharmacist ${i + 1}`,
      role: 'pharmacist',
      hospitalId: `hosp-${Math.floor(i / 2) + 1}`,
      department: 'Pharmacy',
      permissions: PERMISSION_MATRIX['pharmacist'],
      mfaEnabled: false,
      employeeId: `PHA${String(i + 1).padStart(4, '0')}`,
      designation: 'Pharmacist',
    })
  }

  // Lab Technicians (12 users)
  for (let i = 0; i < 12; i++) {
    users.push({
      id: `lab-tech-${i + 1}`,
      email: `labtech${i + 1}@hospital.com`,
      name: FIXED_STAFF_NAMES['lab-technician'][i] || `Lab Tech ${i + 1}`,
      role: 'lab-technician',
      hospitalId: `hosp-${Math.floor(i / 3) + 1}`,
      department: 'Laboratory',
      permissions: PERMISSION_MATRIX['lab-technician'],
      mfaEnabled: false,
      employeeId: `LAB${String(i + 1).padStart(4, '0')}`,
      designation: 'Lab Technician',
    })
  }

  // Patients (100 users - for login simulation)
  for (let i = 0; i < 100; i++) {
    users.push({
      id: `patient-${i + 1}`,
      email: `patient${i + 1}@example.com`,
      mobile: faker.phone.number('##########'),
      name: faker.person.fullName(),
      role: 'patient',
      permissions: PERMISSION_MATRIX['patient'],
      mfaEnabled: false,
    })
  }

  // Cache the users
  cachedUsers = users
  return users
}

// Export function to get cached users
export function getMockUsers(): User[] {
  if (!cachedUsers) {
    generateMockUsers()
  }
  return cachedUsers || []
}

// Function to clear cache (useful for testing)
export function clearMockUsersCache(): void {
  cachedUsers = null
}

