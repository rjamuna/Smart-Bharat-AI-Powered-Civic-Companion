export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export const getStatusColor = (status) => {
  const colors = { pending: 'badge-pending', assigned: 'badge-assigned', in_progress: 'badge-in_progress', resolved: 'badge-resolved', rejected: 'badge-rejected' };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export const getPriorityColor = (priority) => {
  const colors = { low: 'bg-green-100 text-green-800', medium: 'bg-yellow-100 text-yellow-800', high: 'bg-orange-100 text-orange-800', urgent: 'bg-red-100 text-red-800' };
  return colors[priority] || 'bg-gray-100 text-gray-800';
};

export const getCategoryLabel = (category) => {
  const labels = { road: 'Road', street_light: 'Street Light', garbage: 'Garbage', water_supply: 'Water Supply', electricity: 'Electricity', drainage: 'Drainage', traffic: 'Traffic', pollution: 'Pollution', public_transport: 'Public Transport', health: 'Health', education: 'Education', other: 'Other' };
  return labels[category] || category;
};

export const getCategoryIcon = (category) => {
  const icons = { road: '🛣️', street_light: '💡', garbage: '🗑️', water_supply: '💧', electricity: '⚡', drainage: '🌊', traffic: '🚦', pollution: '🌫️', public_transport: '🚌', health: '🏥', education: '🎓', other: '📋' };
  return icons[category] || '📋';
};

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' }
];

export const INDIAN_STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh','Puducherry','Chandigarh'];

export const DOCUMENT_SERVICES = ['Passport', 'Driving License', 'Aadhaar', 'PAN', 'Birth Certificate', 'Income Certificate', 'Caste Certificate', 'Marriage Certificate', 'Property Registration'];
