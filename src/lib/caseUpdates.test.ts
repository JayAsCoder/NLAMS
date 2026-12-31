import { describe, expect, it } from 'vitest'
import { createSeedData } from '../data/seed'
import { applyCompensationPayment, completeRRRecord } from './caseUpdates'

describe('case updates', () => {
  it('caps compensation at the approved amount and records payment metadata', () => {
    const record = createSeedData().compensation[0]
    const updated = applyCompensationPayment(record, record.approved + 1000, '2026-09-27T10:00:00.000Z')

    expect(updated.paid).toBe(record.approved)
    expect(updated.status).toBe('Paid')
    expect(updated.paymentDate).toBe('2026-09-27T10:00:00.000Z')
    expect(updated.paymentRef).toMatch(/^DEMO-UTR-/)
  })

  it('marks an R&R milestone complete without making an entitlement decision', () => {
    const record = createSeedData().rr.find(item => item.completion < 100)!
    const updated = completeRRRecord(record)

    expect(updated.completion).toBe(100)
    expect(updated.relocation).toBe('Completed')
    expect(updated.paymentStatus).toBe('Paid')
  })
})
