import type { AppData, AuditEvent, CompensationRecord, DocumentItem, FieldVerification, NotificationItem, Parcel, Project, Role, RRRecord, WorkflowStage } from '../types'
import { riskFromScore } from '../lib/format'

const today = new Date('2026-09-27T09:30:00')
const iso = (offset: number) => new Date(today.getTime() + offset * 86400000).toISOString()

const roles: Role[] = ['National Administrator', 'State Officer', 'District Officer', 'Land Requiring Body', 'Field Officer', 'R&R Officer', 'Finance Officer', 'Auditor']
const projectSpecs = [
  ['National Corridor Expansion — Demo Project', 'Gujarat', 'Ahmedabad', 'National Highways Development Agency', 4280, 3040, 146, 52, 820000000, 710000000, 670000000, 109, 68, 74, 18, 'Award', 'High'],
  ['Western Freight Link — Demo', 'Maharashtra', 'Pune', 'Western Freight Corporation', 3860, 2950, 127, 44, 690000000, 604000000, 562000000, 89, 59, 68, 6, 'Compensation', 'High'],
  ['Desert Solar Transmission — Demo', 'Rajasthan', 'Jodhpur', 'National Green Grid Authority', 5420, 4540, 84, 23, 435000000, 401000000, 388000000, 76, 32, 38, 0, 'Possession', 'Medium'],
  ['Bengaluru Outer Mobility Ring — Demo', 'Karnataka', 'Bengaluru Urban', 'Karnataka Mobility Corporation', 2210, 1010, 191, 77, 910000000, 702000000, 514000000, 83, 52, 81, 31, 'Objection Review', 'Critical'],
  ['Ganga Riverfront Resilience — Demo', 'Uttar Pradesh', 'Prayagraj', 'National Water Infrastructure Board', 1790, 980, 98, 29, 302000000, 220000000, 174000000, 62, 21, 66, 14, 'Declaration', 'High'],
  ['Coastal Connectivity Link — Demo', 'Gujarat', 'Surat', 'Coastal Infrastructure Agency', 3150, 2630, 115, 38, 515000000, 490000000, 446000000, 82, 43, 54, 0, 'R&R', 'Medium'],
  ['Deccan Industrial Freight Spur — Demo', 'Maharashtra', 'Nashik', 'Industrial Corridor Development Board', 2840, 1840, 112, 35, 488000000, 360000000, 290000000, 50, 18, 59, 9, 'Award', 'Medium'],
  ['Aravalli Water Security Pipeline — Demo', 'Rajasthan', 'Jaipur', 'Jal Suraksha Mission', 2350, 510, 76, 19, 275000000, 108000000, 54000000, 14, 4, 87, 46, 'Preliminary Notification', 'Critical'],
  ['Kaveri Logistics Park — Demo', 'Karnataka', 'Mysuru', 'Southern Logistics Authority', 1980, 1650, 68, 24, 330000000, 314000000, 288000000, 56, 27, 42, 0, 'Compensation', 'Medium'],
  ['Purvanchal Agri Processing Hub — Demo', 'Uttar Pradesh', 'Varanasi', 'Agri Infrastructure Development Agency', 2620, 2040, 91, 27, 360000000, 320000000, 287000000, 67, 30, 47, 2, 'R&R', 'Medium'],
  ['Sabarmati Rail Capacity Upgrade — Demo', 'Gujarat', 'Vadodara', 'Indian Rail Mobility Agency', 1650, 1400, 58, 16, 215000000, 205000000, 199000000, 47, 14, 25, 0, 'Possession', 'Low'],
  ['Mumbai Regional Water Grid — Demo', 'Maharashtra', 'Thane', 'Maharashtra Water Grid Ltd', 3460, 2740, 132, 45, 595000000, 557000000, 498000000, 91, 49, 53, 4, 'Payment', 'Medium'],
  ['Thar Renewable Energy Zone — Demo', 'Rajasthan', 'Bikaner', 'Renewable Energy Development Board', 4780, 4270, 62, 12, 290000000, 272000000, 265000000, 55, 14, 29, 0, 'Closure', 'Low'],
  ['Mysuru–Hubballi Expressway — Demo', 'Karnataka', 'Dharwad', 'National Highways Development Agency', 3310, 2180, 103, 33, 520000000, 411000000, 348000000, 59, 29, 64, 11, 'Award', 'High'],
  ['Bundelkhand Defence Logistics Node — Demo', 'Uttar Pradesh', 'Jhansi', 'Defence Infrastructure Organisation', 2140, 1520, 80, 26, 340000000, 302000000, 269000000, 61, 25, 41, 0, 'R&R', 'Medium'],
  ['Dholera Clean Industry Grid — Demo', 'Gujarat', 'Ahmedabad', 'Dholera Industrial Development Agency', 3960, 3540, 76, 21, 410000000, 397000000, 382000000, 72, 23, 34, 0, 'Possession', 'Medium'],
  ['Konkan Rail Safety Bypass — Demo', 'Maharashtra', 'Raigad', 'Indian Rail Mobility Agency', 1890, 960, 89, 28, 280000000, 173000000, 102000000, 24, 13, 72, 25, 'Objection Review', 'High'],
  ['Jaipur Urban Flood Mitigation — Demo', 'Rajasthan', 'Jaipur', 'Urban Resilience Mission', 1450, 870, 64, 15, 175000000, 139000000, 97000000, 31, 10, 69, 13, 'Declaration', 'High'],
  ['Tumakuru Electronics Manufacturing Cluster — Demo', 'Karnataka', 'Tumakuru', 'Electronics Manufacturing Agency', 2640, 2200, 71, 20, 365000000, 340000000, 327000000, 61, 18, 46, 0, 'Payment', 'Medium'],
  ['Ayodhya Regional Access Improvement — Demo', 'Uttar Pradesh', 'Ayodhya', 'State Roads Development Corporation', 2910, 1370, 118, 40, 450000000, 265000000, 181000000, 35, 23, 78, 38, 'Preliminary Scrutiny', 'High'],
] as const

