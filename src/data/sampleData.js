import dayjs from 'dayjs';

// ===========================================================================
// 1. FIXED LISTS (from the SRS)
// ===========================================================================

export const ORG = {
  id: 'org1',
  code: 'PJA',
  name: 'Pritesh Jain & Associates',
  type: 'Architect',
  city: 'Vasai Road',
};

// Login roles for Phase 1 (government officers do NOT log in)
export const ROLES = {
  LEAD_ARCHITECT: 'LEAD_ARCHITECT',
  ARCHITECT_TEAM: 'ARCHITECT_TEAM',
  CLIENT: 'CLIENT',
};

export const ROLE_LABELS = {
  LEAD_ARCHITECT: 'Lead Architect',
  ARCHITECT_TEAM: 'Architect Team',
  CLIENT: 'Client',
};

// Project stages (stage stepper on the project dashboard)
export const PROJECT_STAGES = ['Documentation', 'Design', 'Permissions', 'Construction', 'Completion', 'Handover'];

// Municipal scrutiny desks (SRS 9.3: JE -> ATP -> ADTP -> DDTP -> Commissioner -> online issue -> CC)
export const DESK_CHAIN = ['JE', 'ATP', 'ADTP', 'DDTP', 'Commissioner', 'online issue', 'CC'];
export const DESK_NAMES = {
  JE: 'Junior Engineer',
  ATP: 'Assistant Town Planner',
  ADTP: 'Assistant Director of Town Planning',
  DDTP: 'Deputy Director of Town Planning',
  Commissioner: 'Municipal Commissioner',
  'online issue': 'Online Issue Desk',
  CC: 'Commencement Certificate Desk',
};

// Application lifecycle (11 states + after-approval states)
export const APPLICATION_STATUSES = [
  'Draft',
  'Document Collection',
  'Under Preparation',
  'Internal Review',
  'Ready for Submission',
  'Submitted',
  'Under Government Scrutiny',
  'Query Raised',
  'Response Submitted',
  'Inspection Pending',
  'Approved',
  'Rejected',
  'Withdrawn',
  'Lapsed',
  'Renewal Due',
  'Not Applicable',
];

// Land document statuses
export const DOC_STATUSES = [
  'Not Required',
  'Pending from Client',
  'Received',
  'Under Verification',
  'Verified',
  'Approved for Further Processing',
  'Rejected',
  'Correction Required',
  'Expired',
];

// Provenance badges: who said it
export const PROVENANCE = {
  ENTERED: { label: 'Entered', bg: '#EEF0F3', text: '#475569' },
  CLIENT: { label: 'Client', bg: '#E3EDF9', text: '#1F4E79' },
  CERTIFIED: { label: 'Certified', bg: '#EFE7FD', text: '#6D28D9' },
  SUBMITTED: { label: 'Submitted', bg: '#FEF3C7', text: '#92400E' },
  ISSUED: { label: 'Issued', bg: '#E4F3E8', text: '#2E7D4F' },
};

// Status colours used everywhere (SRS 20.1: Grey, Blue, Amber, Red, Green)
export const STATUS_TONE = {
  grey: { bg: '#EEF0F3', text: '#475569' },
  blue: { bg: '#E3EDF9', text: '#1F5FA8' },
  amber: { bg: '#FEF3C7', text: '#92400E' },
  red: { bg: '#FBE7E4', text: '#C0392B' },
  green: { bg: '#E4F3E8', text: '#2E7D4F' },
};

export const toneForStatus = (status) => {
  if (['Draft', 'Not Required', 'Not Applicable', 'Withdrawn'].includes(status)) return 'grey';
  if ([
    'Pending from Client',
    'Received',
    'Under Verification',
    'Document Collection',
    'Under Preparation',
    'Internal Review',
    'Ready for Submission',
    'Submitted',
    'Under Government Scrutiny',
    'Response Submitted',
    'Inspection Pending',
  ].includes(status)) return 'blue';
  if (['Query Raised', 'Correction Required', 'Renewal Due'].includes(status)) return 'amber';
  if (['Rejected', 'Expired', 'Lapsed'].includes(status)) return 'red';
  if (['Approved', 'Verified', 'Approved for Further Processing'].includes(status)) return 'green';
  return 'blue';
};

// The 20 standard vault folders (SRS 14.1)
export const VAULT_FOLDERS = [
  { no: '01', name: 'Client Documents' },
  { no: '02', name: 'Land Records' },
  { no: '03', name: 'Legal Verification' },
  { no: '04', name: 'Survey Documents' },
  { no: '05', name: 'Architectural Drawings' },
  { no: '06', name: 'Structural Drawings' },
  { no: '07', name: 'Engineering Drawings' },
  { no: '08', name: 'Government Applications' },
  { no: '09', name: 'Government Approvals' },
  { no: '10', name: 'NOCs and Permissions' },
  { no: '11', name: 'Contracts and Agreements' },
  { no: '12', name: 'BOQ and Estimates' },
  { no: '13', name: 'Construction Schedule' },
  { no: '14', name: 'Daily Progress Reports' },
  { no: '15', name: 'Material and Inventory' },
  { no: '16', name: 'Quality and Testing Reports' },
  { no: '17', name: 'Financial Records' },
  { no: '18', name: 'Inspection Reports' },
  { no: '19', name: 'Completion Documents' },
  { no: '20', name: 'Final Handover' },
];

