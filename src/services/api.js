import { formatDate } from '../utils/formatDate';

// ---------------- Mock data (used when VITE_USE_MOCK !== 'false') ----------------
const BASE = new Date(2026, 9, 29, 10, 32);
const dt = (i, withTime = true) => formatDate(new Date(BASE.getTime() - i * 14 * 3600 * 1000), withTime);
const day = (i) => dt(i * 2, false);

const P = [
  ['Rohit Sharma', 'Indore, MP'], ['Priya Verma', 'Bhopal, MP'], ['Amit Singh', 'Ujjain, MP'],
  ['Neha Patel', 'Indore, MP'], ['Vikram Rao', 'Dewas, MP'], ['Simran Kaur', 'Indore, MP'],
  ['Karan Mehta', 'Mhow, MP'], ['Pooja Desai', 'Indore, MP'],
];
const BIZ = ['QuickFix Services', 'CleanHome', 'FixIt Pro', 'PowerCare', 'HomeTech', 'BuildRight', 'CoolCare', 'Spark Electricals'];
export const CATS = [
  ['Home Cleaning', 'home', 18], ['AC Repair & Service', 'ac', 12], ['Plumbing', 'plumb', 14], ['Electrical', 'elec', 16],
  ['Appliance Repair', 'appl', 11], ['Carpentry', 'carp', 9], ['Painting', 'paint', 10], ['Car Wash', 'car', 8],
];
const SERV = ['AC Repair', 'Home Cleaning', 'Plumbing', 'Electrical Repair', 'Appliance Repair', 'Carpentry', 'Home Cleaning', 'AC Service'];
const AMT = [499, 799, 599, 699, 1199, 899, 699, 899];
const BST = ['In Progress', 'Completed', 'Scheduled', 'Completed', 'Cancelled', 'Completed', 'In Progress', 'Scheduled'];
const N = 48;
const email = (n) => n.toLowerCase().replace(' ', '.') + '@gmail.com';

export const bookings = Array.from({ length: N }, (_, i) => ({
  id: 'BKG-' + (7843 - i), customer: P[i % 8][0], service: SERV[i % 8],
  provider: '', // Initially unassigned; assigned later by super admin
  assigneeType: '', // 'provider' | 'company' | ''
  date: dt(i), amount: AMT[i % 8], status: i % 11 === 10 ? 'Refunded' : BST[i % 8],
}));

export function assignBookingProvider(bookingId, assigneeName, assigneeType = '') {
  const b = bookings.find((x) => x.id === bookingId);
  if (b) {
    b.provider = assigneeName;
    b.assigneeType = assigneeName ? (assigneeType || 'provider') : '';
  }
  return b;
}

export const COMPANIES_DATA = [
  { id: 'CMP-2001', name: 'CoolCare HVAC Solutions', service: 'AC Repair', services: ['AC Repair', 'AC Service', 'Electrical Repair'], contactPerson: 'Rakesh Malhotra', phone: '+91 98260 55001', rating: 4.9, reviews: 312, location: 'Indore, MP', teamSize: 18, status: 'Active' },
  { id: 'CMP-2002', name: 'QuickFix Home Services Pvt. Ltd.', service: 'Plumbing', services: ['Plumbing', 'Electrical Repair', 'AC Repair'], contactPerson: 'Anil Sharma', phone: '+91 98260 55002', rating: 4.8, reviews: 428, location: 'Indore, MP', teamSize: 25, status: 'Active' },
  { id: 'CMP-2003', name: 'CleanHome Facility Care', service: 'Home Cleaning', services: ['Home Cleaning', 'Painting'], contactPerson: 'Meera Joshi', phone: '+91 98260 55003', rating: 4.9, reviews: 510, location: 'Bhopal, MP', teamSize: 32, status: 'Active' },
  { id: 'CMP-2004', name: 'Spark Electricals & PowerCare', service: 'Electrical Repair', services: ['Electrical Repair', 'Appliance Repair'], contactPerson: 'Nitin Verma', phone: '+91 98260 55004', rating: 4.7, reviews: 245, location: 'Indore, MP', teamSize: 14, status: 'Active' },
  { id: 'CMP-2005', name: 'FixIt Pro Appliances', service: 'Appliance Repair', services: ['Appliance Repair', 'AC Repair', 'AC Service'], contactPerson: 'Sandeep Patel', phone: '+91 98260 55005', rating: 4.8, reviews: 289, location: 'Ujjain, MP', teamSize: 16, status: 'Active' },
  { id: 'CMP-2006', name: 'BuildRight Interiors & Woodwork', service: 'Carpentry', services: ['Carpentry', 'Painting'], contactPerson: 'Harsh Tiwari', phone: '+91 98260 55006', rating: 4.7, reviews: 198, location: 'Dewas, MP', teamSize: 12, status: 'Active' },
  { id: 'CMP-2007', name: 'Apex Facility Solutions & MEP', service: 'Plumbing', services: ['Plumbing', 'AC Repair', 'Electrical Repair', 'Home Cleaning'], contactPerson: 'Vikash Gupta', phone: '+91 98260 55007', rating: 4.9, reviews: 620, location: 'Indore, MP', teamSize: 40, status: 'Active' },
  { id: 'CMP-2008', name: 'ShineOn Auto & Car Care', service: 'Car Wash', services: ['Car Wash', 'Home Cleaning'], contactPerson: 'Rohit Yadav', phone: '+91 98260 55008', rating: 4.8, reviews: 176, location: 'Bhopal, MP', teamSize: 10, status: 'Active' },
  { id: 'CMP-2009', name: 'ColorCraft Painters & Decor', service: 'Painting', services: ['Painting', 'Carpentry'], contactPerson: 'Pawan Jain', phone: '+91 98260 55009', rating: 4.6, reviews: 142, location: 'Indore, MP', teamSize: 15, status: 'Active' },
];

export const companies = COMPANIES_DATA.map((c, i) => ({
  ...c,
  joined: day(i * 3 + 1),
  email: c.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) + '@company.com',
}));

export const customers = Array.from({ length: 32 }, (_, i) => {
  const [name, location] = P[i % 8];
  return {
    id: 'CU-' + (3154 - i), name: i < 8 ? name : `${name.split(' ')[0]} ${['Jain', 'Gupta', 'Joshi', 'Nair'][i % 4]}`,
    phone: `+91 9${8000 + i * 137} ${45000 + i * 311}`.slice(0, 15), email: email(name), location,
    joined: day(i), status: i % 8 === 4 ? 'Blocked' : 'Active', bookings: 12 - (i % 9), spent: 7480 - i * 120, rating: 4.8,
  };
});