const stageNames = ['Project Proposal', 'Preliminary Scrutiny', 'Land Identification', 'SIA / Applicable Study', 'Preliminary Notification', 'Publication', 'Objection Period', 'Objection Review', 'Declaration', 'Award', 'Compensation', 'R&R', 'Payment', 'Possession', 'Closure']
const stageRole: Record<string, Role> = {
  'Project Proposal': 'Land Requiring Body', 'Preliminary Scrutiny': 'District Officer', 'Land Identification': 'District Officer', 'SIA / Applicable Study': 'State Officer', 'Preliminary Notification': 'State Officer', Publication: 'District Officer', 'Objection Period': 'District Officer', 'Objection Review': 'State Officer', Declaration: 'State Officer', Award: 'District Officer', Compensation: 'Finance Officer', 'R&R': 'R&R Officer', Payment: 'Finance Officer', Possession: 'District Officer', Closure: 'National Administrator'
}

const stageIndex = (name: string) => stageNames.indexOf(name)
function workflow(current: string, offset: number): WorkflowStage[] {
  const active = stageIndex(current)
  return stageNames.map((name, index) => ({
    id: `STG-${offset + 1}-${index + 1}`,
    name,
    order: index + 1,
    responsibleRole: stageRole[name],
    status: index < active ? 'Completed' : index === active ? 'Active' : 'Pending',
    startDate: index <= active ? iso(-120 + index * 7) : undefined,
    dueDate: iso(-120 + (index + 1) * 10),
    completedDate: index < active ? iso(-120 + (index + 1) * 7) : undefined,
    officer: index % 3 === 0 ? 'Priya Shah' : index % 3 === 1 ? 'Arun Mehta' : 'Kavita Rao',
    requiredDocuments: index === active ? ['Stage note', index > 3 ? 'Authority approval' : 'Project dossier'] : [],
    approvalRequired: ['Preliminary Scrutiny', 'Declaration', 'Award', 'Possession', 'Closure'].includes(name),
    comments: index === active ? ['Awaiting responsible officer action.'] : [],
  }))
}