// The firm's 15-item land document checklist (SRS 7.1)
// critical = weight 3 in readiness, others weight 1
export const LAND_DOC_TEMPLATE = [
  { code: 'D01', title: 'ID proof: Aadhaar card, PAN card', marathi: 'आय.डी. प्रूफ', form: 'Self-attested copy', sets: 2, critical: false, folder: '01' },
  { code: 'D02', title: 'Stamp papers (₹500 × 14)', marathi: 'स्टॅम्प पेपर', form: '₹500 × 14', sets: 0, critical: false, folder: '01' },
  { code: 'D03', title: 'Site photos of plot', marathi: 'साइट फोटोस', form: 'Photographs', sets: 2, critical: false, folder: '04' },
  { code: 'D04', title: 'Physical + level survey (same scale as TILR)', marathi: 'फिजिकल सर्वे व लेवल सर्वे', form: 'Surveyor-signed drawing', sets: 2, critical: true, folder: '04' },
  { code: 'D05', title: '7/12 extract', marathi: 'सातबारा उतारा', form: 'Original', sets: 2, critical: true, folder: '02' },
  { code: 'D06', title: '8A extract', marathi: 'आठ-अ', form: 'Original', sets: 2, critical: true, folder: '02' },
  { code: 'D07', title: 'Ferfar (6/12 mutation entries)', marathi: 'फेरफार', form: 'Original', sets: 2, critical: true, folder: '02' },
  { code: 'D08', title: 'Akarband / Akarphod', marathi: 'आकारबंद / आकारफोड', form: 'If required', sets: 0, critical: false, folder: '02', conditional: true },
  { code: 'D09', title: 'TILR original', marathi: 'टी.आय.एल.आर.', form: 'Original', sets: 1, critical: true, folder: '04' },
  { code: 'D10', title: 'Gatbook', marathi: 'गटबुक', form: 'Copy', sets: 2, critical: false, folder: '02' },
  { code: 'D11', title: 'Pikpahani Utare 1952–2025', marathi: 'पीकपाहणी उतारे', form: 'Original', sets: 2, critical: true, folder: '02', yearGrid: true },
  { code: 'D12', title: 'Ferfar on Pikpahani Utare', marathi: 'पीकपाहणी उताऱ्यावरील फेरफार', form: 'Copy', sets: 2, critical: false, folder: '02' },
  { code: 'D13', title: 'N.A. order / land conversion', marathi: 'बिनशेती', form: 'Original with receipt', sets: 2, critical: true, folder: '02' },
  { code: 'D14', title: 'Title Search Report 1952–2025 + search-fee receipt + public notice', marathi: 'शोध अहवाल', form: 'Original', sets: 2, critical: true, folder: '03', lawyerOnly: true },
  { code: 'D15', title: 'No Claim Certificate by lawyer', marathi: '–', form: 'Original', sets: 2, critical: true, folder: '03', lawyerOnly: true },
];

// ===========================================================================
// 2. PEOPLE
// ===========================================================================

export const USERS = [
  { id: 'u1', name: 'Ar. Pritesh Jain', role: 'LEAD_ARCHITECT', designation: 'Lead Architect', mobile: '98XXXXX101', email: 'pritesh@pja.in', active: true },
  { id: 'u2', name: 'Ar. Madhura Patil', role: 'ARCHITECT_TEAM', designation: 'Project Architect', mobile: '98XXXXX102', email: 'madhura@pja.in', active: true },
  { id: 'u3', name: 'Rahul Mhatre', role: 'ARCHITECT_TEAM', designation: 'Liaison Officer', mobile: '98XXXXX103', email: 'rahul@pja.in', active: true },
  { id: 'u4', name: 'Sneha Naik', role: 'ARCHITECT_TEAM', designation: 'Document Executive', mobile: '98XXXXX104', email: 'sneha@pja.in', active: true },
  { id: 'u5', name: 'Shree Industries (Mr. Anil Shah)', role: 'CLIENT', designation: 'Developer', mobile: '98XXXXX201', email: 'anil@shreeind.com', active: true, projectIds: ['p1'] },
  { id: 'u6', name: 'Mrs. Kavita Rane', role: 'CLIENT', designation: 'Landowner', mobile: '98XXXXX202', email: 'kavita.rane@mail.com', active: true, projectIds: ['p2'] },
  { id: 'u7', name: 'Ar. Rohan Desai', role: 'ARCHITECT_TEAM', designation: 'Junior Architect', mobile: '98XXXXX105', email: 'rohan@pja.in', active: false },
];

// Outside professionals (recorded as parties, not app users in Phase 1)
export const PARTIES = [
  { id: 'pt1', name: 'Adv. S. Kulkarni', type: 'Lawyer' },
  { id: 'pt2', name: 'Er. Sameer Patil', type: 'Structural Engineer' },
  { id: 'pt3', name: 'Gaikwad Survey Agency', type: 'Surveyor' },
];

// Government bodies: directory records only, no login
export const AUTHORITIES = [
  { id: 'a1', name: 'Vasai-Virar City Municipal Corporation', short: 'VVCMC', portal: 'BPMS', portalUrl: 'https://bpms.maharashtra.gov.in' },
  { id: 'a2', name: 'Fire Department, VVCMC', short: 'Fire', portal: 'BPMS' },
  { id: 'a3', name: 'Maharashtra Pollution Control Board', short: 'MPCB', portal: 'MPCB portal' },
  { id: 'a4', name: 'Tree Authority, VVCMC', short: 'Tree', portal: 'Offline' },
  { id: 'a5', name: 'Airports Authority of India', short: 'AAI', portal: 'NOCAS' },
];

// ===========================================================================
// 3. PROJECTS
// ===========================================================================

