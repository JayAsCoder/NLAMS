import type { CompensationRecord, RRRecord } from '../types'

export function applyCompensationPayment(record: CompensationRecord, requestedPaid: number, now = new Date().toISOString()): CompensationRecord {
  const paid = Math.min(Math.max(0, requestedPaid), record.approved)
  const status: CompensationRecord['status'] = paid >= record.approved ? 'Paid' : paid > 0 ? 'Part paid' : 'Pending'
  return {
    ...record,
    paid,
    status,
    paymentDate: paid ? now : undefined,
    paymentRef: paid ? `DEMO-UTR-${now.replace(/\D/g, '').slice(-6)}` : undefined,
  }
}

export function completeRRRecord(record: RRRecord): RRRecord {
  return { ...record, awardStatus: 'Approved', paymentStatus: 'Paid', relocation: 'Completed', completion: 100 }
}