function makeProjects(): Project[] {
  return projectSpecs.map((spec, index) => {
    const [name, state, district, agency, proposedHa, acquiredHa, families, displacedFamilies, assessed, approved, paid, rrCompleted, possession, riskScore, delayDays, currentStage] = spec
    const progress = Math.round((stageIndex(currentStage) / (stageNames.length - 1)) * 100)
    return {
      id: `ACQ-2026-${String(index + 17).padStart(4, '0')}`,
      name, state, district, agency, proposedHa, acquiredHa, notifiedHa: Math.min(proposedHa, acquiredHa + (index % 4 + 1) * 120), families, displacedFamilies,
      compensationAssessed: assessed, compensationApproved: approved, compensationPaid: paid, rrCompleted, possession, riskScore, delayDays,
      risk: riskFromScore(riskScore), currentStage, progress, type: index % 2 ? 'Infrastructure' : 'Public purpose',
      act: index % 3 ? 'RFCTLARR Act, 2013' : 'State Acquisition Framework — Demo',
      objective: `Secure traceable land acquisition for the ${name.replace(' — Demo Project', '').replace(' — Demo', '')} programme.`,
      status: delayDays > 25 ? 'Delayed' : delayDays > 0 ? 'Active' : 'On Track',
      createdAt: iso(-180 + index * 2), updatedAt: iso(-index), workflow: workflow(currentStage, index),
      blockers: riskScore > 70 ? ['Ownership mismatch on selected parcels', 'Required approval approaching deadline'] : riskScore > 45 ? ['Compensation reconciliation pending'] : ['No critical blocker identified'],
    }
  })
}

function makeParcels(projects: Project[]): Parcel[] {
  const villages = ['Navrangpura', 'Kheda', 'Sangvi', 'Bicholi', 'Kalyanpur', 'Bhadraj', 'Sanjay Nagar']
  return Array.from({ length: 140 }, (_, index) => {
    const project = projects[index % projects.length]
    const disputed = (index % 17 === 0 || (project.riskScore > 75 && index % 9 === 0))
    const status = disputed ? 'Disputed' : index % 5 === 0 ? 'Pending' : index % 3 === 0 ? 'In progress' : 'Acquired'
    const amount = 850000 + (index % 9) * 380000
    return {
      id: `PAR-${String(index + 1).padStart(5, '0')}`,
      ulpin: `DEMO-${project.state.slice(0, 2).toUpperCase()}-${String(index + 1001).padStart(6, '0')}`,
      surveyNumber: `${120 + (index % 70)}/${1 + (index % 4)}`,
      projectId: project.id, state: project.state, district: project.district, village: villages[index % villages.length],
      area: Number((0.48 + (index % 9) * 0.27).toFixed(2)), landUse: index % 3 ? 'Agricultural' : 'Mixed use',
      acquisitionPercent: status === 'Acquired' ? 100 : status === 'Disputed' ? 35 : status === 'In progress' ? 72 : 20,
      acquisitionStatus: status, fieldStatus: index % 13 === 0 ? 'Pending Sync' : disputed ? 'Failed' : index % 4 ? 'Verified' : 'Pending',
      compensation: amount, paid: status === 'Acquired' ? Math.round(amount * (index % 4 ? 1 : .78)) : Math.round(amount * .25),
      rrStatus: index % 5 === 0 ? 'Pending' : 'Completed', possession: status === 'Acquired' && index % 4 ? 'Completed' : 'Pending', dispute: disputed,
      risk: disputed ? 'High' : status === 'Pending' ? 'Medium' : 'Low', ownerReference: `Owner Ref • DEMO-${String(index + 1).padStart(4, '0')}`,
      x: 10 + (index * 17) % 76, y: 12 + (index * 29) % 69,
    }
  })
}