export const PROJECTS = [
  {
    id: 'p1',
    projectCode: 'PJA-26-PLG-0042',
    name: 'Shree Industries – G+6 Industrial Building',
    type: 'Industrial',
    stage: 'Permissions',
    status: 'Active',
    address: 'Gat 112/2, Mouje Gokhivare, Vasai (E), Palghar',
    district: 'Palghar',
    taluka: 'Vasai',
    village: 'Gokhivare',
    planningAuthorityId: 'a1',
    landIds: { surveyNo: '', gatNo: '112/2', hissaNo: '', ctsNo: '' },
    plotAreaSqm: 4050,
    builtUpSqm: 9800,
    floors: 7,
    heightM: 24,
    basements: 0,
    estimatedCost: 184000000,
    owners: [{ partyName: 'Shree Industries', sharePct: 100 }],
    developer: 'Shree Industries',
    structuralEngineer: 'Er. Sameer Patil',
    buildings: [{ id: 'b1', name: 'Main Building', wings: ['Wing A'] }],
    clientUserId: 'u5',
    leadArchitectId: 'u1',
    teamUserIds: ['u2', 'u3', 'u4'],
    registeredOn: '2026-08-05',
    expectedCommencement: '2027-01-15',
    expectedCompletion: '2028-03-31',
  },
  {
    id: 'p2',
    projectCode: 'PJA-26-PLG-0047',
    name: 'Rane Residency – G+4 Residential',
    type: 'Residential',
    stage: 'Documentation',
    status: 'Active',
    address: 'Survey 45/2, Naigaon (E), Palghar',
    district: 'Palghar',
    taluka: 'Vasai',
    village: 'Naigaon',
    planningAuthorityId: 'a1',
    landIds: { surveyNo: '45/2', gatNo: '', hissaNo: '1', ctsNo: '' },
    plotAreaSqm: 1250,
    builtUpSqm: 2980,
    floors: 5,
    heightM: 15.6,
    basements: 0,
    estimatedCost: 62000000,
    owners: [{ partyName: 'Mrs. Kavita Rane', sharePct: 100 }],
    developer: 'Rane Developers',
    structuralEngineer: 'Er. Sameer Patil',
    buildings: [{ id: 'b2', name: 'Building A', wings: [] }],
    clientUserId: 'u6',
    leadArchitectId: 'u1',
    teamUserIds: ['u2', 'u4'],
    registeredOn: '2026-10-28',
    expectedCommencement: '2027-06-01',
    expectedCompletion: '2028-12-31',
  },
  {
    id: 'p3',
    projectCode: 'PJA-26-PLG-0039',
    name: 'Green Residency – Wing A & B',
    type: 'Residential',
    stage: 'Design',
    status: 'Active',
    address: 'CTS 2211, Vasai (W), Palghar',
    district: 'Palghar',
    taluka: 'Vasai',
    village: 'Vasai',
    planningAuthorityId: 'a1',
    landIds: { surveyNo: '', gatNo: '', hissaNo: '', ctsNo: '2211' },
    plotAreaSqm: 2600,
    builtUpSqm: 7400,
    floors: 8,
    heightM: 24.5,
    basements: 1,
    estimatedCost: 145000000,
    owners: [{ partyName: 'Mr. Amit Shah', sharePct: 60 }, { partyName: 'Mrs. Neeta Shah', sharePct: 40 }],
    developer: 'Shah Constructions',
    structuralEngineer: 'Er. Sameer Patil',
    buildings: [{ id: 'b3', name: 'Green Residency', wings: ['Wing A', 'Wing B'] }],
    clientUserId: null,
    leadArchitectId: 'u1',
    teamUserIds: ['u2', 'u3'],
    registeredOn: '2026-06-12',
    expectedCommencement: '2027-03-01',
    expectedCompletion: '2029-02-28',
  },
  {
    id: 'p4',
    projectCode: 'PJA-25-PLG-0018',
    name: 'Om Tower – Commercial',
    type: 'Commercial',
    stage: 'Construction',
    status: 'Active',
    address: 'Survey 88/4, Virar (W), Palghar',
    district: 'Palghar',
    taluka: 'Vasai',
    village: 'Virar',
    planningAuthorityId: 'a1',
    landIds: { surveyNo: '88/4', gatNo: '', hissaNo: '', ctsNo: '' },
    plotAreaSqm: 1800,
    builtUpSqm: 5200,
    floors: 6,
    heightM: 21,
    basements: 1,
    estimatedCost: 98000000,
    owners: [{ partyName: 'Om Developers', sharePct: 100 }],
    developer: 'Om Developers',
    structuralEngineer: 'Er. Sameer Patil',
    buildings: [{ id: 'b4', name: 'Om Tower', wings: [] }],
    clientUserId: null,
    leadArchitectId: 'u1',
    teamUserIds: ['u3'],
    registeredOn: '2025-09-02',
    expectedCommencement: '2026-04-10',
    expectedCompletion: '2027-10-31',
  },
];

// ===========================================================================
// 4. LAND DOCUMENTS (one record per checklist item per project)
// ===========================================================================

// Helper to build a record from the template quickly
const doc = (projectId, code, data) => {
  const t = LAND_DOC_TEMPLATE.find((x) => x.code === code);
  return {
    id: `${projectId}-${code}`,
    projectId,
    code,
    title: t.title,
    marathi: t.marathi,
    form: t.form,
    setsRequired: t.sets,
    critical: t.critical,
    lawyerOnly: !!t.lawyerOnly,
    folder: t.folder,
    setsReceived: 0,
    status: 'Pending from Client',
    provenance: null,
    files: [],
    receivedOn: null,
    verifiedBy: null,
    verifiedOn: null,
    verificationMethod: null,
    remarks: '',
    ...data,
  };
};

