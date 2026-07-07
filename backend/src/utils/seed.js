const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Scheme = require('../models/Scheme');
const Announcement = require('../models/Announcement');

const schemes = [
  { name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)', description: 'Direct income support to farmers across India to supplement their financial needs.', benefits: '₹6,000 per year in three equal installments of ₹2,000 each directly to bank account.', eligibility: 'Small and marginal farmers with cultivable land up to 2 hectares.', requiredDocuments: ['Aadhaar Card', 'Bank Account Details', 'Land Ownership Records', 'Mobile Number'], officialWebsite: 'https://pmkisan.gov.in', category: 'agriculture', targetGender: 'all', minAge: 18, applicationProcess: 'Register at pmkisan.gov.in or visit nearest CSC center.' },
  { name: 'Ayushman Bharat - PMJAY', description: 'World\'s largest health insurance scheme providing coverage to poor and vulnerable families.', benefits: '₹5 lakh health coverage per family per year for secondary and tertiary hospitalization.', eligibility: 'Families identified based on SECC database, BPL families.', requiredDocuments: ['Aadhaar Card', 'Ration Card', 'Income Certificate', 'SECC Data Verification'], officialWebsite: 'https://pmjay.gov.in', category: 'health', targetGender: 'all', applicationProcess: 'Check eligibility at pmjay.gov.in or visit empanelled hospital.' },
  { name: 'PM Awas Yojana (Urban)', description: 'Housing for All mission to provide affordable housing to urban poor.', benefits: 'Interest subsidy up to ₹2.67 lakh on home loans for EWS/LIG/MIG categories.', eligibility: 'EWS (income up to ₹3L), LIG (₹3-6L), MIG-I (₹6-12L), MIG-II (₹12-18L) without pucca house.', requiredDocuments: ['Aadhaar Card', 'Income Certificate', 'Bank Account', 'Property Documents'], officialWebsite: 'https://pmaymis.gov.in', category: 'housing', targetGender: 'all', applicationProcess: 'Apply at pmaymis.gov.in or nearest bank/CSC.' },
  { name: 'Beti Bachao Beti Padhao', description: 'Scheme to address declining child sex ratio and promote welfare of girl child.', benefits: 'Financial assistance, scholarships, awareness programs for girl child education.', eligibility: 'Girl children, especially in districts with low sex ratio.', requiredDocuments: ['Birth Certificate', 'Aadhaar Card', 'Bank Account'], officialWebsite: 'https://wcd.nic.in/bbbp-schemes', category: 'women_welfare', targetGender: 'female', maxAge: 18, applicationProcess: 'Contact nearest Anganwadi center or district office.' },
  { name: 'MGNREGA (Mahatma Gandhi NREGS)', description: 'Employment guarantee scheme providing 100 days of wage employment to rural households.', benefits: '100 days of guaranteed wage employment per year at minimum wage rates.', eligibility: 'Adult members of rural households willing to do unskilled manual work.', requiredDocuments: ['Aadhaar Card', 'Bank Account', 'Job Card Application'], officialWebsite: 'https://nrega.nic.in', category: 'employment', targetGender: 'all', minAge: 18, applicationProcess: 'Apply for Job Card at Gram Panchayat office.' },
  { name: 'National Scholarship Portal (NSP)', description: 'Centralized platform for various scholarships for students from minority, SC/ST/OBC communities.', benefits: 'Scholarships ranging from ₹1,000 to ₹20,000 per year for education.', eligibility: 'Students from SC/ST/OBC/Minority communities with family income below ₹2.5 lakh.', requiredDocuments: ['Aadhaar Card', 'Income Certificate', 'Caste Certificate', 'Marksheet', 'Bank Account'], officialWebsite: 'https://scholarships.gov.in', category: 'education', targetGender: 'all', applicationProcess: 'Register and apply at scholarships.gov.in.' },
  { name: 'PM Mudra Yojana', description: 'Micro finance scheme for small and micro enterprises to access institutional credit.', benefits: 'Loans up to ₹10 lakh: Shishu (up to ₹50K), Kishore (₹50K-5L), Tarun (₹5L-10L).', eligibility: 'Non-corporate, non-farm small/micro enterprises, individuals starting new business.', requiredDocuments: ['Aadhaar Card', 'PAN Card', 'Business Plan', 'Bank Statement', 'Address Proof'], officialWebsite: 'https://mudra.org.in', category: 'employment', targetGender: 'all', minAge: 18, applicationProcess: 'Apply at any bank, MFI, or NBFC. No collateral required.' },
  { name: 'Atal Pension Yojana', description: 'Pension scheme for workers in unorganized sector to provide social security.', benefits: 'Guaranteed pension of ₹1,000 to ₹5,000 per month after age 60.', eligibility: 'Indian citizens aged 18-40 years with bank account, not income tax payer.', requiredDocuments: ['Aadhaar Card', 'Bank Account', 'Mobile Number'], officialWebsite: 'https://npscra.nsdl.co.in', category: 'senior_citizen', targetGender: 'all', minAge: 18, maxAge: 40, applicationProcess: 'Apply at bank branch or through net banking.' },
  { name: 'Indira Gandhi National Disability Pension Scheme', description: 'Monthly pension for persons with severe disabilities living below poverty line.', benefits: '₹300 per month pension (Centre contribution), states may add more.', eligibility: 'Persons with 80%+ disability, aged 18-79 years, BPL household.', requiredDocuments: ['Disability Certificate (80%+)', 'BPL Card', 'Aadhaar Card', 'Bank Account'], officialWebsite: 'https://nsap.nic.in', category: 'disability', targetGender: 'all', minAge: 18, maxAge: 79, applicationProcess: 'Apply at Gram Panchayat or Block Development Office.' },
  { name: 'Sukanya Samriddhi Yojana', description: 'Small savings scheme for girl child to meet education and marriage expenses.', benefits: 'High interest rate (currently 8.2%), tax benefits under Section 80C, maturity at 21 years.', eligibility: 'Girl child below 10 years of age. One account per girl, max 2 girls per family.', requiredDocuments: ['Birth Certificate of Girl', 'Parent/Guardian Aadhaar', 'Address Proof'], officialWebsite: 'https://www.indiapost.gov.in', category: 'women_welfare', targetGender: 'female', maxAge: 10, applicationProcess: 'Open account at Post Office or authorized bank.' }
];