function makeDocuments(projects: Project[]): DocumentItem[] {
  const names = ['Project_Dossier', 'SIA_Report', 'Preliminary_Notification', 'Award_Register', 'Compensation_Schedule', 'Field_Inspection_Note']
  return Array.from({ length: 72 }, (_, index) => ({
    id: `DOC-${String(index + 1).padStart(5, '0')}`, projectId: projects[index % projects.length].id,
    name: `${names[index % names.length]}_v${index % 3 + 1}.pdf`, type: index % 2 ? 'PDF' : 'XLSX', version: index % 3 + 1,
    uploadedBy: index % 2 ? 'Priya Shah' : 'Arun Mehta', uploadedAt: iso(-index * 2),
    status: index % 11 === 0 ? 'Rejected' : index % 4 === 0 ? 'Under review' : 'Approved',
    stage: stageNames[Math.min(14, (index % 12) + 1)], size: `${1 + index % 9}.${index % 9} MB`, source: index % 7 ? 'Uploaded' : 'Mock Integration',
    versions: [{ version: 1, date: iso(-index * 3 - 7), by: 'Agency User', note: 'Initial submission' }, { version: index % 3 + 1, date: iso(-index * 2), by: index % 2 ? 'Priya Shah' : 'Arun Mehta', note: 'Updated for review' }],
  }))
}

function makeCompensation(projects: Project[], parcels: Parcel[]): CompensationRecord[] {
  return parcels.slice(0, 88).map((parcel, index) => {
    const assessed = parcel.compensation
    const paid = parcel.paid
    return { id: `CMP-${String(index + 1).padStart(5, '0')}`, projectId: parcel.projectId, parcelId: parcel.id, familyId: `FAM-DEMO-${String(index + 1).padStart(4, '0')}`,
      assessed, approved: Math.round(assessed * .93), paid, status: paid >= assessed ? 'Paid' : parcel.dispute ? 'Disputed' : paid ? 'Part paid' : 'Pending',
      paymentDate: paid ? iso(-index) : undefined, paymentRef: paid ? `DEMO-UTR-${String(index + 1).padStart(6, '0')}` : undefined,
      reason: parcel.dispute ? 'Ownership verification pending' : paid < assessed ? 'Payment batch scheduled' : undefined }
  })
}

function makeRR(parcels: Parcel[]): RRRecord[] {
  return parcels.slice(0, 46).map((parcel, index) => ({
    id: `RR-${String(index + 1).padStart(5, '0')}`, projectId: parcel.projectId, parcelId: parcel.id, familyId: `FAM-DEMO-${String(index + 1).padStart(4, '0')}`,
    kind: index % 3 === 0 ? 'Displaced' : 'Affected', entitlement: index % 3 === 0 ? 'Relocation + housing support' : 'Livelihood support', awardStatus: index % 5 ? 'Approved' : 'Pending',
    paymentStatus: index % 4 ? 'Paid' : 'Pending', relocation: index % 4 ? 'Completed' : index % 2 ? 'In progress' : 'Not started', completion: index % 4 ? 100 : index % 2 ? 55 : 0,
  }))
}

function makeNotifications(projects: Project[]): NotificationItem[] {
  const messages = ['Approval required for Award stage', 'Milestone due within three days', 'Field verification has been assigned', 'Compensation batch remains pending', 'Ownership conflict requires verification', 'Document review completed']
  return Array.from({ length: 58 }, (_, index) => ({
    id: `NTF-${String(index + 1).padStart(5, '0')}`, projectId: projects[index % projects.length].id,
    title: messages[index % messages.length], message: `${projects[index % projects.length].id} — ${index % 3 === 0 ? 'please review and take the next recorded action.' : 'linked case information has been updated.'}`,
    type: index % 5 === 0 ? 'Alert' : index % 4 === 0 ? 'Assignment' : index % 3 === 0 ? 'Approval required' : 'Update',
    severity: index % 13 === 0 ? 'Critical' : index % 5 === 0 ? 'High' : index % 3 === 0 ? 'Medium' : 'Info', createdAt: iso(-index), read: index > 8,
  }))
}

function makeAudits(projects: Project[]): AuditEvent[] {
  const actions = ['Approved stage', 'Updated compensation status', 'Assigned field verification', 'Uploaded evidence', 'Generated MIS report', 'Reviewed objection', 'Updated R&R record']
  return Array.from({ length: 118 }, (_, index) => ({
    id: `AUD-${String(index + 1).padStart(6, '0')}`, user: index % 2 ? 'Priya Shah' : 'Arun Mehta', role: roles[index % roles.length], action: actions[index % actions.length],
    entity: index % 3 ? 'Project' : 'Parcel', entityId: index % 3 ? projects[index % projects.length].id : `PAR-${String(index % 100 + 1).padStart(5, '0')}`,
    timestamp: iso(-index / 3), oldStatus: 'Pending', newStatus: index % 2 ? 'In progress' : 'Completed', comment: 'Recorded in demo audit trail.',
  }))
}

function makeFieldVerifications(parcels: Parcel[]): FieldVerification[] {
  return parcels.slice(0, 58).map((parcel, index) => ({
    id: `FV-${String(index + 1).padStart(5, '0')}`, projectId: parcel.projectId, parcelId: parcel.id, officer: index % 2 ? 'Meera Patel' : 'Rohan Singh', timestamp: iso(-index),
    status: parcel.fieldStatus === 'Pending Sync' ? 'Pending Sync' : parcel.fieldStatus === 'Pending' ? 'Assigned' : 'Approved', result: parcel.dispute ? 'Boundary mismatch' : 'Verified',
    observation: parcel.dispute ? 'Boundary sketch differs from submitted record; officer review required.' : 'Boundary markers and submitted documentation verified.', gps: `23.${5000 + index}, 72.${5000 + index}`, photos: 2 + index % 4,
  }))
}

export function createSeedData(): AppData {
  const projects = makeProjects()
  const parcels = makeParcels(projects)
  return { projects, parcels, documents: makeDocuments(projects), compensation: makeCompensation(projects, parcels), rr: makeRR(parcels), notifications: makeNotifications(projects), audits: makeAudits(projects), fieldVerifications: makeFieldVerifications(parcels) }
}

export const demoUsers = [
  { id: 'usr-national', name: 'Ananya Iyer', email: 'national.admin@demo.gov.in', role: 'National Administrator' as Role },
  { id: 'usr-state', name: 'Ravi Desai', email: 'state.gujarat@demo.gov.in', role: 'State Officer' as Role, state: 'Gujarat' },
  { id: 'usr-district', name: 'Priya Shah', email: 'district.ahmedabad@demo.gov.in', role: 'District Officer' as Role, state: 'Gujarat', district: 'Ahmedabad' },
  { id: 'usr-agency', name: 'Arun Mehta', email: 'agency@demo.gov.in', role: 'Land Requiring Body' as Role, agency: 'National Highways Development Agency' },
  { id: 'usr-field', name: 'Meera Patel', email: 'field.officer@demo.gov.in', role: 'Field Officer' as Role, state: 'Gujarat' },
  { id: 'usr-rr', name: 'Kavita Rao', email: 'rr.officer@demo.gov.in', role: 'R&R Officer' as Role },
  { id: 'usr-finance', name: 'Farhan Khan', email: 'finance@demo.gov.in', role: 'Finance Officer' as Role },
  { id: 'usr-auditor', name: 'Sanjay Bose', email: 'auditor@demo.gov.in', role: 'Auditor' as Role },
  { id: 'usr-public', name: 'Public Information Viewer', email: 'public.viewer@demo.gov.in', role: 'Citizen/Public Viewer' as Role },
]
