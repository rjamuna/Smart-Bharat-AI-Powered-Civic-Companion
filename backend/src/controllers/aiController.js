const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGenAI = () => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

const SYSTEM_CONTEXT = `You are Smart Bharat AI Assistant, an intelligent civic companion for Indian citizens. 
You help citizens with:
- Government schemes (PM-KISAN, Ayushman Bharat, PM Awas Yojana, Beti Bachao, MGNREGA, etc.)
- Required documents for various services
- Application procedures for government services
- Citizen rights and RTI information
- Digital services (DigiLocker, UMANG, MyGov)
- Voting information and electoral processes
- Tax information (Income Tax, GST)
- Pension schemes (NPS, EPFO, Atal Pension Yojana)
- Scholarships (NSP, state scholarships)
- Health schemes (Ayushman Bharat, PMJAY)
- Education schemes (Mid-Day Meal, RTE, Samagra Shiksha)
- Agriculture schemes (PM-KISAN, Kisan Credit Card, Fasal Bima)
- Employment schemes (MGNREGA, PM Mudra, Startup India)
- Women welfare (Beti Bachao Beti Padhao, Mahila Shakti Kendra)
- Senior citizen benefits (IGNOAPS, Senior Citizen Savings Scheme)
- Disability benefits (ADIP, Divyangjan schemes)
Always respond in a helpful, clear, and concise manner. If asked in Hindi or regional languages, respond in that language.
Provide accurate information about Indian government services only.`;

exports.chat = async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

    const genAI = getGenAI();
    if (!genAI) {
      return res.json({
        success: true,
        response: `I'm Smart Bharat AI Assistant. To enable AI responses, please configure your Gemini API key. 

For now, here are some quick answers:
- **PM-KISAN**: ₹6000/year for farmers, apply at pmkisan.gov.in
- **Ayushman Bharat**: ₹5 lakh health coverage, check eligibility at pmjay.gov.in  
- **DigiLocker**: Store documents digitally at digilocker.gov.in
- **RTI**: File Right to Information at rtionline.gov.in

Please ask me anything about government schemes, documents, or services!`
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: SYSTEM_CONTEXT }] },
        { role: 'model', parts: [{ text: 'I understand. I am Smart Bharat AI Assistant, ready to help Indian citizens with government services, schemes, and civic information.' }] },
        ...history.map(h => ({ role: h.role, parts: [{ text: h.content }] }))
      ]
    });

    const result = await chat.sendMessage(message);
    const response = result.response.text();
    res.json({ success: true, response });
  } catch (err) {
    console.error('AI Chat error:', err);
    res.status(500).json({ success: false, message: 'AI service temporarily unavailable. Please try again.' });
  }
};