export const LAND_DOCUMENTS = [
  // ---------- p1: PJA-26-PLG-0042 (readiness about 78%) ----------
  doc('p1', 'D01', { status: 'Verified', setsReceived: 2, provenance: 'CLIENT', receivedOn: '2026-08-08', verifiedBy: 'Sneha Naik', verifiedOn: '2026-08-10', verificationMethod: 'Visual', files: [{ name: 'Aadhaar_PAN_Shah.pdf', version: 1, uploadedOn: '2026-08-08', uploadedBy: 'Shree Industries' }] }),
  doc('p1', 'D02', { status: 'Received', setsReceived: 0, provenance: 'CLIENT', receivedOn: '2026-08-20', remarks: '14 stamp papers received in office' }),
  doc('p1', 'D03', { status: 'Verified', setsReceived: 2, provenance: 'ENTERED', receivedOn: '2026-08-12', verifiedBy: 'Ar. Madhura Patil', verifiedOn: '2026-08-12', verificationMethod: 'Visual', files: [{ name: 'Site_Photos_Gat112.zip', version: 1, uploadedOn: '2026-08-12', uploadedBy: 'Ar. Madhura Patil' }] }),
  doc('p1', 'D04', { status: 'Verified', setsReceived: 2, provenance: 'CERTIFIED', receivedOn: '2026-09-02', verifiedBy: 'Ar. Madhura Patil', verifiedOn: '2026-09-04', verificationMethod: 'Visual', remarks: 'Area difference vs 7/12 explained by surveyor', files: [{ name: 'Level_Survey_Gat112.pdf', version: 1, uploadedOn: '2026-09-02', uploadedBy: 'Gaikwad Survey Agency' }, { name: 'Level_Survey_Gat112.dwg', version: 1, uploadedOn: '2026-09-02', uploadedBy: 'Gaikwad Survey Agency' }] }),
  doc('p1', 'D05', { status: 'Verified', setsReceived: 2, provenance: 'CLIENT', receivedOn: '2026-08-09', verifiedBy: 'Sneha Naik', verifiedOn: '2026-08-11', verificationMethod: 'Portal check', verificationNo: '2726 1104 5582 0091', files: [{ name: '7-12_Gat112.pdf', version: 1, uploadedOn: '2026-08-09', uploadedBy: 'Shree Industries' }] }),
  doc('p1', 'D06', { status: 'Verified', setsReceived: 2, provenance: 'CLIENT', receivedOn: '2026-08-09', verifiedBy: 'Sneha Naik', verifiedOn: '2026-08-11', verificationMethod: 'Portal check', files: [{ name: '8A_Gat112.pdf', version: 1, uploadedOn: '2026-08-09', uploadedBy: 'Shree Industries' }] }),
  doc('p1', 'D07', { status: 'Under Verification', setsReceived: 1, provenance: 'CLIENT', receivedOn: '2026-08-14', remarks: 'Mutation 4521 referenced but not uploaded', files: [{ name: 'Ferfar_Gat112.pdf', version: 1, uploadedOn: '2026-08-14', uploadedBy: 'Shree Industries' }] }),
  doc('p1', 'D08', { status: 'Not Required', remarks: 'No sub-division — approved by Lead Architect' }),
  doc('p1', 'D09', { status: 'Verified', setsReceived: 1, provenance: 'CLIENT', receivedOn: '2026-08-18', verifiedBy: 'Ar. Madhura Patil', verifiedOn: '2026-08-20', verificationMethod: 'Visual', files: [{ name: 'TILR_Gat112.pdf', version: 1, uploadedOn: '2026-08-18', uploadedBy: 'Shree Industries' }] }),
  doc('p1', 'D10', { status: 'Received', setsReceived: 1, provenance: 'CLIENT', receivedOn: '2026-08-18', files: [{ name: 'Gatbook_112.pdf', version: 1, uploadedOn: '2026-08-18', uploadedBy: 'Shree Industries' }] }),
  doc('p1', 'D11', {
    status: 'Correction Required', setsReceived: 1, provenance: 'CLIENT', receivedOn: '2026-08-22',
    remarks: 'Years 1968–1971 missing',
    missingYears: [1968, 1969, 1970, 1971],
    files: [{ name: 'Pikpahani_1952-2025.pdf', version: 1, uploadedOn: '2026-08-22', uploadedBy: 'Shree Industries' }],
  }),
  doc('p1', 'D12', { status: 'Pending from Client' }),
  doc('p1', 'D13', { status: 'Verified', setsReceived: 2, provenance: 'ISSUED', receivedOn: '2026-08-25', verifiedBy: 'Ar. Madhura Patil', verifiedOn: '2026-08-27', verificationMethod: 'Visual', files: [{ name: 'NA_Order_Gat112.pdf', version: 1, uploadedOn: '2026-08-25', uploadedBy: 'Sneha Naik' }] }),
  doc('p1', 'D14', { status: 'Verified', setsReceived: 2, provenance: 'CERTIFIED', receivedOn: '2026-09-10', verifiedBy: 'Adv. S. Kulkarni', verifiedOn: '2026-09-12', verificationMethod: 'Lawyer', remarks: 'Public notice in Times of India on 14-09-2026; objection period 15 days', files: [{ name: 'Title_Search_1952-2025.pdf', version: 1, uploadedOn: '2026-09-10', uploadedBy: 'Adv. S. Kulkarni' }] }),
  doc('p1', 'D15', { status: 'Verified', setsReceived: 2, provenance: 'CERTIFIED', receivedOn: '2026-10-02', verifiedBy: 'Adv. S. Kulkarni', verifiedOn: '2026-10-02', verificationMethod: 'Lawyer', files: [{ name: 'No_Claim_Certificate.pdf', version: 1, uploadedOn: '2026-10-02', uploadedBy: 'Adv. S. Kulkarni' }] }),

  // ---------- p2: PJA-26-PLG-0047 (just started) ----------
  doc('p2', 'D01', { status: 'Received', setsReceived: 1, provenance: 'CLIENT', receivedOn: '2026-11-02', files: [{ name: 'Aadhaar_PAN_Rane.pdf', version: 1, uploadedOn: '2026-11-02', uploadedBy: 'Mrs. Kavita Rane' }] }),
  doc('p2', 'D02', { status: 'Pending from Client' }),
  doc('p2', 'D03', { status: 'Received', setsReceived: 2, provenance: 'ENTERED', receivedOn: '2026-11-04' }),
  doc('p2', 'D04', { status: 'Pending from Client' }),
  doc('p2', 'D05', { status: 'Under Verification', setsReceived: 2, provenance: 'CLIENT', receivedOn: '2026-11-05', files: [{ name: '7-12_S45-2.pdf', version: 1, uploadedOn: '2026-11-05', uploadedBy: 'Mrs. Kavita Rane' }] }),
  doc('p2', 'D06', { status: 'Pending from Client' }),
  doc('p2', 'D07', { status: 'Pending from Client' }),
  doc('p2', 'D08', { status: 'Pending from Client' }),
  doc('p2', 'D09', { status: 'Pending from Client' }),
  doc('p2', 'D10', { status: 'Pending from Client' }),
  doc('p2', 'D11', { status: 'Pending from Client' }),
  doc('p2', 'D12', { status: 'Pending from Client' }),
  doc('p2', 'D13', { status: 'Pending from Client' }),
  doc('p2', 'D14', { status: 'Pending from Client' }),
  doc('p2', 'D15', { status: 'Pending from Client' }),

  // ---------- p3: PJA-26-PLG-0039 (in design — all land documents verified) ----------
  ...LAND_DOC_TEMPLATE.map((t) =>
    doc('p3', t.code, t.conditional
      ? { status: 'Not Required', remarks: 'Not applicable to this plot' }
      : { status: 'Verified', setsReceived: t.sets, provenance: 'CLIENT', receivedOn: '2026-06-20', verifiedBy: t.lawyerOnly ? 'Adv. S. Kulkarni' : 'Sneha Naik', verifiedOn: '2026-07-05', verificationMethod: t.lawyerOnly ? 'Lawyer' : 'Visual' }),
  ),

  // ---------- p4: PJA-25-PLG-0018 (in construction — approved for further processing) ----------
  ...LAND_DOC_TEMPLATE.map((t) =>
    doc('p4', t.code, t.conditional
      ? { status: 'Not Required', remarks: 'Not applicable to this plot' }
      : { status: 'Approved for Further Processing', setsReceived: t.sets, provenance: 'CLIENT', receivedOn: '2025-09-15', verifiedBy: t.lawyerOnly ? 'Adv. S. Kulkarni' : 'Sneha Naik', verifiedOn: '2025-10-01', verificationMethod: t.lawyerOnly ? 'Lawyer' : 'Visual' }),
  ),
];