export const TECHNICIANS_DATA = [
  // Plumbing (Plumbers)
  { id: 'SP-1001', name: 'Ramesh Kumar', profession: 'Senior Plumber', service: 'Plumbing', phone: '+91 98260 12345', rating: 4.9, reviews: 142, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1002', name: 'Imran Khan', profession: 'Plumber & Pipefitter', service: 'Plumbing', phone: '+91 98261 23456', rating: 4.8, reviews: 118, location: 'Bhopal, MP', status: 'Active' },
  { id: 'SP-1003', name: 'Manoj Tiwari', profession: 'Plumbing Specialist', service: 'Plumbing', phone: '+91 98262 34567', rating: 4.7, reviews: 95, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1004', name: 'Arun Mishra', profession: 'Drain & Sanitary Plumber', service: 'Plumbing', phone: '+91 98263 45678', rating: 4.8, reviews: 84, location: 'Ujjain, MP', status: 'Active' },

  // AC Repair & Service (AC Technicians)
  { id: 'SP-1005', name: 'Mohit Verma', profession: 'AC Technician', service: 'AC Repair', phone: '+91 98264 56789', rating: 4.9, reviews: 164, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1006', name: 'Rajesh Gupta', profession: 'HVAC & AC Specialist', service: 'AC Repair', phone: '+91 98265 67890', rating: 4.8, reviews: 132, location: 'Bhopal, MP', status: 'Active' },
  { id: 'SP-1007', name: 'Vinod Rathore', profession: 'AC Installation Tech', service: 'AC Repair', phone: '+91 98266 78901', rating: 4.7, reviews: 98, location: 'Dewas, MP', status: 'Active' },
  { id: 'SP-1008', name: 'Sameer Ali', profession: 'AC Service & Gas Filling Tech', service: 'AC Repair', phone: '+91 98267 89012', rating: 4.6, reviews: 76, location: 'Indore, MP', status: 'Pending' },

  // Electrical Repair (Electricians)
  { id: 'SP-1009', name: 'Suresh Patel', profession: 'Certified Electrician', service: 'Electrical Repair', phone: '+91 98268 90123', rating: 4.9, reviews: 155, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1010', name: 'Amit Chauhan', profession: 'Senior Electrician', service: 'Electrical Repair', phone: '+91 98269 01234', rating: 4.8, reviews: 120, location: 'Ujjain, MP', status: 'Active' },
  { id: 'SP-1011', name: 'Dinesh Sen', profession: 'House Wiring Electrician', service: 'Electrical Repair', phone: '+91 98270 12345', rating: 4.7, reviews: 92, location: 'Bhopal, MP', status: 'Active' },
  { id: 'SP-1012', name: 'Kailash Joshi', profession: 'Electrical Appliance Tech', service: 'Electrical Repair', phone: '+91 98271 23456', rating: 4.8, reviews: 105, location: 'Indore, MP', status: 'Active' },

  // Carpentry (Carpenters)
  { id: 'SP-1013', name: 'Deepak Yadav', profession: 'Furniture & Woodwork Carpenter', service: 'Carpentry', phone: '+91 98272 34567', rating: 4.8, reviews: 110, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1014', name: 'Santosh Maurya', profession: 'Modular Kitchen Carpenter', service: 'Carpentry', phone: '+91 98273 45678', rating: 4.7, reviews: 88, location: 'Mhow, MP', status: 'Active' },
  { id: 'SP-1015', name: 'Babulal Sharma', profession: 'Master Carpenter', service: 'Carpentry', phone: '+91 98274 56789', rating: 4.9, reviews: 145, location: 'Dewas, MP', status: 'Active' },
  { id: 'SP-1016', name: 'Mukesh Panchal', profession: 'Door & Lock Repair Carpenter', service: 'Carpentry', phone: '+91 98275 67890', rating: 4.6, reviews: 72, location: 'Indore, MP', status: 'Pending' },

  // Appliance Repair (Appliance Technicians)
  { id: 'SP-1017', name: 'Vikram Singh', profession: 'Appliance Repair Tech', service: 'Appliance Repair', phone: '+91 98276 78901', rating: 4.8, reviews: 125, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1018', name: 'Kamal Soni', profession: 'Washing Machine & Fridge Tech', service: 'Appliance Repair', phone: '+91 98277 89012', rating: 4.7, reviews: 94, location: 'Bhopal, MP', status: 'Active' },
  { id: 'SP-1019', name: 'Naveen Saxena', profession: 'Microwave & RO Purifier Tech', service: 'Appliance Repair', phone: '+91 98278 90123', rating: 4.6, reviews: 82, location: 'Indore, MP', status: 'Rejected' },
  { id: 'SP-1020', name: 'Pankaj Dubey', profession: 'Geyser & Home Appliance Tech', service: 'Appliance Repair', phone: '+91 98279 01234', rating: 4.8, reviews: 115, location: 'Ujjain, MP', status: 'Pending' },

  // Home Cleaning (Cleaning Specialists)
  { id: 'SP-1021', name: 'Sunita Sharma', profession: 'Home Deep Cleaning Specialist', service: 'Home Cleaning', phone: '+91 98280 12345', rating: 4.9, reviews: 175, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1022', name: 'Pooja Nair', profession: 'Kitchen & Bathroom Cleaning Pro', service: 'Home Cleaning', phone: '+91 98281 23456', rating: 4.8, reviews: 130, location: 'Bhopal, MP', status: 'Active' },
  { id: 'SP-1023', name: 'Anita Parmar', profession: 'Sofa & Carpet Cleaning Specialist', service: 'Home Cleaning', phone: '+91 98282 34567', rating: 4.7, reviews: 90, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1024', name: 'Rekha Verma', profession: 'Full House Sanitization Pro', service: 'Home Cleaning', phone: '+91 98283 45678', rating: 4.8, reviews: 112, location: 'Dewas, MP', status: 'Suspended' },

  // Painting (Painters)
  { id: 'SP-1025', name: 'Sunil Joshi', profession: 'House & Interior Painter', service: 'Painting', phone: '+91 98284 56789', rating: 4.8, reviews: 105, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1026', name: 'Gaurav Pandey', profession: 'Waterproofing & Wall Painter', service: 'Painting', phone: '+91 98285 67890', rating: 4.7, reviews: 86, location: 'Bhopal, MP', status: 'Active' },
  { id: 'SP-1027', name: 'Lalit Prajapat', profession: 'Texture & Stencil Wall Expert', service: 'Painting', phone: '+91 98286 78901', rating: 4.9, reviews: 138, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1028', name: 'Harish Chandra', profession: 'Distemper & Enamel Painter', service: 'Painting', phone: '+91 98287 89012', rating: 4.6, reviews: 68, location: 'Ujjain, MP', status: 'Pending' },

  // Car Wash (Car Washers)
  { id: 'SP-1029', name: 'Vijay Dubey', profession: 'Car Detailing & Foam Wash Tech', service: 'Car Wash', phone: '+91 98288 90123', rating: 4.8, reviews: 98, location: 'Indore, MP', status: 'Active' },
  { id: 'SP-1030', name: 'Rahul Meena', profession: 'Doorstep Car Wash Specialist', service: 'Car Wash', phone: '+91 98289 01234', rating: 4.7, reviews: 84, location: 'Bhopal, MP', status: 'Active' },
  { id: 'SP-1031', name: 'Sanjay Solanki', profession: 'Interior Vacuum & Polisher', service: 'Car Wash', phone: '+91 98290 12345', rating: 4.8, reviews: 110, location: 'Indore, MP', status: 'Pending' },
  { id: 'SP-1032', name: 'Pravin Gehlot', profession: 'Ceramic Coating & Car Washer', service: 'Car Wash', phone: '+91 98291 23456', rating: 4.6, reviews: 65, location: 'Dewas, MP', status: 'Active' },
];

export const getProviderDocuments = (tech) => {
  const isPending = tech.status === 'Pending';
  const isRejected = tech.status === 'Rejected';
  const defaultStatus = isRejected ? 'Rejected' : isPending ? 'Pending' : 'Verified';
  return [
    {
      id: 'DOC-1',
      type: 'National ID / QID (Front & Back)',
      category: 'Identity',
      name: `${tech.name.replace(/\s+/g, '_')}_National_ID.pdf`,
      size: '2.4 MB',
      uploadDate: 'Nov 18, 2026',
      status: defaultStatus,
      issuer: 'Ministry of Interior',
      validUntil: 'Dec 2028',
      fileType: 'pdf',
      notes: isRejected ? 'ID scan was expired and unclear.' : 'Front and back side scanned clearly.',
    },
    {
      id: 'DOC-2',
      type: 'Trade License & Technical Certificate',
      category: 'Certification',
      name: `${tech.profession.replace(/[^a-zA-Z0-9]/g, '_')}_Master_Certificate.png`,
      size: '3.1 MB',
      uploadDate: 'Nov 18, 2026',
      status: isRejected ? 'Rejected' : isPending ? 'Pending' : 'Verified',
      issuer: 'Technical Training & Vocational Board',
      validUntil: 'No Expiry',
      fileType: 'image',
      notes: 'Certified level-4 trade qualification.',
    },
    {
      id: 'DOC-3',
      type: 'Experience Letter & Relieving Proof',
      category: 'Experience',
      name: `${tech.name.replace(/\s+/g, '_')}_Relieving_Experience_Letter.pdf`,
      size: '1.8 MB',
      uploadDate: 'Nov 19, 2026',
      status: defaultStatus,
      issuer: 'QuickFix MEP Contracting LLC',
      validUntil: 'Permanent',
      fileType: 'pdf',
      notes: 'Shows 5+ years of relevant field experience with job roles verified.',
    },
    {
      id: 'DOC-4',
      type: 'Medical Fitness Certificate',
      category: 'Health',
      name: `${tech.name.replace(/\s+/g, '_')}_Medical_Fitness_Report.pdf`,
      size: '1.5 MB',
      uploadDate: 'Nov 19, 2026',
      status: isRejected ? 'Rejected' : 'Verified',
      issuer: 'City Care Diagnostic & Occupational Health Clinic',
      validUntil: 'Nov 2027',
      fileType: 'pdf',
      notes: 'Fit to perform technical manual field operations.',
    },
    {
      id: 'DOC-5',
      type: 'Police Clearance Certificate (PCC)',
      category: 'Background',
      name: `${tech.name.replace(/\s+/g, '_')}_PCC_Verification.pdf`,
      size: '1.2 MB',
      uploadDate: 'Nov 20, 2026',
      status: defaultStatus,
      issuer: 'State Police Department / Criminal Investigation Branch',
      validUntil: 'Nov 2027',
      fileType: 'pdf',
      notes: isRejected ? 'Background check inconclusive.' : 'No criminal records found, background cleared.',
    },
    {
      id: 'DOC-6',
      type: 'Proof of Residential Address',
      category: 'Address',
      name: `${tech.name.replace(/\s+/g, '_')}_Utility_Bill_Address.jpg`,
      size: '940 KB',
      uploadDate: 'Nov 18, 2026',
      status: isRejected ? 'Pending' : 'Verified',
      issuer: 'State Electricity Board',
      validUntil: 'Current Year',
      fileType: 'image',
      notes: 'Electricity bill matching current residential location.',
    },
  ];
};

export const providers = TECHNICIANS_DATA.map((t, i) => {
  const documents = getProviderDocuments(t);
  const pendingDocsCount = documents.filter((d) => d.status === 'Pending').length;
  const isPending = t.status === 'Pending';
  const isRejected = t.status === 'Rejected';

  return {
    ...t,
    joined: day(i * 2 + 1),
    business: t.profession, // Trade/Profession instead of generic company
    email: email(t.name),
    bio: `Certified ${t.profession.toLowerCase()} with 8+ years of residential and commercial maintenance experience. Punctual, verified, and specialized in high-quality workmanship.`,
    documents,
    docVerificationStatus: pendingDocsCount === 0 ? 'Verified' : 'Pending',
    pendingDocsCount,
    experience: [
      {
        role: t.profession,
        company: 'Apex Facility Solutions & MEP',
        from: '2021',
        to: '2024',
        description: 'Lead maintenance technician responsible for on-site troubleshooting, urgent repairs, system diagnostics, and customer satisfaction.',
        docUploaded: true,
        docName: `${t.name.replace(/\s+/g, '_')}_Relieving_Letter.pdf`,
      },
      {
        role: `Junior ${t.service} Technician`,
        company: 'Prime Homecare Services',
        from: '2018',
        to: '2021',
        description: 'Assisted in installation, scheduled servicing, parts replacement, and routine inspection for residential clients.',
        docUploaded: true,
        docName: `${t.name.replace(/\s+/g, '_')}_Experience_Cert.pdf`,
      },
    ],
    certificates: [
      {
        title: `Professional ${t.service} Certification`,
        issuer: 'Technical Training & Vocational Council',
        year: '2022',
        verified: !isPending && !isRejected,
        file: `${t.service.replace(/[^a-zA-Z0-9]/g, '_')}_Master_Certificate.png`,
      },
      {
        title: 'Safety & Hazard Compliance Standards',
        issuer: 'OSHA / National Safety Institute',
        year: '2023',
        verified: !isPending && !isRejected,
        file: 'Safety_Standards_Compliance.pdf',
      },
    ],
  };
});

export function verifyProviderDocument(providerId, docId, status, notes = '') {
  const p = providers.find((x) => x.id === providerId);
  if (!p) return null;
  const doc = p.documents?.find((d) => d.id === docId);
  if (doc) {
    doc.status = status;
    // keep the rejection reason only while the document is rejected
    if (status === 'Rejected') doc.notes = notes;
    doc.reviewedAt = status === 'Pending' ? null : new Date().toISOString();
    p.pendingDocsCount = p.documents.filter((d) => d.status === 'Pending').length;
    p.rejectedDocsCount = p.documents.filter((d) => d.status === 'Rejected').length;
    p.docVerificationStatus = p.rejectedDocsCount
      ? 'Rejected'
      : p.pendingDocsCount === 0
      ? 'Verified'
      : 'Pending';
  }
  return p;
}

export function verifyProviderCertificate(providerId, certIndex, verified) {
  const p = providers.find((x) => x.id === providerId);
  if (!p || !p.certificates?.[certIndex]) return null;
  p.certificates[certIndex].verified = verified;
  return p;
}

export function addProviderExperience(providerId, exp) {
  const p = providers.find((x) => x.id === providerId);
  if (!p) return null;
  p.experience = [exp, ...(p.experience || [])];
  return p;
}

export function addProviderCertificate(providerId, cert) {
  const p = providers.find((x) => x.id === providerId);
  if (!p) return null;
  p.certificates = [cert, ...(p.certificates || [])];
  return p;
}

export function approveAllProviderDocuments(providerId) {
  const p = providers.find((x) => x.id === providerId);
  if (!p) return null;
  p.documents?.forEach((d) => {
    d.status = 'Verified';
  });
  p.certificates?.forEach((c) => {
    c.verified = true;
  });
  p.pendingDocsCount = 0;
  p.rejectedDocsCount = 0;
  p.docVerificationStatus = 'Verified';
  p.status = 'Active';
  return p;
}

export const categories = CATS.map(([name, icon, services], i) => ({
  id: 'CAT-' + String(i + 1).padStart(3, '0'), name, icon, services,
  description: `Professional ${name.toLowerCase()} services for homes and offices.`,
  status: i === 6 ? 'Inactive' : 'Active', created: dt(i * 14, false),
}));

export const payments = Array.from({ length: N }, (_, i) => {
  const payout = i % 5 === 4;
  const tech = providers[i % providers.length];
  return {
    id: 'TXN-' + (78421 - i), booking: payout ? 'PYO-' + (2214 - i) : 'BKG-' + (7843 - i),
    party: payout ? tech.name : P[i % 8][0], provider: payout ? '—' : tech.name,
    amount: AMT[i % 8], type: payout ? 'Payout' : 'Payment',
    method: payout ? 'Bank' : ['UPI', 'Card', 'UPI', 'Wallet'][i % 4],
    status: payout ? 'Completed' : 'Successful', date: dt(i),
  };
});

const TXT = ['Excellent service! The technician was punctual and professional.', 'Very professional and thorough cleaning.',
  'Good work, but a bit late.', 'Quick and safe service.', 'Service was good, pricing could be better.',
  'Average experience overall.', 'Very happy with the service!', 'Good service and timely.'];
const RT = [5, 5, 4, 5, 4, 3, 5, 4];
export const reviews = Array.from({ length: 24 }, (_, i) => ({
  id: 'RV-' + (2846 - i), customer: P[i % 8][0], booking: 'BKG-' + (7843 - i), provider: BIZ[i % 8], service: SERV[i % 8],
  rating: RT[i % 8], text: TXT[i % 8], date: day(i), status: i % 8 === 5 ? 'Hidden' : 'Published',
  sentiment: RT[i % 8] >= 4 ? 'Positive' : RT[i % 8] === 3 ? 'Neutral' : 'Negative',
}));

export const tickets = ['Payment not reflected', 'Provider did not arrive', 'Unable to reschedule booking', 'Refund request', 'App crashes on checkout',
  'Wrong service charged', 'Update phone number', 'Provider rude behaviour'].flatMap((subject, i) => [0, 1, 2].map((k) => ({
  id: 'TKT-' + (1200 - i * 3 - k), subject, user: P[(i + k) % 8][0], priority: ['High', 'Medium', 'Low'][(i + k) % 3],
  status: ['Open', 'In Progress', 'Resolved'][(i + k * 2) % 3], date: day(i * 3 + k),
})));

export const trend = Array.from({ length: 30 }, (_, i) => {
  const b = Math.round(70 + i * 3.8 + 30 * Math.sin(i / 2.1));
  return { d: 'Oct ' + (i + 1), bookings: b, revenue: b * 1000 };
});
export const statusSplit = [
  { name: 'Completed', value: 620, color: '#22a559' }, { name: 'In Progress', value: 236, color: '#3b82f6' },
  { name: 'Scheduled', value: 198, color: '#fbbf24' }, { name: 'Cancelled', value: 124, color: '#9c0409' },
  { name: 'Refunded', value: 70, color: '#cbd5e1' },
];
export const topCats = [['Home Cleaning', 28], ['AC Repair & Service', 22], ['Plumbing', 15], ['Electrical', 12], ['Appliance Repair', 8]];

export const mock = { bookings, customers, providers, companies, categories, payments, reviews, tickets, trend, statusSplit, topCats };

// ---------------- API client ----------------
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://node.aitechnotech.in/handyman/api/v1').replace(/\/+$/, '');
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const TOKEN_KEY = 'gts_admin_token';
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export function getAuthToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export async function request(path, { method = 'GET', body, headers } = {}) {
  const token = getAuthToken();
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(BASE_URL + path, {
    method,
    headers: {
      accept: '*/*',
      ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => null);
  const apiFailed = data && (data.success === false || (typeof data.statusCode === 'number' && data.statusCode >= 400));

  if (!res.ok || apiFailed) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    const err = new Error(Array.isArray(message) ? message.join(', ') : message);
    err.status = data?.statusCode || res.status;
    err.data = data;
    throw err;
  }

  return data;
}

const normalizeStatus = (s) => {
  if (!s) return 'Active';
  const upper = String(s).toUpperCase();
  if (upper === 'ACTIVE') return 'Active';
  if (upper === 'INACTIVE') return 'Inactive';
  return s;
};

const toApiStatus = (s) => (String(s).toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE');

export function normalizeCategory(c) {
  const skills = Array.isArray(c.skills) ? c.skills : [];
  return {
    ...c,
    id: c._id || c.id,
    icon: c.icon || c.image || '',
    services: typeof c.services === 'number' ? c.services : skills.length,
    skills,
    status: normalizeStatus(c.status),
    created: c.created || (c.createdAt ? formatDate(c.createdAt, false) : ''),
  };
}

export function normalizeSubcategory(s) {
  const cat = s.categoryId && typeof s.categoryId === 'object' ? s.categoryId : null;
  return {
    ...s,
    id: s._id || s.id,
    image: s.image || '',
    categoryId: cat ? cat._id : (s.categoryId || ''),
    categoryName: cat ? cat.name : (s.categoryName || '—'),
    categorySlug: cat ? cat.slug : (s.categorySlug || ''),
    price: s.price != null && s.price !== '' ? Number(s.price) : 0,
    status: normalizeStatus(s.status),
    created: s.created || (s.createdAt ? formatDate(s.createdAt, false) : ''),
  };
}

export function buildSubcategoryFormData({ categoryId, name, slug, description, price, status = 'ACTIVE', order = 1, isPopular = false, image }) {
  const fd = new FormData();
  fd.append('categoryId', categoryId);
  fd.append('name', String(name || '').trim());
  fd.append('slug', String(slug || '').trim());
  fd.append('description', String(description || '').trim());
  if (price !== '' && price != null) {
    fd.append('price', String(Number(price) || 0));
  }
  fd.append('status', toApiStatus(status));
  fd.append('order', String(Number(order) || 1));
  fd.append('isPopular', String(Boolean(isPopular)));
  if (image instanceof File) fd.append('image', image);
  return fd;
}

export function buildCategoryFormData({ name, slug, description, skills, order = 1, isPopular = false, status = 'ACTIVE', icon, image }) {
  const fd = new FormData();
  fd.append('name', String(name || '').trim());
  fd.append('slug', String(slug || '').trim());
  fd.append('description', String(description || '').trim());
  fd.append('skills', Array.isArray(skills) ? skills.join(',') : String(skills || '').trim());
  fd.append('order', String(Number(order) || 1));
  fd.append('isPopular', String(Boolean(isPopular)));
  fd.append('status', toApiStatus(status));
  if (icon instanceof File) fd.append('icon', icon);
  fd.append('image', image instanceof File ? image : '');
  return fd;
}

const normalizeBookingStatus = (s) => {
  if (!s) return 'Pending';
  const upper = String(s).toUpperCase().replace(/\s+/g, '_');
  const map = {
    PENDING: 'Pending',
    ASSIGNED: 'Scheduled',
    ACCEPTED: 'Scheduled',
    SCHEDULED: 'Scheduled',
    ON_THE_WAY: 'In Progress',
    DISPATCH: 'In Progress',
    DISPATCHED: 'In Progress',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    RESOLVED: 'Completed',
    CANCELLED: 'Cancelled',
    CANCELED: 'Cancelled',
    REJECTED: 'Pending',
    REFUNDED: 'Refunded',
  };
  return map[upper] || s;
};

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  if (Array.isArray(res?.data?.bookings)) return res.data.bookings;
  if (Array.isArray(res?.data?.companies)) return res.data.companies;
  if (Array.isArray(res?.data?.providers)) return res.data.providers;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.bookings)) return res.bookings;
  return [];
};

const resolveEntityName = (obj, fallback = '') => {
  if (!obj) return fallback;
  if (typeof obj === 'string') return obj;
  return (
    obj.companyName ||
    obj.businessName ||
    obj.fullName ||
    obj.name ||
    [obj.firstName, obj.lastName].filter(Boolean).join(' ') ||
    obj.email ||
    fallback
  );
};

const formatBookingAddress = (addr) => {
  if (!addr) return '—';
  if (typeof addr === 'string') return addr.trim() || '—';
  if (typeof addr === 'object') {
    const parts = [
      addr.unitNumber ? `Unit ${addr.unitNumber}` : '',
      addr.buildingNo ? `Bldg ${addr.buildingNo}` : '',
      addr.street || '',
      addr.zone ? `Zone ${addr.zone}` : '',
      addr.area || '',
      addr.city || '',
      addr.country || '',
    ].filter((p) => typeof p === 'string' && p.trim());
    let base = parts.join(', ');
    if (addr.landmark) base += base ? ` (Landmark: ${addr.landmark})` : `Landmark: ${addr.landmark}`;
    if (addr.addressType) base += base ? ` • ${addr.addressType}` : addr.addressType;
    if (base) return base;
    return formatLocation(addr);
  }
  return '—';
};

export function normalizeAdminBooking(b) {
  const id = b.bookingId || b._id || b.id || '';
  const bookingKind = String(b.bookingKind || b.kind || b.requestType || 'NORMAL').toUpperCase();
  const customerObj = b.customer || b.customerId || b.user || b.userId || null;
  const assignedObj =
    b.assignedProvider ||
    b.provider ||
    b.providerId ||
    b.assignedCompany ||
    b.company ||
    b.companyId ||
    null;

  const assignedId =
    (typeof assignedObj === 'object' && assignedObj
      ? assignedObj.userId || assignedObj._id || assignedObj.id
      : typeof assignedObj === 'string'
      ? assignedObj
      : '') ||
    b.assignedProviderId ||
    b.assignedCompanyId ||
    '';

  const rawRole = String(
    b.assigneeType ||
      b.assignedToType ||
      b.providerType ||
      (typeof assignedObj === 'object' && assignedObj ? assignedObj.role || assignedObj.type : '') ||
      (b.company || b.companyId || b.assignedCompany ? 'company' : '')
  ).toLowerCase();

  const providerName =
    b.providerName ||
    b.companyName ||
    (typeof assignedObj === 'object' && assignedObj ? resolveEntityName(assignedObj, '') : '');

  const isAssigned = Boolean(assignedId || providerName);
  const hasCompanyHint = Boolean(
    rawRole.includes('company') ||
      (typeof assignedObj === 'object' && assignedObj && assignedObj.companyName) ||
      b.assignedStaffId
  );
  const assigneeType = isAssigned
    ? hasCompanyHint
      ? 'company'
      : 'provider'
    : '';

  const categoryName = b.category?.name || b.categoryId?.name || '';
  const subcategoryName = b.subcategory?.name || b.subcategoryId?.name || '';

  const serviceName =
    b.serviceName ||
    b.service?.name ||
    subcategoryName ||
    categoryName ||
    b.title ||
    (bookingKind === 'EMERGENCY'
      ? 'Emergency Request'
      : bookingKind === 'CUSTOM'
      ? 'Custom Request'
      : 'General Service');

  const rawAmount = b.finalAmount ?? b.estimatedAmount ?? b.amount ?? b.totalAmount ?? b.price ?? 0;
  const scheduledText = b.scheduledDate
    ? `${formatDate(b.scheduledDate, false)}${b.scheduledTime ? `, ${b.scheduledTime}` : ''}`
    : '';
  const rawDate = b.scheduledAt || b.bookingDate || b.preferredDate || b.createdAt || b.date;
  const addressText = formatBookingAddress(b.addressSnapshot || b.addressId || b.serviceAddress || b.address || b.location);

  return {
    ...b,
    id,
    bookingId: id,
    displayId: b.bookingNumber || b.referenceNumber || b.bookingCode || b.code || id,
    bookingKind,
    customer: resolveEntityName(customerObj, b.customerName || 'Customer'),
    customerObj: typeof customerObj === 'object' ? customerObj : null,
    categoryName,
    subcategoryName,
    service: serviceName,
    serviceType: b.type || '',
    provider: providerName || (assignedId ? 'Assigned' : ''),
    providerId: assignedId,
    assigneeType,
    isAssigned,
    scheduledText,
    date: scheduledText || (rawDate ? formatDate(rawDate, true) : '—'),
    createdText: b.createdAt ? formatDate(b.createdAt, true) : '',
    serviceAddress: addressText,
    photos: Array.isArray(b.photos) ? b.photos.filter(Boolean) : [],
    pricingNote: b.pricingNote || '',
    rejectionHistory: Array.isArray(b.rejectionHistory) ? b.rejectionHistory : [],
    amount: Number(rawAmount) || 0,
    status: normalizeBookingStatus(b.status),
    rawStatus: b.status || '',
  };
}

const toMongoId = (val) => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    if (typeof val._id === 'string') return val._id;
    if (typeof val.id === 'string') return val.id;
    if (val.userId) return toMongoId(val.userId);
  }
  return '';
};

const formatLocation = (val) => {
  if (!val) return '—';
  if (typeof val === 'string') return val.trim() || '—';
  if (typeof val === 'object') {
    const parts = [
      val.area,
      val.city,
      val.state,
      val.country,
    ].filter((p) => typeof p === 'string' && p.trim());
    if (parts.length > 0) return parts.join(', ');
    if (typeof val.addressLine === 'string' && val.addressLine.trim()) return val.addressLine;
    if (typeof val.address === 'string' && val.address.trim()) return val.address;
    if (typeof val.street === 'string' && val.street.trim()) return val.street;
    if (typeof val.formattedAddress === 'string' && val.formattedAddress.trim()) return val.formattedAddress;
  }
  return '—';
};

export function normalizeAssignee(item, defaultType = 'provider') {
  const userObj =
    (item.userId && typeof item.userId === 'object' ? item.userId : null) ||
    (item.user && typeof item.user === 'object' ? item.user : null);

  // Extract string MongoDB ID (handles populated userId / user objects)
  const userId = toMongoId(item.userId) || toMongoId(item.user) || '';
  const recordId = toMongoId(item._id) || toMongoId(item.id) || '';
  const id = userId || recordId;

  const name = resolveEntityName(
    item,
    resolveEntityName(userObj, defaultType === 'company' ? 'Company' : 'Provider')
  );
  const service =
    item.primaryService ||
    item.service ||
    item.categoryName ||
    (Array.isArray(item.categories) && item.categories[0]?.name) ||
    (Array.isArray(item.services) && (item.services[0]?.name || item.services[0])) ||
    item.profession ||
    '';

  const servicesList = Array.isArray(item.services)
    ? item.services.map((s) => (typeof s === 'string' ? s : s?.name || '')).filter(Boolean)
    : Array.isArray(item.categories)
    ? item.categories.map((c) => (typeof c === 'string' ? c : c?.name || '')).filter(Boolean)
    : Array.isArray(item.skills)
    ? item.skills.filter(Boolean)
    : [];

  return {
    ...item,
    id,
    userId: id,
    recordId,
    name,
    type: defaultType,
    service,
    services: servicesList,
    profession: item.profession || item.trade || (defaultType === 'company' ? 'Service Company' : 'Service Provider'),
    contactPerson:
      item.contactPerson ||
      item.authorizedPersonName ||
      item.ownerName ||
      userObj?.name ||
      item.email ||
      userObj?.email ||
      '',
    profilePhoto:
      item.profilePhoto ||
      item.profileImage ||
      userObj?.profilePhoto ||
      userObj?.profileImage ||
      '',
    phone: item.phone || item.mobile || userObj?.phone || item.contactPhone || '—',
    email: item.email || userObj?.email || '',
    location: formatLocation(item.city || item.location || item.address || userObj?.address),
    rating: Number(item.rating ?? item.avgRating ?? 0) || 0,
    reviews: Number(item.reviewsCount ?? item.totalReviews ?? item.reviews ?? 0) || 0,
    teamSize: Number(item.teamSize ?? item.staffCount ?? (Array.isArray(item.staff) ? item.staff.length : 0)) || 0,
    verificationStatus: item.verificationStatus || 'APPROVED',
  };
}

const normalizeVerificationToUiStatus = (vs) => {
  const upper = String(vs || '').toUpperCase();
  if (upper === 'APPROVED') return 'Active';
  if (upper === 'PENDING_REVIEW') return 'Pending';
  if (upper === 'REJECTED') return 'Rejected';
  if (upper === 'DRAFT') return 'Draft';
  return vs || 'Pending';
};

const toDocItem = (id, type, category, url, status, extra = {}) => ({
  id,
  type,
  category,
  name: typeof url === 'string' ? url.split('/').pop().split('?')[0] || type : type,
  url: typeof url === 'string' ? url : '',
  size: '—',
  uploadDate: extra.uploadDate || '—',
  status,
  issuer: extra.issuer || '—',
  validUntil: extra.validUntil || '—',
  fileType: typeof url === 'string' && /\.pdf(\?|$)/i.test(url) ? 'pdf' : 'image',
  notes: extra.notes || '',
});

export function normalizeAdminProvider(p) {
  const userObj =
    (p.userId && typeof p.userId === 'object' ? p.userId : null) ||
    (p.user && typeof p.user === 'object' ? p.user : null);

  const recordId = toMongoId(p._id) || toMongoId(p.id) || '';
  const userId = toMongoId(p.userId) || toMongoId(p.user) || '';
  const id = recordId || userId;

  const verificationStatus = String(p.verificationStatus || 'DRAFT').toUpperCase();
  const status = normalizeVerificationToUiStatus(verificationStatus);

  const name =
    p.fullName ||
    p.name ||
    resolveEntityName(userObj, p.email || userObj?.email || 'Service Provider');

  const categoryNames = Array.isArray(p.categoryIds)
    ? p.categoryIds.map((c) => (typeof c === 'object' ? c?.name : c)).filter(Boolean)
    : Array.isArray(p.categories)
    ? p.categories.map((c) => (typeof c === 'object' ? c?.name : c)).filter(Boolean)
    : [];

  const service =
    categoryNames[0] ||
    p.service ||
    (Array.isArray(p.specializations) && p.specializations[0]) ||
    'General Service';

  const profession =
    (Array.isArray(p.specializations) && p.specializations[0]) ||
    p.profession ||
    p.trade ||
    service;

  const docStatus =
    verificationStatus === 'APPROVED'
      ? 'Verified'
      : verificationStatus === 'REJECTED'
      ? 'Rejected'
      : 'Pending';

  const docs = [];
  const uploadDate = p.updatedAt ? formatDate(p.updatedAt, false) : p.createdAt ? formatDate(p.createdAt, false) : '—';
  if (p.idFrontFile) {
    docs.push(toDocItem('DOC-ID-FRONT', `${p.idType || 'ID'} (Front)`, 'Identity', p.idFrontFile, docStatus, { uploadDate, validUntil: p.idExpiryDate ? formatDate(p.idExpiryDate, false) : '—', notes: verificationStatus === 'REJECTED' ? p.rejectionReason || '' : '' }));
  }
  if (p.idBackFile) {
    docs.push(toDocItem('DOC-ID-BACK', `${p.idType || 'ID'} (Back)`, 'Identity', p.idBackFile, docStatus, { uploadDate, validUntil: p.idExpiryDate ? formatDate(p.idExpiryDate, false) : '—' }));
  }
  if (Array.isArray(p.certificateFiles)) {
    p.certificateFiles.forEach((url, idx) => {
      if (url) {
        docs.push(toDocItem(`DOC-CERT-${idx + 1}`, `Certificate #${idx + 1}`, 'Certification', url, docStatus, { uploadDate }));
      }
    });
  }

  const experience = Array.isArray(p.workExperience)
    ? p.workExperience.map((e) => ({
        role: e.role || e.title || e.position || profession,
        company: e.company || e.employer || '—',
        from: e.from || e.startYear || '',
        to: e.to || e.endYear || 'Present',
        description: e.description || '',
        docUploaded: Boolean(e.docUrl || e.document),
        docName: e.docName || '',
      }))
    : [];

  const certificates = Array.isArray(p.certifications)
    ? p.certifications.map((c) =>
        typeof c === 'string'
          ? { title: c, issuer: '—', year: '—', verified: verificationStatus === 'APPROVED', file: '' }
          : {
              title: c.title || c.name || 'Certificate',
              issuer: c.issuer || '—',
              year: c.year || '—',
              verified: Boolean(c.verified ?? verificationStatus === 'APPROVED'),
              file: c.file || c.url || '',
            }
      )
    : [];

  return {
    ...p,
    id,
    recordId,
    userId,
    name,
    fullName: name,
    email: p.email || userObj?.email || '—',
    phone: p.phone || userObj?.phone || p.mobile || '—',
    profilePhoto: p.profilePhoto || userObj?.profilePhoto || userObj?.profileImage || '',
    service,
    profession,
    business: profession,
    categories: categoryNames,
    location: formatLocation(p.location || p.address || p.city || userObj?.address),
    bio: p.bio || userObj?.bio || '',
    rating: Number(p.averageRating ?? p.rating ?? 0) || 0,
    reviews: Number(p.totalReviews ?? p.reviewsCount ?? p.reviews ?? 0) || 0,
    joined: p.createdAt ? formatDate(p.createdAt, false) : '—',
    verificationStatus,
    status,
    isOnline: Boolean(p.isOnline),
    completionPercent: Number(p.completionPercent ?? 0) || 0,
    rejectionReason: p.rejectionReason || '',
    documents: docs,
    pendingDocsCount: docs.filter((d) => d.status === 'Pending').length,
    rejectedDocsCount: docs.filter((d) => d.status === 'Rejected').length,
    docVerificationStatus: docStatus,
    experience,
    certificates,
  };
}

export function normalizeAdminCompany(c) {
  const userObj =
    (c.userId && typeof c.userId === 'object' ? c.userId : null) ||
    (c.user && typeof c.user === 'object' ? c.user : null);

  const recordId = toMongoId(c._id) || toMongoId(c.id) || '';
  const userId = toMongoId(c.userId) || toMongoId(c.user) || '';
  const id = recordId || userId;

  const verificationStatus = String(c.verificationStatus || 'DRAFT').toUpperCase();
  const status = normalizeVerificationToUiStatus(verificationStatus);

  const categoryNames = Array.isArray(c.categoryIds)
    ? c.categoryIds.map((cat) => (typeof cat === 'object' ? cat?.name : cat)).filter(Boolean)
    : [];
  const subcategoryNames = Array.isArray(c.subcategoryIds)
    ? c.subcategoryIds.map((sub) => (typeof sub === 'object' ? sub?.name : sub)).filter(Boolean)
    : [];

  const service =
    categoryNames[0] ||
    (Array.isArray(c.specializations) && c.specializations[0]) ||
    'General Services';

  const docStatus =
    verificationStatus === 'APPROVED'
      ? 'Verified'
      : verificationStatus === 'REJECTED'
      ? 'Rejected'
      : 'Pending';

  const uploadDate = c.updatedAt
    ? formatDate(c.updatedAt, false)
    : c.createdAt
    ? formatDate(c.createdAt, false)
    : '—';

  const docs = [];
  if (c.tradeLicenseFile) {
    docs.push(toDocItem('DOC-TRADE-LICENSE', 'Trade License', 'Business', c.tradeLicenseFile, docStatus, { uploadDate }));
  }
  if (c.registrationCertFile) {
    docs.push(toDocItem('DOC-REG-CERT', 'Registration Certificate', 'Business', c.registrationCertFile, docStatus, { uploadDate }));
  }
  if (c.taxDocFile) {
    docs.push(toDocItem('DOC-TAX-DOC', 'Tax Document', 'Business', c.taxDocFile, docStatus, { uploadDate }));
  }
  if (c.authorizedIdFront) {
    docs.push(
      toDocItem(
        'DOC-AUTH-ID-FRONT',
        `${c.authorizedIdType || 'Authorized ID'} (Front)`,
        'Identity',
        c.authorizedIdFront,
        docStatus,
        { uploadDate }
      )
    );
  }
  if (c.authorizedIdBack) {
    docs.push(
      toDocItem(
        'DOC-AUTH-ID-BACK',
        `${c.authorizedIdType || 'Authorized ID'} (Back)`,
        'Identity',
        c.authorizedIdBack,
        docStatus,
        { uploadDate }
      )
    );
  }

  const certifications = Array.isArray(c.certifications)
    ? c.certifications.map((cert) => ({
        title: cert.title || 'Certification',
        issuer: cert.issuedBy || cert.issuer || '—',
        year: cert.year || '—',
        expiryDate: cert.expiryDate || '',
        verified: verificationStatus === 'APPROVED',
        file: cert.certificateFile || cert.file || '',
      }))
    : [];

  const projects = Array.isArray(c.projects)
    ? c.projects.map((proj) => ({
        title: proj.title || 'Project',
        clientName: proj.clientName || '—',
        description: proj.description || '',
        completedYear: proj.completedYear || '—',
        proofOfWork: Array.isArray(proj.proofOfWork) ? proj.proofOfWork.filter(Boolean) : [],
      }))
    : [];

  return {
    ...c,
    id,
    recordId,
    userId,
    name: c.companyName || c.name || 'Company',
    companyName: c.companyName || c.name || 'Company',
    authorizedPersonName: c.authorizedPersonName || userObj?.name || '—',
    email: c.contactEmail || c.email || userObj?.email || '—',
    phone: c.contactPhone || c.phone || userObj?.phone || '—',
    profilePhoto: c.companyLogo || c.profileImage || c.profilePhoto || '',
    service,
    categories: categoryNames,
    subcategories: subcategoryNames,
    specializations: Array.isArray(c.specializations) ? c.specializations : [],
    location: formatLocation(c.address || c.location || c.city),
    bio: c.bio || '',
    verificationStatus,
    status,
    rejectionReason: c.rejectionReason || '',
    documents: docs,
    certifications,
    projects,
    joined: c.createdAt ? formatDate(c.createdAt, false) : '—',
  };
}

export function normalizeAdminCustomer(u) {
  const id = toMongoId(u._id) || toMongoId(u.id) || '';
  const rawStatus = String(u.status || 'ACTIVE').toUpperCase();
  const statusMap = {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    PENDING: 'Pending',
    BLOCKED: 'Blocked',
    SUSPENDED: 'Suspended',
  };
  const status = statusMap[rawStatus] || normalizeStatus(u.status);
  const stats = u.bookingStats || {};
  const addresses = Array.isArray(u.addresses) ? u.addresses : [];
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const location = formatLocation(u.address || defaultAddr || u.location || u.city);

  const recent = u.recentBookings || {};
  const flatten = (arr, kind) =>
    (Array.isArray(arr) ? arr : []).map((b) => ({
      id: toMongoId(b._id) || toMongoId(b.id) || '',
      displayId: b.bookingNumber || b.requestNumber || b.referenceNumber || toMongoId(b._id),
      bookingKind: kind,
      type: b.type || kind,
      date: b.scheduledDate
        ? `${formatDate(b.scheduledDate, false)}${b.scheduledTime ? `, ${b.scheduledTime}` : ''}`
        : b.createdAt
        ? formatDate(b.createdAt, true)
        : '—',
      createdAt: b.createdAt || '',
      amount: b.finalAmount != null ? Number(b.finalAmount) : null,
      status: normalizeBookingStatus(b.status),
      rawStatus: b.status || '',
    }));

  const recentBookings = [
    ...flatten(recent.normal, 'NORMAL'),
    ...flatten(recent.emergency, 'EMERGENCY'),
    ...flatten(recent.custom, 'CUSTOM'),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  return {
    ...u,
    id,
    name: u.name || u.email || 'Customer',
    email: u.email || '—',
    phone: u.phone || '—',
    profilePhoto: u.profileImage || u.profilePhoto || '',
    location,
    bio: u.bio || '',
    dob: u.dob || '',
    gender: u.gender || '',
    status,
    rawStatus,
    isEmailVerified: Boolean(u.isEmailVerified),
    isPhoneVerified: Boolean(u.isPhoneVerified),
    totalBookings: Number(stats.totalBookings ?? 0) || 0,
    normalCount: Number(stats.normalCount ?? 0) || 0,
    emergencyCount: Number(stats.emergencyCount ?? 0) || 0,
    customCount: Number(stats.customCount ?? 0) || 0,
    addresses: addresses.map((a) => ({
      ...a,
      id: toMongoId(a._id) || toMongoId(a.id),
      formatted: formatBookingAddress(a),
    })),
    recentBookings,
    joined: u.createdAt ? formatDate(u.createdAt, false) : '—',
  };
}

const SUPPORT_STATUS_LABEL = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

const SUPPORT_PRIORITY_LABEL = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export function normalizeSupportTicket(t) {
  const id = toMongoId(t._id) || toMongoId(t.id) || '';
  const userObj = t.userId && typeof t.userId === 'object' ? t.userId : null;
  const resolvedByObj = t.resolvedBy && typeof t.resolvedBy === 'object' ? t.resolvedBy : null;
  const rawStatus = String(t.status || 'OPEN').toUpperCase();
  const rawPriority = String(t.priority || 'MEDIUM').toUpperCase();

  return {
    ...t,
    id,
    ticketNumber: t.ticketNumber || id,
    subject: t.subject || '—',
    description: t.description || '',
    category: t.category || 'OTHER',
    rawPriority,
    priority: SUPPORT_PRIORITY_LABEL[rawPriority] || t.priority || 'Medium',
    rawStatus,
    status: SUPPORT_STATUS_LABEL[rawStatus] || t.status || 'Open',
    userRole: t.userRole || userObj?.role || 'CUSTOMER',
    userName: userObj?.companyName || userObj?.name || t.user || 'User',
    userEmail: userObj?.email || '',
    userPhone: userObj?.phone || '',
    userPhoto: userObj?.profileImage || '',
    attachments: Array.isArray(t.attachments) ? t.attachments.filter(Boolean) : [],
    resolutionNote: t.resolutionNote || '',
    resolvedByName: resolvedByObj?.name || resolvedByObj?.email || '',
    resolvedAt: t.resolvedAt ? formatDate(t.resolvedAt, true) : '',
    date: t.createdAt ? formatDate(t.createdAt, true) : t.date || '—',
  };
}

export const api = {
  async getSupportTickets({ status, category, priority, userRole, search, page = 1, limit = 20 } = {}) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (status) params.set('status', status);
    if (category) params.set('category', category);
    if (priority) params.set('priority', priority);
    if (userRole) params.set('userRole', userRole);
    if (search) params.set('search', search);

    const res = await request(`/support?${params.toString()}`);
    const data = res?.data || res || {};
    const items = Array.isArray(data.tickets) ? data.tickets : extractList(res);
    const summary = data.summary || {
      total: items.length,
      open: items.filter((t) => t.status === 'OPEN').length,
      inProgress: items.filter((t) => t.status === 'IN_PROGRESS').length,
      resolved: items.filter((t) => t.status === 'RESOLVED').length,
      closed: items.filter((t) => t.status === 'CLOSED').length,
    };
    return {
      summary: {
        total: Number(summary.total ?? 0),
        open: Number(summary.open ?? 0),
        inProgress: Number(summary.inProgress ?? 0),
        resolved: Number(summary.resolved ?? 0),
        closed: Number(summary.closed ?? 0),
      },
      tickets: items.map(normalizeSupportTicket),
      pagination: data.pagination || { total: items.length, page, limit, totalPages: 1 },
    };
  },
  async getSupportTicket(id) {
    const res = await request(`/support/${encodeURIComponent(id)}`);
    const payload = res?.data?.ticket || res?.data || res;
    if (!payload) throw new Error(res?.message || 'Ticket not found');
    return normalizeSupportTicket(payload);
  },
  async updateSupportTicketStatus(id, { status, resolutionNote }) {
    const body = { status };
    if (resolutionNote != null && String(resolutionNote).trim() !== '') {
      body.resolutionNote = String(resolutionNote).trim();
    }
    const res = await request(`/support/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body,
    });
    const payload = res?.data?.ticket || res?.data;
    return payload ? normalizeSupportTicket(payload) : res;
  },
  async getCustomerWallet(customerId, { page = 1, limit = 20, type } = {}) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (type) params.set('type', type);
    const res = await request(`/wallet/admin/customers/${encodeURIComponent(customerId)}?${params.toString()}`);
    const data = res?.data || res || {};
    return {
      walletBalance: Number(data.walletBalance ?? 0) || 0,
      totalCredited: Number(data.totalCredited ?? 0) || 0,
      totalUsed: Number(data.totalUsed ?? 0) || 0,
      currency: data.currency || 'QAR',
      transactions: Array.isArray(data.transactions) ? data.transactions : [],
      pagination: data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 },
    };
  },
  async creditCustomerWallet({ customerId, amount, reason }) {
    const res = await request('/wallet/admin/credit', {
      method: 'POST',
      body: {
        customerId: toMongoId(customerId),
        amount: Number(amount),
        reason: String(reason || '').trim(),
      },
    });
    return res?.data || res;
  },
  async getWalletConfig() {
    const res = await request('/wallet/admin/config');
    const data = res?.data || res || {};
    return {
      referrerRewardAmount: Number(data.referrerRewardAmount ?? 50),
      referredRewardAmount: Number(data.referredRewardAmount ?? 50),
      isActive: Boolean(data.isActive ?? true),
    };
  },
  async updateWalletConfig({ referrerRewardAmount, referredRewardAmount, isActive }) {
    const body = {};
    if (referrerRewardAmount !== '' && referrerRewardAmount != null) {
      body.referrerRewardAmount = Number(referrerRewardAmount);
    }
    if (referredRewardAmount !== '' && referredRewardAmount != null) {
      body.referredRewardAmount = Number(referredRewardAmount);
    }
    if (typeof isActive === 'boolean') {
      body.isActive = isActive;
    }
    const res = await request('/wallet/admin/config', {
      method: 'PATCH',
      body,
    });
    const data = res?.data || res || {};
    return {
      referrerRewardAmount: Number(data.referrerRewardAmount ?? body.referrerRewardAmount ?? 50),
      referredRewardAmount: Number(data.referredRewardAmount ?? body.referredRewardAmount ?? 50),
      isActive: Boolean(data.isActive ?? body.isActive ?? true),
    };
  },
  async getAdminCustomers({ status, search, page = 1, limit = 100 } = {}) {
    const params = new URLSearchParams({
      role: 'CUSTOMER',
      page: String(page),
      limit: String(limit),
    });
    if (status) params.set('status', status);
    if (search) params.set('search', search);
    const res = await request(`/users?${params.toString()}`);
    return extractList(res).map(normalizeAdminCustomer);
  },
  async getAdminCustomer(id) {
    const res = await request(`/users/${encodeURIComponent(id)}`);
    const payload = res?.data?.user || res?.data || res;
    if (!payload) throw new Error(res?.message || 'Customer not found');
    return normalizeAdminCustomer(payload);
  },
  async getAdminCompanies({ verificationStatus } = {}) {
    const query = verificationStatus
      ? `?verificationStatus=${encodeURIComponent(verificationStatus)}`
      : '';
    const res = await request(`/companies${query}`);
    return extractList(res).map(normalizeAdminCompany);
  },
  async getAdminCompany(id) {
    const res = await request(`/companies/${encodeURIComponent(id)}`);
    const payload = res?.data?.company || res?.data || res;
    if (!payload) throw new Error(res?.message || 'Company not found');
    return normalizeAdminCompany(payload);
  },
  async verifyCompany(id, { verificationStatus, rejectionReason }) {
    const body = { verificationStatus };
    if (verificationStatus === 'REJECTED' && rejectionReason) {
      body.rejectionReason = rejectionReason;
    }
    const res = await request(`/companies/${encodeURIComponent(id)}/verify`, {
      method: 'PATCH',
      body,
    });
    const payload = res?.data?.company || res?.data;
    return payload ? normalizeAdminCompany(payload) : res;
  },
  async getAdminProviders({ verificationStatus, isOnline } = {}) {
    const params = new URLSearchParams();
    if (verificationStatus) params.set('verificationStatus', verificationStatus);
    if (typeof isOnline === 'boolean') params.set('isOnline', String(isOnline));
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await request(`/providers${query}`);
    return extractList(res).map(normalizeAdminProvider);
  },
  async getAdminProvider(id) {
    const res = await request(`/providers/${encodeURIComponent(id)}`);
    const payload = res?.data?.provider || res?.data || res;
    if (!payload) throw new Error(res?.message || 'Provider not found');
    return normalizeAdminProvider(payload);
  },
  async verifyProvider(id, { verificationStatus, rejectionReason }) {
    const body = { verificationStatus };
    if (verificationStatus === 'REJECTED' && rejectionReason) {
      body.rejectionReason = rejectionReason;
    }
    const res = await request(`/providers/${encodeURIComponent(id)}/verify`, {
      method: 'PATCH',
      body,
    });
    const payload = res?.data?.provider || res?.data;
    return payload ? normalizeAdminProvider(payload) : res;
  },
  async getAdminBookings({ scope = 'ALL', page = 1, limit = 20, bookingKind } = {}) {
    const params = new URLSearchParams({
      scope,
      page: String(page),
      limit: String(limit),
    });
    if (bookingKind) params.set('bookingKind', bookingKind);
    const res = await request(`/companies/bookings?${params.toString()}`);
    return extractList(res).map(normalizeAdminBooking);
  },
  async getAdminBookingDetails({ bookingKind = 'NORMAL', bookingId }) {
    const res = await request('/companies/bookings/details', {
      method: 'POST',
      body: { bookingKind: String(bookingKind || 'NORMAL').toUpperCase(), bookingId },
    });
    const payload = res?.data?.booking || res?.data || res;
    if (!payload) throw new Error(res?.message || 'Booking details not found');
    return normalizeAdminBooking(payload);
  },
  async getApprovedCompanies({ page = 1, limit = 20 } = {}) {
    const params = new URLSearchParams({
      role: 'COMPANY',
      status: 'ACTIVE',
      page: String(page),
      limit: String(limit),
    });
    const res = await request(`/users?${params.toString()}`);
    return extractList(res).map((c) => normalizeAssignee(c, 'company'));
  },
  async getApprovedProviders({ isOnline = true } = {}) {
    const params = new URLSearchParams({ verificationStatus: 'APPROVED' });
    if (typeof isOnline === 'boolean') params.set('isOnline', String(isOnline));
    const res = await request(`/providers?${params.toString()}`);
    return extractList(res).map((p) => normalizeAssignee(p, 'provider'));
  },
  async assignBooking({ bookingKind = 'NORMAL', bookingId, providerId }) {
    const cleanBookingId = toMongoId(bookingId);
    const cleanProviderId = toMongoId(providerId);
    const res = await request('/providers/bookings/assign', {
      method: 'POST',
      body: {
        bookingKind: String(bookingKind || 'NORMAL').toUpperCase(),
        bookingId: cleanBookingId,
        providerId: cleanProviderId,
      },
    });
    return res;
  },
  async getCategories() {
    const res = await request('/categories');
    const items = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    return items
      .map(normalizeCategory)
      .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
  },
  async getCategory(id) {
    const res = await request(`/categories/${encodeURIComponent(id)}`);
    if (!res?.data) throw new Error(res?.message || 'Category not found');
    return normalizeCategory(res.data);
  },
  async createCategory(payload) {
    const res = await request('/categories', { method: 'POST', body: buildCategoryFormData(payload) });
    if (!res?.data) throw new Error(res?.message || 'Failed to create category');
    return normalizeCategory(res.data);
  },
  async updateCategory(id, payload) {
    const res = await request(`/categories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: buildCategoryFormData(payload),
    });
    if (!res?.data) throw new Error(res?.message || 'Failed to update category');
    return normalizeCategory(res.data);
  },
  async deleteCategory(id) {
    return request(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  async getSubcategories(categoryId) {
    const query = categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : '';
    const res = await request(`/subcategories${query}`);
    const items = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    return items
      .map(normalizeSubcategory)
      .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
  },
  async getSubcategory(id) {
    const res = await request(`/subcategories/${encodeURIComponent(id)}`);
    if (!res?.data) throw new Error(res?.message || 'Subcategory not found');
    return normalizeSubcategory(res.data);
  },
  async createSubcategory(payload) {
    const res = await request('/subcategories', {
      method: 'POST',
      body: buildSubcategoryFormData(payload),
    });
    if (!res?.data) throw new Error(res?.message || 'Failed to create subcategory');
    return normalizeSubcategory(res.data);
  },
  async updateSubcategory(id, payload) {
    const res = await request(`/subcategories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: buildSubcategoryFormData(payload),
    });
    if (!res?.data) throw new Error(res?.message || 'Failed to update subcategory');
    return normalizeSubcategory(res.data);
  },
  async deleteSubcategory(id) {
    return request(`/subcategories/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  async list(resource) {
    if (resource === 'categories') return this.getCategories();
    if (resource === 'subcategories') return this.getSubcategories();
    if (resource === 'bookings') return this.getAdminBookings({ scope: 'ALL', page: 1, limit: 20 });
    if (resource === 'providers') return this.getAdminProviders();
    if (resource === 'companies') return this.getAdminCompanies();
    if (resource === 'customers') return this.getAdminCustomers();
    if (USE_MOCK) { await wait(); return mock[resource].map((r) => ({ ...r })); }
    return request('/' + resource);
  },
  async login(email, password) {
    if (!email || !password) throw new Error('Email and password are required');
    const res = await request('/auth/login', { method: 'POST', body: { email, password } });
    const accessToken = res?.data?.accessToken;
    const user = res?.data?.user;
    if (!accessToken || !user) {
      throw new Error(res?.message || 'Invalid login response from server');
    }
    return { user, accessToken, message: res.message };
  },
};