exports.recommendSchemes = async (req, res) => {
  try {
    const { age, occupation, gender, income, state, category, education, disability } = req.body;

    const genAI = getGenAI();
    if (!genAI) {
      return res.json({
        success: true,
        recommendations: getMockRecommendations({ age, occupation, gender, income, state, category, education, disability })
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Based on the following citizen profile, recommend the top 5 most relevant Indian government schemes:
Profile:
- Age: ${age}
- Occupation: ${occupation}
- Gender: ${gender}
- Annual Income: ${income}
- State: ${state}
- Category: ${category} (SC/ST/OBC/General)
- Education: ${education}
- Disability: ${disability ? 'Yes' : 'No'}

For each scheme provide a JSON array with objects containing:
{
  "name": "Scheme Name",
  "description": "Brief description",
  "benefits": "Key benefits",
  "eligibility": "Eligibility criteria",
  "requiredDocuments": ["doc1", "doc2"],
  "officialWebsite": "https://...",
  "applicationProcess": "How to apply"
}

Return ONLY the JSON array, no other text.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const recommendations = jsonMatch ? JSON.parse(jsonMatch[0]) : getMockRecommendations({ age, occupation, gender });

    res.json({ success: true, recommendations });
  } catch (err) {
    console.error('Scheme recommendation error:', err);
    res.json({ success: true, recommendations: getMockRecommendations(req.body) });
  }
};

exports.getDocumentInfo = async (req, res) => {
  try {
    const { service } = req.body;
    if (!service) return res.status(400).json({ success: false, message: 'Service is required' });

    const genAI = getGenAI();
    if (!genAI) {
      return res.json({ success: true, info: getStaticDocumentInfo(service) });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Provide detailed information for applying for ${service} in India as a JSON object:
{
  "service": "${service}",
  "requiredDocuments": ["list of required documents"],
  "eligibility": "Who can apply",
  "applicationProcess": "Step by step process",
  "fees": "Application fees",
  "processingTime": "Estimated time",
  "officialWebsite": "Official URL",
  "onlinePortal": "Online application portal if available",
  "helpline": "Helpline number"
}
Return ONLY the JSON object.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const info = jsonMatch ? JSON.parse(jsonMatch[0]) : getStaticDocumentInfo(service);

    res.json({ success: true, info });
  } catch (err) {
    console.error('Document info error:', err);
    res.json({ success: true, info: getStaticDocumentInfo(req.body.service) });
  }
};

exports.summarizeComplaint = async (req, res) => {
  try {
    const { description, category } = req.body;
    const genAI = getGenAI();
    if (!genAI) return res.json({ success: true, summary: description.substring(0, 100) + '...', priority: 'medium', sentiment: 'neutral' });

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Analyze this civic complaint and return JSON:
Category: ${category}
Description: ${description}

Return: {"summary": "one line summary", "priority": "low/medium/high/urgent", "sentiment": "positive/neutral/negative/frustrated", "sentimentScore": 0-1}
Return ONLY JSON.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : { summary: description.substring(0, 100), priority: 'medium', sentiment: 'neutral', sentimentScore: 0.5 };

    res.json({ success: true, ...analysis });
  } catch (err) {
    res.json({ success: true, summary: req.body.description?.substring(0, 100), priority: 'medium', sentiment: 'neutral', sentimentScore: 0.5 });
  }
};

function getMockRecommendations({ age, gender, occupation, disability }) {
  const schemes = [
    { name: 'PM-KISAN', description: 'Income support for farmers', benefits: '₹6000 per year in 3 installments', eligibility: 'Small and marginal farmers', requiredDocuments: ['Aadhaar', 'Bank Account', 'Land Records'], officialWebsite: 'https://pmkisan.gov.in', applicationProcess: 'Apply at nearest CSC or pmkisan.gov.in' },
    { name: 'Ayushman Bharat - PMJAY', description: 'Health insurance scheme', benefits: '₹5 lakh health coverage per family per year', eligibility: 'Economically weaker sections', requiredDocuments: ['Aadhaar', 'Ration Card', 'Income Certificate'], officialWebsite: 'https://pmjay.gov.in', applicationProcess: 'Check eligibility at pmjay.gov.in or visit empanelled hospital' },
    { name: 'PM Awas Yojana', description: 'Housing for all scheme', benefits: 'Subsidy on home loan up to ₹2.67 lakh', eligibility: 'EWS/LIG/MIG categories without pucca house', requiredDocuments: ['Aadhaar', 'Income Certificate', 'Bank Account'], officialWebsite: 'https://pmaymis.gov.in', applicationProcess: 'Apply at pmaymis.gov.in or nearest bank' },
    { name: 'PM Mudra Yojana', description: 'Micro finance for small businesses', benefits: 'Loans up to ₹10 lakh without collateral', eligibility: 'Non-corporate small business owners', requiredDocuments: ['Aadhaar', 'PAN', 'Business Plan', 'Bank Statement'], officialWebsite: 'https://mudra.org.in', applicationProcess: 'Apply at any bank or NBFC' },
    { name: 'National Scholarship Portal', description: 'Scholarships for students', benefits: 'Various scholarships for education', eligibility: 'Students from EWS/SC/ST/OBC', requiredDocuments: ['Aadhaar', 'Income Certificate', 'Marksheet', 'Bank Account'], officialWebsite: 'https://scholarships.gov.in', applicationProcess: 'Register at scholarships.gov.in' }
  ];
  if (disability) schemes.push({ name: 'ADIP Scheme', description: 'Assistance for disabled persons', benefits: 'Assistive devices and aids', eligibility: 'Persons with disability', requiredDocuments: ['Disability Certificate', 'Aadhaar', 'Income Certificate'], officialWebsite: 'https://disabilityaffairs.gov.in', applicationProcess: 'Apply through district disability rehabilitation center' });
  return schemes.slice(0, 5);
}

function getStaticDocumentInfo(service) {
  const info = {
    'Passport': { service: 'Passport', requiredDocuments: ['Aadhaar Card', 'Birth Certificate', 'Address Proof', 'Photo'], eligibility: 'Indian Citizens', applicationProcess: 'Apply online at passportindia.gov.in, book appointment, visit PSK', fees: '₹1500 (Normal), ₹3500 (Tatkal)', processingTime: '30-45 days (Normal), 7-14 days (Tatkal)', officialWebsite: 'https://passportindia.gov.in', helpline: '1800-258-1800' },
    'Driving License': { service: 'Driving License', requiredDocuments: ['Aadhaar', 'Age Proof', 'Address Proof', 'Medical Certificate', 'Learner License'], eligibility: 'Age 18+ for motor vehicles, 16+ for gearless', applicationProcess: 'Apply at Sarathi portal, pass driving test at RTO', fees: '₹200-500', processingTime: '30 days after test', officialWebsite: 'https://sarathi.parivahan.gov.in', helpline: '1800-180-1551' },
    'Aadhaar': { service: 'Aadhaar Card', requiredDocuments: ['Proof of Identity', 'Proof of Address', 'Date of Birth Proof'], eligibility: 'All Indian residents', applicationProcess: 'Visit nearest Aadhaar enrollment center', fees: 'Free for new enrollment', processingTime: '90 days', officialWebsite: 'https://uidai.gov.in', helpline: '1947' },
    'PAN': { service: 'PAN Card', requiredDocuments: ['Identity Proof', 'Address Proof', 'Date of Birth Proof', 'Photo'], eligibility: 'Indian citizens and entities', applicationProcess: 'Apply online at NSDL or UTIITSL portal', fees: '₹107 (Indian address), ₹1017 (Foreign address)', processingTime: '15-20 working days', officialWebsite: 'https://www.onlineservices.nsdl.com', helpline: '020-27218080' }
  };
  return info[service] || { service, requiredDocuments: ['Aadhaar', 'Address Proof', 'Photo'], eligibility: 'Indian Citizens', applicationProcess: 'Visit nearest government office', fees: 'Varies', processingTime: 'Varies', officialWebsite: 'https://india.gov.in', helpline: '1800-11-0001' };
}