const announcements = [
  { title: 'PM-KISAN 16th Installment Released', content: 'The 16th installment of PM-KISAN scheme has been released. Eligible farmers will receive ₹2,000 directly in their bank accounts. Check your status at pmkisan.gov.in', type: 'scheme' },
  { title: 'Ayushman Bharat Card Drive', content: 'Special camp for Ayushman Bharat card distribution at all PHCs from 1st to 15th of this month. Bring your Aadhaar card and ration card.', type: 'general' },
  { title: 'Smart Bharat Platform Launch', content: 'Welcome to Smart Bharat – AI-Powered Civic Companion! You can now file complaints, access government schemes, and get AI assistance for all civic needs.', type: 'general' },
  { title: 'System Maintenance Notice', content: 'The platform will undergo scheduled maintenance on Sunday 2 AM - 4 AM. Services may be temporarily unavailable.', type: 'maintenance' }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@smartbharat.gov.in' });
    if (!adminExists) {
      await User.create({ name: 'Admin', email: 'admin@smartbharat.gov.in', password: 'Admin@123', role: 'admin', phone: '9999999999', state: 'Delhi', city: 'New Delhi' });
      console.log('Admin created: admin@smartbharat.gov.in / Admin@123');
    }

    // Create demo citizen
    const citizenExists = await User.findOne({ email: 'citizen@example.com' });
    if (!citizenExists) {
      await User.create({ name: 'Rahul Kumar', email: 'citizen@example.com', password: 'Citizen@123', role: 'citizen', phone: '9876543210', state: 'Maharashtra', city: 'Mumbai', age: 28, gender: 'male', occupation: 'farmer', income: 'below_1_lakh', category: 'OBC' });
      console.log('Demo citizen created: citizen@example.com / Citizen@123');
    }

    // Seed schemes
    const schemeCount = await Scheme.countDocuments();
    if (schemeCount === 0) {
      await Scheme.insertMany(schemes);
      console.log(`${schemes.length} schemes seeded`);
    }

    // Seed announcements
    const admin = await User.findOne({ role: 'admin' });
    const announcementCount = await Announcement.countDocuments();
    if (announcementCount === 0) {
      await Announcement.insertMany(announcements.map(a => ({ ...a, createdBy: admin._id })));
      console.log(`${announcements.length} announcements seeded`);
    }

    console.log('Seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