// Cross-document mismatches (raised by the system, resolved by a person)
export const DISCREPANCIES = [
  {
    id: 'dc1', projectId: 'p1', check: 'Area', severity: 'Critical', status: 'Resolved',
    details: '7/12 = 0.4050 ha; TILR = 0.3990 ha (1.5% difference)',
    resolution: 'Surveyor confirmed TILR area; difference due to road widening. Accepted with remark.',
    resolvedBy: 'Ar. Pritesh Jain', resolvedOn: '2026-09-05',
  },
  {
    id: 'dc2', projectId: 'p1', check: 'Mutation chain', severity: 'Standard', status: 'Open',
    details: 'Mutation 4521 referenced on 7/12 but not uploaded',
    resolution: '', resolvedBy: null, resolvedOn: null,
  },
];

// ===========================================================================
// 5. VAULT FILES (documents not already in the land checklist)
// ===========================================================================

export const VAULT_FILES = [
  { id: 'vf1', projectId: 'p1', folder: '05', name: 'AR-PL-001 Ground Floor Plan R3.pdf', version: 3, provenance: 'ENTERED', uploadedBy: 'Ar. Madhura Patil', uploadedOn: '2026-11-03', sizeKb: 3200 },
  { id: 'vf2', projectId: 'p1', folder: '05', name: 'AR-EL-001 Front Elevation R2.pdf', version: 2, provenance: 'ENTERED', uploadedBy: 'Ar. Madhura Patil', uploadedOn: '2026-10-05', sizeKb: 2100 },
  { id: 'vf3', projectId: 'p1', folder: '06', name: 'ST-GA-001 Foundation Layout R1.pdf', version: 1, provenance: 'CERTIFIED', uploadedBy: 'Er. Sameer Patil', uploadedOn: '2026-10-08', sizeKb: 4100 },
  { id: 'vf4', projectId: 'p1', folder: '08', name: 'BPMS Acknowledgement BP-2026-1234.pdf', version: 1, provenance: 'SUBMITTED', uploadedBy: 'Rahul Mhatre', uploadedOn: '2026-10-14', sizeKb: 180 },
  { id: 'vf5', projectId: 'p1', folder: '08', name: 'Fee Challan BP-2026-1234.pdf', version: 1, provenance: 'SUBMITTED', uploadedBy: 'Rahul Mhatre', uploadedOn: '2026-10-16', sizeKb: 95 },
  { id: 'vf6', projectId: 'p1', folder: '09', name: 'Zone Certificate ZC-2026-0881.pdf', version: 1, provenance: 'ISSUED', uploadedBy: 'Rahul Mhatre', uploadedOn: '2026-09-22', sizeKb: 240 },
  { id: 'vf7', projectId: 'p1', folder: '08', name: 'Query 1 Response – Parking Layout.pdf', version: 1, provenance: 'SUBMITTED', uploadedBy: 'Rahul Mhatre', uploadedOn: '2026-11-06', sizeKb: 860 },
  { id: 'vf8', projectId: 'p1', folder: '11', name: 'Architect Appointment Letter.pdf', version: 1, provenance: 'ENTERED', uploadedBy: 'Ar. Pritesh Jain', uploadedOn: '2026-08-05', sizeKb: 120 },
];

// ===========================================================================
// 6. PERMISSION APPLICATIONS (the permission tracker)
// ===========================================================================
// statusHistory: every change, with evidence where the rule needs it
// desks: where the file sits during Government Scrutiny (recorded by the team)
// queries: each query raised by an authority is its own record

export const APPLICATIONS = [
  {
    id: 'ap1', projectId: 'p1',
    permission: 'Zone Certificate / DP Remarks', stage: 'Pre', authorityId: 'a1',
    status: 'Approved', responsibleUserId: 'u3',
    govRefNo: 'ZC/2026/0881', submittedOn: '2026-09-02',
    approvedOn: '2026-09-21', orderNo: 'ZC-2026-0881', validTo: null,
    lastVerifiedOn: '2026-09-22', lastVerifiedBy: 'Rahul Mhatre',
    fee: 5000,
    statusHistory: [
      { to: 'Submitted', at: '2026-09-02', by: 'Rahul Mhatre', evidence: 'Acknowledgement ZC/2026/0881' },
      { to: 'Approved', at: '2026-09-22', by: 'Rahul Mhatre', confirmedBy: 'Ar. Pritesh Jain', evidence: 'Zone Certificate ZC-2026-0881 dated 21-09-2026' },
    ],
    desks: [],
    queries: [],
  },
  {
    id: 'ap2', projectId: 'p1',
    permission: 'Building Permission + Commencement Certificate', stage: 'Pre', authorityId: 'a1',
    status: 'Under Government Scrutiny', responsibleUserId: 'u3',
    govRefNo: 'BP/2026/1234', submittedOn: '2026-10-14',
    approvedOn: null, orderNo: null, validTo: null,
    lastVerifiedOn: '2026-11-25', lastVerifiedBy: 'Rahul Mhatre',
    fee: 1840000,
    currentDesk: 'ADTP',
    statusHistory: [
      { to: 'Ready for Submission', at: '2026-10-10', by: 'Ar. Madhura Patil', confirmedBy: 'Ar. Pritesh Jain' },
      { to: 'Submitted', at: '2026-10-14', by: 'Rahul Mhatre', evidence: 'BPMS acknowledgement BP/2026/1234' },
      { to: 'Under Government Scrutiny', at: '2026-10-15', by: 'Rahul Mhatre', evidence: 'Portal tracker' },
      { to: 'Query Raised', at: '2026-10-30', by: 'Rahul Mhatre', evidence: 'Query letter from ATP desk' },
      { to: 'Response Submitted', at: '2026-11-06', by: 'Rahul Mhatre', evidence: 'Response upload on BPMS' },
      { to: 'Under Government Scrutiny', at: '2026-11-08', by: 'Rahul Mhatre', evidence: 'Portal tracker' },
    ],
    desks: [
      { desk: 'JE', in: '2026-10-15', out: '2026-10-22', officer: 'Junior Engineer, Town Planning', remarks: 'Site visit done 20-10-2026', source: 'Portal tracker' },
      { desk: 'ATP', in: '2026-10-22', out: '2026-11-12', officer: 'Assistant Town Planner', remarks: 'Query 1 raised on parking layout', source: 'Letter' },
      { desk: 'ADTP', in: '2026-11-12', out: null, officer: 'Assistant Director of Town Planning', remarks: '', source: 'Office visit' },
    ],
    queries: [
      {
        id: 'q1', raisedOn: '2026-10-30', desk: 'ATP', category: 'Drawing',
        text: 'Revise parking layout — 6 car spaces short as per UDCPR table.',
        dueOn: '2026-11-09', owner: 'Ar. Madhura Patil',
        responseOn: '2026-11-06', response: 'Revised AR-PL-001 to R3 with 6 additional spaces in stilt.',
        linkedDrawing: 'AR-PL-001 R3', outcome: 'Accepted',
      },
    ],
  },
  {
    id: 'ap3', projectId: 'p1',
    permission: 'Fire NOC (Provisional)', stage: 'Pre', authorityId: 'a2',
    status: 'Query Raised', responsibleUserId: 'u3',
    govRefNo: 'FN/2026/0871', submittedOn: '2026-10-20',
    approvedOn: null, orderNo: null, validTo: null,
    lastVerifiedOn: '2026-11-12', lastVerifiedBy: 'Rahul Mhatre',
    fee: 125000,
    statusHistory: [
      { to: 'Submitted', at: '2026-10-20', by: 'Rahul Mhatre', evidence: 'Acknowledgement FN/2026/0871' },
      { to: 'Under Government Scrutiny', at: '2026-10-21', by: 'Rahul Mhatre', evidence: 'Portal tracker' },
      { to: 'Query Raised', at: '2026-11-08', by: 'Rahul Mhatre', evidence: 'Query letter' },
    ],
    desks: [],
    queries: [
      {
        id: 'q2', raisedOn: '2026-11-08', desk: 'Fire Officer', category: 'Drawing',
        text: 'Submit revised fire staircase width drawing.',
        dueOn: '2026-11-15', owner: 'Ar. Madhura Patil',
        responseOn: null, response: '', linkedDrawing: null, outcome: 'Open',
      },
    ],
  },
  {
    id: 'ap4', projectId: 'p1',
    permission: 'Consent to Establish', stage: 'Pre', authorityId: 'a3',
    status: 'Under Preparation', responsibleUserId: 'u2',
    govRefNo: null, submittedOn: null, approvedOn: null, orderNo: null, validTo: null,
    lastVerifiedOn: '2026-11-20', lastVerifiedBy: 'Ar. Madhura Patil',
    fee: null, statusHistory: [{ to: 'Under Preparation', at: '2026-11-01', by: 'Ar. Madhura Patil' }],
    desks: [], queries: [],
  },
  {
    id: 'ap5', projectId: 'p1',
    permission: 'Tree Authority Permission', stage: 'Pre', authorityId: 'a4',
    status: 'Ready for Submission', responsibleUserId: 'u3',
    govRefNo: null, submittedOn: null, approvedOn: null, orderNo: null, validTo: null,
    lastVerifiedOn: '2026-11-24', lastVerifiedBy: 'Rahul Mhatre',
    fee: 15000, statusHistory: [{ to: 'Ready for Submission', at: '2026-11-24', by: 'Rahul Mhatre', confirmedBy: 'Ar. Pritesh Jain' }],
    desks: [], queries: [],
  },
  {
    id: 'ap6', projectId: 'p1',
    permission: 'Height Clearance NOC', stage: 'Pre', authorityId: 'a5',
    status: 'Not Applicable', responsibleUserId: 'u3',
    notApplicableReason: 'Plot outside airport zone', approvedBy: 'Ar. Pritesh Jain',
    govRefNo: null, submittedOn: null, approvedOn: null, orderNo: null, validTo: null,
    lastVerifiedOn: '2026-09-01', lastVerifiedBy: 'Ar. Pritesh Jain',
    fee: null, statusHistory: [], desks: [], queries: [],
  },
  {
    id: 'ap7', projectId: 'p4',
    permission: 'Building Permission + Commencement Certificate', stage: 'Pre', authorityId: 'a1',
    status: 'Approved', responsibleUserId: 'u3',
    govRefNo: 'BP/2025/0877', submittedOn: '2025-12-02',
    approvedOn: '2026-03-28', orderNo: 'CC/2026/0410', validTo: '2027-03-27',
    lastVerifiedOn: '2026-04-02', lastVerifiedBy: 'Rahul Mhatre',
    fee: 920000,
    statusHistory: [
      { to: 'Submitted', at: '2025-12-02', by: 'Rahul Mhatre', evidence: 'BPMS acknowledgement BP/2025/0877' },
      { to: 'Approved', at: '2026-04-02', by: 'Rahul Mhatre', confirmedBy: 'Ar. Pritesh Jain', evidence: 'CC order CC/2026/0410 dated 28-03-2026' },
    ],
    desks: [
      { desk: 'JE', in: '2025-12-03', out: '2025-12-20', source: 'Portal tracker' },
      { desk: 'ATP', in: '2025-12-20', out: '2026-01-18', source: 'Portal tracker' },
      { desk: 'ADTP', in: '2026-01-18', out: '2026-02-14', source: 'Portal tracker' },
      { desk: 'DDTP', in: '2026-02-14', out: '2026-03-10', source: 'Letter' },
      { desk: 'Commissioner', in: '2026-03-10', out: '2026-03-28', source: 'Portal tracker' },
    ],
    queries: [],
  },
  {
    id: 'ap8', projectId: 'p4',
    permission: 'Fire NOC (Provisional)', stage: 'Pre', authorityId: 'a2',
    status: 'Renewal Due', responsibleUserId: 'u3',
    govRefNo: 'FN/2025/0412', submittedOn: '2025-11-20',
    approvedOn: '2026-01-05', orderNo: 'FNOC-2026-0099', validTo: '2026-12-20',
    lastVerifiedOn: '2026-11-10', lastVerifiedBy: 'Rahul Mhatre',
    fee: 85000, statusHistory: [], desks: [], queries: [],
  },
  {
    id: 'ap9', projectId: 'p3',
    permission: 'Building Permission + Commencement Certificate', stage: 'Pre', authorityId: 'a1',
    status: 'Document Collection', responsibleUserId: 'u2',
    govRefNo: null, submittedOn: null, approvedOn: null, orderNo: null, validTo: null,
    lastVerifiedOn: '2026-11-10', lastVerifiedBy: 'Ar. Madhura Patil',
    fee: null, statusHistory: [], desks: [], queries: [],
  },
];

// ===========================================================================
// 7. TIMELINE, NOTIFICATIONS, AUDIT
// ===========================================================================

export const TIMELINE = [
  { id: 't1', projectId: 'p1', at: '2026-11-25T11:20:00', by: 'Rahul Mhatre', module: 'Permissions', text: 'BP/2026/1234 still at ADTP desk — status re-verified on portal' },
  { id: 't2', projectId: 'p1', at: '2026-11-12T16:05:00', by: 'Rahul Mhatre', module: 'Permissions', text: 'BP/2026/1234 moved ATP → ADTP (source: letter)' },
  { id: 't3', projectId: 'p1', at: '2026-11-08T10:30:00', by: 'Rahul Mhatre', module: 'Permissions', text: 'Fire NOC FN/2026/0871: Query 2 raised — revised fire staircase drawing' },
  { id: 't4', projectId: 'p1', at: '2026-11-06T18:10:00', by: 'Rahul Mhatre', module: 'Permissions', text: 'Query 1 response submitted with AR-PL-001 R3' },
  { id: 't5', projectId: 'p1', at: '2026-10-14T12:00:00', by: 'Rahul Mhatre', module: 'Permissions', text: 'BPMS application BP/2026/1234 submitted — acknowledgement attached' },
  { id: 't6', projectId: 'p1', at: '2026-10-02T15:40:00', by: 'Adv. S. Kulkarni', module: 'Land', text: 'No Claim Certificate verified' },
  { id: 't7', projectId: 'p1', at: '2026-09-05T11:00:00', by: 'Ar. Pritesh Jain', module: 'Land', text: 'Area discrepancy (7/12 vs TILR) resolved with remark' },
  { id: 't8', projectId: 'p1', at: '2026-08-11T17:30:00', by: 'Sneha Naik', module: 'Land', text: '7/12 verified on Mahabhumi (2 sets received)' },
  { id: 't9', projectId: 'p1', at: '2026-08-05T10:00:00', by: 'Ar. Pritesh Jain', module: 'Registration', text: 'Project PJA-26-PLG-0042 registered and approved' },
  { id: 't10', projectId: 'p2', at: '2026-11-05T13:15:00', by: 'Mrs. Kavita Rane', module: 'Land', text: '7/12 uploaded from client portal' },
  { id: 't11', projectId: 'p2', at: '2026-10-28T10:30:00', by: 'Ar. Pritesh Jain', module: 'Registration', text: 'Project PJA-26-PLG-0047 registered — 15 documents requested from client' },
];

export const NOTIFICATIONS = [
  { id: 'n1', at: '2026-11-26T09:00:00', type: 'query', read: false, projectId: 'p1', text: 'Fire NOC query due in 0 days — upload revised fire staircase drawing', action: 'Open application', target: { screen: 'Application', id: 'ap3' } },
  { id: 'n2', at: '2026-11-25T09:00:00', type: 'expiry', read: false, projectId: 'p4', text: 'Fire NOC FNOC-2026-0099 expires on 20-12-2026 (23 days)', action: 'Start renewal', target: { screen: 'Application', id: 'ap8' } },
  { id: 'n3', at: '2026-11-24T09:00:00', type: 'document', read: false, projectId: 'p2', text: '12 land documents still pending from client (Rane Residency)', action: 'Send reminder', target: { screen: 'LandDocuments', id: 'p2' } },
  { id: 'n4', at: '2026-11-20T09:00:00', type: 'ready', read: true, projectId: 'p1', text: 'Tree Authority application is ready for submission', action: 'Open application', target: { screen: 'Application', id: 'ap5' } },
  { id: 'n5', at: '2026-11-12T16:05:00', type: 'desk', read: true, projectId: 'p1', text: 'BP/2026/1234 moved to ADTP desk', action: 'View desks', target: { screen: 'Application', id: 'ap2' } },
];

export const AUDIT_LOG = [
  { id: 'al1', at: '2026-11-25T11:20:00', actor: 'Rahul Mhatre', action: 'update', entity: 'Application BP/2026/1234', detail: 'Re-verified status on portal' },
  { id: 'al2', at: '2026-11-24T14:02:00', actor: 'Ar. Pritesh Jain', action: 'approve', entity: 'Application Tree Authority', detail: 'Confirmed Ready for Submission' },
  { id: 'al3', at: '2026-11-22T10:15:00', actor: 'Sneha Naik', action: 'download', entity: 'Document 7/12 extract (PJA-26-PLG-0042)', detail: 'Watermarked download' },
  { id: 'al4', at: '2026-11-12T16:05:00', actor: 'Rahul Mhatre', action: 'update', entity: 'Application BP/2026/1234', detail: 'Desk ATP → ADTP' },
  { id: 'al5', at: '2026-11-05T13:15:00', actor: 'Mrs. Kavita Rane', action: 'create', entity: 'Document 7/12 extract (PJA-26-PLG-0047)', detail: 'Uploaded from client portal' },
  { id: 'al6', at: '2026-10-28T10:30:00', actor: 'Ar. Pritesh Jain', action: 'create', entity: 'Project PJA-26-PLG-0047', detail: 'Registered and approved' },
];

// ===========================================================================
// 8. HELPERS (business rules used by many screens)
// ===========================================================================

export const TODAY = dayjs('2026-11-27'); // fixed "today" so the sample always looks the same
export const fmtDate = (d) => (d ? dayjs(d).format('DD-MM-YYYY') : '—');
export const fmtDateTime = (d) => (d ? dayjs(d).format('DD-MM-YYYY, hh:mm A') : '—');

// Indian number grouping: 18,40,000
export const fmtINR = (n) => (n == null ? '—' : `₹${Number(n).toLocaleString('en-IN')}`);

export const getProject = (id) => PROJECTS.find((p) => p.id === id);
export const getUser = (id) => USERS.find((u) => u.id === id);
export const getAuthority = (id) => AUTHORITIES.find((a) => a.id === id);
export const getLandDocs = (projectId) => LAND_DOCUMENTS.filter((d) => d.projectId === projectId);
export const getApplications = (projectId) => APPLICATIONS.filter((a) => a.projectId === projectId);
export const getApplication = (id) => APPLICATIONS.find((a) => a.id === id);
export const getDiscrepancies = (projectId) => DISCREPANCIES.filter((d) => d.projectId === projectId);
export const getVaultFiles = (projectId) => VAULT_FILES.filter((f) => f.projectId === projectId);
export const getTimeline = (projectId) => TIMELINE.filter((t) => t.projectId === projectId);

// Readiness % (SRS 7.5): critical weight 3, others 1.
// Verified / Approved = 1, Received / Under Verification = 0.5, else 0.
// Not Required items are left out. An open critical discrepancy caps it at 90%.
export function readiness(projectId) {
  const docs = getLandDocs(projectId).filter((d) => d.status !== 'Not Required');
  let total = 0;
  let got = 0;
  docs.forEach((d) => {
    const w = d.critical ? 3 : 1;
    let s = 0;
    if (['Verified', 'Approved for Further Processing'].includes(d.status)) s = 1;
    else if (['Received', 'Under Verification'].includes(d.status)) s = 0.5;
    total += w;
    got += w * s;
  });
  let pct = total ? Math.round((got / total) * 100) : 0;
  const openCritical = getDiscrepancies(projectId).some((x) => x.status === 'Open' && x.severity === 'Critical');
  if (openCritical) pct = Math.min(pct, 90);
  return pct;
}

// A status not re-checked for 7 days is "Unverified" (SRS FR-CORE-03).
// Only applies to open applications.
const CLOSED = ['Approved', 'Rejected', 'Withdrawn', 'Lapsed', 'Not Applicable', 'Draft'];
export const isUnverified = (app) =>
  !CLOSED.includes(app.status) && TODAY.diff(dayjs(app.lastVerifiedOn), 'day') > 7;

// Days the file has been on its current desk
export const daysAtDesk = (app) => {
  const open = (app.desks ?? []).find((d) => !d.out);
  return open ? TODAY.diff(dayjs(open.in), 'day') : null;
};

// Days left until a date (negative = overdue)
export const daysUntil = (d) => (d ? dayjs(d).startOf('day').diff(TODAY.startOf('day'), 'day') : null);

// Expiry Stage Helper (SRS 9.7: alerts at 90, 60, 30, 7 days, or lapsed)
export const expiryStage = (app) => {
  if (!app.validTo) return null;
  const days = daysUntil(app.validTo);
  if (days == null) return null;
  if (days < 0) return 'lapsed';
  if (days <= 7) return 7;
  if (days <= 30) return 30;
  if (days <= 60) return 60;
  if (days <= 90) return 90;
  return null;
};

// Land Gate Status (SRS 7.7: 4 strict conditions)
export function landGateStatus(projectId) {
  const docs = getLandDocs(projectId);
  const criticalDocs = docs.filter((d) => d.critical && d.status !== 'Not Required');

  // 1. Critical items must be 100% verified / approved
  const criticalAllVerified = criticalDocs.length > 0 && criticalDocs.every((d) =>
    ['Verified', 'Approved for Further Processing'].includes(d.status)
  );

  // 2. Zero open critical discrepancies
  const openCriticalDisc = getDiscrepancies(projectId).filter(
    (d) => d.status === 'Open' && d.severity === 'Critical'
  );

  // 3. D15 No Claim Certificate Verified
  const d15 = docs.find((d) => d.code === 'D15');
  const d15Verified = d15 && ['Verified', 'Approved for Further Processing'].includes(d15.status);

  // 4. Lead Architect sign-off check
  const project = getProject(projectId);
  const leadSigned = !!project?.landGateSigned;

  const canSign = criticalAllVerified && openCriticalDisc.length === 0 && d15Verified;

  return {
    criticalAllVerified,
    openCriticalCount: openCriticalDisc.length,
    openCriticalDisc,
    d15Verified,
    leadSigned,
    canSign,
  };
}
