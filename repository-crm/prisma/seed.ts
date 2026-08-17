import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Clear existing data
  console.log('🗑️  Clearing existing data...')
  await prisma.claim.deleteMany()
  await prisma.premium.deleteMany()
  await prisma.policy.deleteMany()
  await prisma.lead.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.user.deleteMany()

  // Create Users/Agents
  console.log('👥 Creating users...')
  const hashedPassword = await bcrypt.hash('password123', 10)
  
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@repositorycrm.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'admin',
        phone: '+91-9876543210',
        department: 'Management',
        region: 'National',
      },
    }),
    prisma.user.create({
      data: {
        email: 'rajesh.kumar@repositorycrm.com',
        password: hashedPassword,
        name: 'Rajesh Kumar',
        role: 'agent',
        phone: '+91-9876543211',
        department: 'Sales',
        region: 'North',
      },
    }),
    prisma.user.create({
      data: {
        email: 'priya.sharma@repositorycrm.com',
        password: hashedPassword,
        name: 'Priya Sharma',
        role: 'agent',
        phone: '+91-9876543212',
        department: 'Sales',
        region: 'South',
      },
    }),
    prisma.user.create({
      data: {
        email: 'amit.patel@repositorycrm.com',
        password: hashedPassword,
        name: 'Amit Patel',
        role: 'agent',
        phone: '+91-9876543213',
        department: 'Sales',
        region: 'West',
      },
    }),
    prisma.user.create({
      data: {
        email: 'sunita.mehta@repositorycrm.com',
        password: hashedPassword,
        name: 'Sunita Mehta',
        role: 'manager',
        phone: '+91-9876543214',
        department: 'Operations',
        region: 'East',
      },
    }),
  ])

  // Create Individual Customers
  console.log('👤 Creating individual customers...')
  const individualCustomers = await Promise.all([
    prisma.customer.create({
      data: {
        customerType: 'individual',
        customerCode: 'IND001',
        firstName: 'Vikram',
        lastName: 'Singh',
        dateOfBirth: new Date('1985-05-15'),
        gender: 'Male',
        email: 'vikram.singh@email.com',
        phone: '+91-9876543220',
        address: '123 MG Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        status: 'active',
        segment: 'premium',
        assignedAgent: users[1].id,
        totalPolicies: 3,
        totalPremium: 125000,
      },
    }),
    prisma.customer.create({
      data: {
        customerType: 'individual',
        customerCode: 'IND002',
        firstName: 'Anita',
        lastName: 'Desai',
        dateOfBirth: new Date('1990-08-22'),
        gender: 'Female',
        email: 'anita.desai@email.com',
        phone: '+91-9876543221',
        address: '456 Brigade Road',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560001',
        status: 'active',
        segment: 'standard',
        assignedAgent: users[2].id,
        totalPolicies: 2,
        totalPremium: 65000,
      },
    }),
    prisma.customer.create({
      data: {
        customerType: 'individual',
        customerCode: 'IND003',
        firstName: 'Rahul',
        lastName: 'Verma',
        dateOfBirth: new Date('1978-12-10'),
        gender: 'Male',
        email: 'rahul.verma@email.com',
        phone: '+91-9876543222',
        address: '789 Park Street',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700001',
        status: 'active',
        segment: 'premium',
        assignedAgent: users[1].id,
        totalPolicies: 4,
        totalPremium: 180000,
      },
    }),
    prisma.customer.create({
      data: {
        customerType: 'individual',
        customerCode: 'IND004',
        firstName: 'Meera',
        lastName: 'Joshi',
        dateOfBirth: new Date('1995-03-18'),
        gender: 'Female',
        email: 'meera.joshi@email.com',
        phone: '+91-9876543223',
        address: '321 Anna Salai',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600001',
        status: 'active',
        segment: 'basic',
        assignedAgent: users[3].id,
        totalPolicies: 1,
        totalPremium: 25000,
      },
    }),
    prisma.customer.create({
      data: {
        customerType: 'individual',
        customerCode: 'IND005',
        firstName: 'Sanjay',
        lastName: 'Gupta',
        dateOfBirth: new Date('1982-11-05'),
        gender: 'Male',
        email: 'sanjay.gupta@email.com',
        phone: '+91-9876543224',
        address: '654 Connaught Place',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001',
        status: 'active',
        segment: 'standard',
        assignedAgent: users[2].id,
        totalPolicies: 2,
        totalPremium: 85000,
      },
    }),
  ])

  // Create Corporate Customers
  console.log('🏢 Creating corporate customers...')
  const corporateCustomers = await Promise.all([
    prisma.customer.create({
      data: {
        customerType: 'corporate',
        customerCode: 'CORP001',
        companyName: 'Tech Solutions Pvt Ltd',
        gstNumber: '27AABCT1234F1Z5',
        panNumber: 'AABCT1234F',
        email: 'hr@techsolutions.com',
        phone: '+91-22-12345678',
        address: 'Tower A, BKC',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400051',
        status: 'active',
        segment: 'premium',
        assignedAgent: users[1].id,
        totalPolicies: 5,
        totalPremium: 4500000,
      },
    }),
    prisma.customer.create({
      data: {
        customerType: 'corporate',
        customerCode: 'CORP002',
        companyName: 'Manufacturing Industries Ltd',
        gstNumber: '29AABCI5678G1Z8',
        panNumber: 'AABCI5678G',
        email: 'admin@manufacturing.com',
        phone: '+91-80-87654321',
        address: 'Industrial Area Phase 2',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560099',
        status: 'active',
        segment: 'premium',
        assignedAgent: users[2].id,
        totalPolicies: 8,
        totalPremium: 8900000,
      },
    }),
    prisma.customer.create({
      data: {
        customerType: 'corporate',
        customerCode: 'CORP003',
        companyName: 'Retail Chain India Pvt Ltd',
        gstNumber: '09AABCR9012H1Z6',
        panNumber: 'AABCR9012H',
        email: 'contact@retailchain.com',
        phone: '+91-11-23456789',
        address: 'Nehru Place',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110019',
        status: 'active',
        segment: 'standard',
        assignedAgent: users[3].id,
        totalPolicies: 3,
        totalPremium: 2100000,
      },
    }),
  ])

  const allCustomers = [...individualCustomers, ...corporateCustomers]

  // Create Leads
  console.log('📊 Creating leads...')
  await Promise.all([
    prisma.lead.create({
      data: {
        leadCode: 'LEAD001',
        name: 'Deepak Malhotra',
        email: 'deepak.m@email.com',
        phone: '+91-9876543230',
        customerType: 'individual',
        insuranceType: 'health',
        productInterest: 'Family Health Insurance',
        status: 'new',
        priority: 'high',
        source: 'website',
        assignedTo: users[1].id,
        expectedValue: 50000,
        followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.lead.create({
      data: {
        leadCode: 'LEAD002',
        name: 'Kavita Reddy',
        email: 'kavita.r@email.com',
        phone: '+91-9876543231',
        customerType: 'individual',
        insuranceType: 'motor',
        productInterest: 'Car Insurance',
        status: 'contacted',
        priority: 'medium',
        source: 'referral',
        assignedTo: users[2].id,
        expectedValue: 15000,
        followUpDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.lead.create({
      data: {
        leadCode: 'LEAD003',
        name: 'Nexus Enterprises',
        email: 'contact@nexus.com',
        phone: '+91-9876543232',
        customerType: 'corporate',
        insuranceType: 'fire',
        productInterest: 'Commercial Property Insurance',
        status: 'qualified',
        priority: 'high',
        source: 'cold-call',
        assignedTo: users[3].id,
        expectedValue: 1500000,
        followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.lead.create({
      data: {
        leadCode: 'LEAD004',
        name: 'Global Shipping Corp',
        email: 'ops@globalship.com',
        phone: '+91-9876543233',
        customerType: 'corporate',
        insuranceType: 'marine',
        productInterest: 'Cargo Insurance',
        status: 'proposal',
        priority: 'high',
        source: 'advertisement',
        assignedTo: users[1].id,
        expectedValue: 2500000,
        closureDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.lead.create({
      data: {
        leadCode: 'LEAD005',
        name: 'Nisha Kapoor',
        email: 'nisha.k@email.com',
        phone: '+91-9876543234',
        customerType: 'individual',
        insuranceType: 'life',
        productInterest: 'Term Life Insurance',
        status: 'new',
        priority: 'medium',
        source: 'social-media',
        assignedTo: users[2].id,
        expectedValue: 30000,
        followUpDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      },
    }),
  ])

  // Create Health Insurance Policies
  console.log('🏥 Creating health insurance policies...')
  const healthPolicies = await Promise.all([
    prisma.policy.create({
      data: {
        policyNumber: 'HLT/IND/2024/001',
        customerId: individualCustomers[0].id,
        insuranceType: 'health',
        policyType: 'individual',
        productName: 'Star Health Comprehensive',
        insurerName: 'Star Health Insurance',
        sumInsured: 1000000,
        premiumAmount: 33333,
        gst: 6000,
        totalPremium: 39333,
        paymentMode: 'annual',
        issueDate: new Date('2024-01-15'),
        startDate: new Date('2024-02-01'),
        endDate: new Date('2025-01-31'),
        renewalDate: new Date('2025-02-01'),
        lastPaidDate: new Date('2024-01-15'),
        status: 'active',
        paymentStatus: 'paid',
        familySize: 4,
        coverageType: 'family',
        agentId: users[1].id,
        commissionRate: 15,
        commissionPaid: true,
      },
    }),
    prisma.policy.create({
      data: {
        policyNumber: 'HLT/IND/2024/002',
        customerId: individualCustomers[1].id,
        insuranceType: 'health',
        policyType: 'individual',
        productName: 'Care Supreme',
        insurerName: 'Care Health Insurance',
        sumInsured: 500000,
        premiumAmount: 12500,
        gst: 2250,
        totalPremium: 14750,
        paymentMode: 'annual',
        issueDate: new Date('2024-03-10'),
        startDate: new Date('2024-04-01'),
        endDate: new Date('2025-03-31'),
        renewalDate: new Date('2025-04-01'),
        lastPaidDate: new Date('2024-03-10'),
        status: 'active',
        paymentStatus: 'paid',
        familySize: 2,
        coverageType: 'self',
        agentId: users[2].id,
        commissionRate: 12,
        commissionPaid: true,
      },
    }),
    prisma.policy.create({
      data: {
        policyNumber: 'HLT/GRP/2024/001',
        customerId: corporateCustomers[0].id,
        insuranceType: 'health',
        policyType: 'group',
        productName: 'Group Mediclaim Policy',
        insurerName: 'HDFC Ergo Health',
        sumInsured: 50000000,
        premiumAmount: 1500000,
        gst: 270000,
        totalPremium: 1770000,
        paymentMode: 'annual',
        issueDate: new Date('2024-04-01'),
        startDate: new Date('2024-04-01'),
        endDate: new Date('2025-03-31'),
        renewalDate: new Date('2025-04-01'),
        lastPaidDate: new Date('2024-04-01'),
        status: 'active',
        paymentStatus: 'paid',
        familySize: 200,
        coverageType: 'family',
        agentId: users[1].id,
        commissionRate: 8,
        commissionPaid: true,
      },
    }),
  ])

  // Create Motor Insurance Policies
  console.log('🚗 Creating motor insurance policies...')
  const motorPolicies = await Promise.all([
    prisma.policy.create({
      data: {
        policyNumber: 'MTR/IND/2024/001',
        customerId: individualCustomers[0].id,
        insuranceType: 'motor',
        policyType: 'individual',
        productName: 'Comprehensive Car Insurance',
        insurerName: 'ICICI Lombard',
        sumInsured: 1200000,
        premiumAmount: 25000,
        gst: 4500,
        totalPremium: 29500,
        paymentMode: 'annual',
        issueDate: new Date('2024-01-20'),
        startDate: new Date('2024-02-01'),
        endDate: new Date('2025-01-31'),
        renewalDate: new Date('2025-02-01'),
        lastPaidDate: new Date('2024-01-20'),
        status: 'active',
        paymentStatus: 'paid',
        vehicleNumber: 'MH-01-AB-1234',
        vehicleMake: 'Honda',
        vehicleModel: 'City',
        vehicleYear: 2022,
        idv: 1200000,
        ncb: 20,
        agentId: users[1].id,
        commissionRate: 10,
        commissionPaid: true,
      },
    }),
    prisma.policy.create({
      data: {
        policyNumber: 'MTR/IND/2024/002',
        customerId: individualCustomers[2].id,
        insuranceType: 'motor',
        policyType: 'individual',
        productName: 'Two Wheeler Package',
        insurerName: 'Bajaj Allianz',
        sumInsured: 85000,
        premiumAmount: 3500,
        gst: 630,
        totalPremium: 4130,
        paymentMode: 'annual',
        issueDate: new Date('2024-02-15'),
        startDate: new Date('2024-03-01'),
        endDate: new Date('2025-02-28'),
        renewalDate: new Date('2025-03-01'),
        lastPaidDate: new Date('2024-02-15'),
        status: 'active',
        paymentStatus: 'paid',
        vehicleNumber: 'WB-04-CD-5678',
        vehicleMake: 'Honda',
        vehicleModel: 'Activa 6G',
        vehicleYear: 2023,
        idv: 85000,
        ncb: 0,
        agentId: users[1].id,
        commissionRate: 15,
        commissionPaid: true,
      },
    }),
    prisma.policy.create({
      data: {
        policyNumber: 'MTR/CORP/2024/001',
        customerId: corporateCustomers[1].id,
        insuranceType: 'motor',
        policyType: 'corporate',
        productName: 'Fleet Insurance',
        insurerName: 'New India Assurance',
        sumInsured: 15000000,
        premiumAmount: 450000,
        gst: 81000,
        totalPremium: 531000,
        paymentMode: 'annual',
        issueDate: new Date('2024-03-01'),
        startDate: new Date('2024-03-15'),
        endDate: new Date('2025-03-14'),
        renewalDate: new Date('2025-03-15'),
        lastPaidDate: new Date('2024-03-01'),
        status: 'active',
        paymentStatus: 'paid',
        vehicleNumber: 'Fleet of 50 vehicles',
        vehicleMake: 'Various',
        vehicleModel: 'Commercial Vehicles',
        vehicleYear: 2023,
        idv: 15000000,
        ncb: 0,
        agentId: users[2].id,
        commissionRate: 7,
        commissionPaid: true,
      },
    }),
  ])

  // Create Life Insurance Policies
  console.log('💼 Creating life insurance policies...')
  const lifePolicies = await Promise.all([
    prisma.policy.create({
      data: {
        policyNumber: 'LIF/IND/2024/001',
        customerId: individualCustomers[2].id,
        insuranceType: 'life',
        policyType: 'individual',
        productName: 'Term Life Plan',
        insurerName: 'HDFC Life',
        sumInsured: 10000000,
        premiumAmount: 25000,
        gst: 4500,
        totalPremium: 29500,
        paymentMode: 'annual',
        issueDate: new Date('2024-01-05'),
        startDate: new Date('2024-01-15'),
        endDate: new Date('2044-01-14'),
        renewalDate: new Date('2025-01-15'),
        lastPaidDate: new Date('2024-01-05'),
        status: 'active',
        paymentStatus: 'paid',
        planType: 'term',
        maturityAmount: 0,
        maturityDate: new Date('2044-01-14'),
        nominees: JSON.stringify([{ name: 'Mrs. Verma', relation: 'Spouse', share: 100 }]),
        agentId: users[1].id,
        commissionRate: 25,
        commissionPaid: true,
      },
    }),
    prisma.policy.create({
      data: {
        policyNumber: 'LIF/IND/2024/002',
        customerId: individualCustomers[4].id,
        insuranceType: 'life',
        policyType: 'individual',
        productName: 'Endowment Plan',
        insurerName: 'LIC of India',
        sumInsured: 2000000,
        premiumAmount: 55000,
        gst: 9900,
        totalPremium: 64900,
        paymentMode: 'annual',
        issueDate: new Date('2024-02-01'),
        startDate: new Date('2024-02-15'),
        endDate: new Date('2044-02-14'),
        renewalDate: new Date('2025-02-15'),
        lastPaidDate: new Date('2024-02-01'),
        status: 'active',
        paymentStatus: 'paid',
        planType: 'endowment',
        maturityAmount: 2500000,
        maturityDate: new Date('2044-02-14'),
        nominees: JSON.stringify([{ name: 'Mrs. Gupta', relation: 'Spouse', share: 100 }]),
        agentId: users[2].id,
        commissionRate: 20,
        commissionPaid: true,
      },
    }),
  ])

  // Create Fire Insurance Policies
  console.log('🔥 Creating fire insurance policies...')
  const firePolicies = await Promise.all([
    prisma.policy.create({
      data: {
        policyNumber: 'FIR/IND/2024/001',
        customerId: individualCustomers[0].id,
        insuranceType: 'fire',
        policyType: 'individual',
        productName: 'Home Fire Insurance',
        insurerName: 'Oriental Insurance',
        sumInsured: 5000000,
        premiumAmount: 15000,
        gst: 2700,
        totalPremium: 17700,
        paymentMode: 'annual',
        issueDate: new Date('2024-01-10'),
        startDate: new Date('2024-01-20'),
        endDate: new Date('2025-01-19'),
        renewalDate: new Date('2025-01-20'),
        lastPaidDate: new Date('2024-01-10'),
        status: 'active',
        paymentStatus: 'paid',
        propertyType: 'Residential',
        propertyValue: 5000000,
        propertyAddress: '123 MG Road, Mumbai',
        riskClass: 'Low',
        agentId: users[1].id,
        commissionRate: 12,
        commissionPaid: true,
      },
    }),
    prisma.policy.create({
      data: {
        policyNumber: 'FIR/CORP/2024/001',
        customerId: corporateCustomers[1].id,
        insuranceType: 'fire',
        policyType: 'corporate',
        productName: 'Industrial Fire Policy',
        insurerName: 'United India Insurance',
        sumInsured: 250000000,
        premiumAmount: 1500000,
        gst: 270000,
        totalPremium: 1770000,
        paymentMode: 'annual',
        issueDate: new Date('2024-02-01'),
        startDate: new Date('2024-02-15'),
        endDate: new Date('2025-02-14'),
        renewalDate: new Date('2025-02-15'),
        lastPaidDate: new Date('2024-02-01'),
        status: 'active',
        paymentStatus: 'paid',
        propertyType: 'Industrial',
        propertyValue: 250000000,
        propertyAddress: 'Industrial Area Phase 2, Bangalore',
        riskClass: 'Medium',
        agentId: users[2].id,
        commissionRate: 8,
        commissionPaid: true,
      },
    }),
  ])

  // Create Marine Insurance Policies
  console.log('⚓ Creating marine insurance policies...')
  const marinePolicies = await Promise.all([
    prisma.policy.create({
      data: {
        policyNumber: 'MAR/CORP/2024/001',
        customerId: corporateCustomers[1].id,
        insuranceType: 'marine',
        policyType: 'corporate',
        productName: 'Marine Cargo Policy',
        insurerName: 'National Insurance',
        sumInsured: 50000000,
        premiumAmount: 750000,
        gst: 135000,
        totalPremium: 885000,
        paymentMode: 'annual',
        issueDate: new Date('2024-01-25'),
        startDate: new Date('2024-02-01'),
        endDate: new Date('2025-01-31'),
        renewalDate: new Date('2025-02-01'),
        lastPaidDate: new Date('2024-01-25'),
        status: 'active',
        paymentStatus: 'paid',
        shipmentType: 'Container Cargo',
        voyageFrom: 'Mumbai Port',
        voyageTo: 'Singapore Port',
        cargoValue: 50000000,
        agentId: users[2].id,
        commissionRate: 6,
        commissionPaid: true,
      },
    }),
  ])

  // Create Policies Due for Renewal (Next 30 days)
  console.log('⏰ Creating policies due for renewal...')
  await Promise.all([
    prisma.policy.create({
      data: {
        policyNumber: 'HLT/IND/2023/101',
        customerId: individualCustomers[3].id,
        insuranceType: 'health',
        policyType: 'individual',
        productName: 'Max Bupa Health Companion',
        insurerName: 'Niva Bupa Health Insurance',
        sumInsured: 300000,
        premiumAmount: 9000,
        gst: 1620,
        totalPremium: 10620,
        paymentMode: 'annual',
        issueDate: new Date('2023-02-10'),
        startDate: new Date('2023-02-20'),
        endDate: new Date('2024-02-19'),
        renewalDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        lastPaidDate: new Date('2023-02-10'),
        status: 'active',
        paymentStatus: 'pending',
        familySize: 1,
        coverageType: 'self',
        agentId: users[3].id,
        commissionRate: 15,
        commissionPaid: true,
      },
    }),
    prisma.policy.create({
      data: {
        policyNumber: 'MTR/IND/2023/102',
        customerId: individualCustomers[1].id,
        insuranceType: 'motor',
        policyType: 'individual',
        productName: 'Digit Car Insurance',
        insurerName: 'Go Digit General Insurance',
        sumInsured: 850000,
        premiumAmount: 18000,
        gst: 3240,
        totalPremium: 21240,
        paymentMode: 'annual',
        issueDate: new Date('2023-03-15'),
        startDate: new Date('2023-03-25'),
        endDate: new Date('2024-03-24'),
        renewalDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
        lastPaidDate: new Date('2023-03-15'),
        status: 'active',
        paymentStatus: 'pending',
        vehicleNumber: 'KA-01-EF-9012',
        vehicleMake: 'Hyundai',
        vehicleModel: 'Creta',
        vehicleYear: 2021,
        idv: 850000,
        ncb: 10,
        agentId: users[2].id,
        commissionRate: 12,
        commissionPaid: true,
      },
    }),
  ])

  // Create Premium Records
  console.log('💰 Creating premium records...')
  const allPolicies = [...healthPolicies, ...motorPolicies, ...lifePolicies, ...firePolicies, ...marinePolicies]
  
  for (const policy of allPolicies) {
    await prisma.premium.create({
      data: {
        policyId: policy.id,
        receiptNumber: `RCP/${policy.policyNumber}/001`,
        dueDate: policy.renewalDate,
        paidDate: policy.lastPaidDate,
        amount: policy.premiumAmount,
        gst: policy.gst,
        totalAmount: policy.totalPremium,
        paymentMethod: 'netbanking',
        paymentRef: `TXN${Math.random().toString(36).substring(7).toUpperCase()}`,
        status: 'paid',
      },
    })
  }

  // Create Some Claims
  console.log('📋 Creating claims...')
  await Promise.all([
    prisma.claim.create({
      data: {
        claimNumber: 'CLM/HLT/2024/001',
        policyId: healthPolicies[0].id,
        customerId: individualCustomers[0].id,
        claimType: 'health',
        incidentDate: new Date('2024-03-15'),
        reportedDate: new Date('2024-03-16'),
        claimAmount: 125000,
        approvedAmount: 120000,
        status: 'approved',
        description: 'Hospitalization for surgery',
        settlementDate: new Date('2024-04-01'),
        settlementMode: 'Bank Transfer',
      },
    }),
    prisma.claim.create({
      data: {
        claimNumber: 'CLM/MTR/2024/001',
        policyId: motorPolicies[0].id,
        customerId: individualCustomers[0].id,
        claimType: 'motor',
        incidentDate: new Date('2024-04-10'),
        reportedDate: new Date('2024-04-10'),
        claimAmount: 85000,
        status: 'under-review',
        description: 'Accident damage to front bumper and bonnet',
      },
    }),
  ])

  console.log('✅ Seed completed successfully!')
  console.log(`
  📊 Created:
  - ${users.length} Users/Agents
  - ${individualCustomers.length} Individual Customers
  - ${corporateCustomers.length} Corporate Customers
  - 5 Leads
  - ${allPolicies.length} Active Policies
  - ${allPolicies.length} Premium Records
  - 2 Claims
  `)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })




