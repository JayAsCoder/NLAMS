import { describe, expect, it } from 'vitest'
import { createSeedData } from '../data/seed'
import { applyWorkflowAction } from './workflow'

describe('workflow transitions', () => {
  it('completes an active stage, activates the next stage, and recalculates progress', () => {
    const project = createSeedData().projects[0]
    const activeIndex = project.workflow.findIndex(stage => stage.status === 'Active')
    const active = project.workflow[activeIndex]
    const result = applyWorkflowAction(project, active.id, 'approve', 'Evidence reviewed.', '2026-09-27T10:00:00.000Z')

    expect(result).not.toBeNull()
    expect(result?.project.workflow[activeIndex].status).toBe('Completed')
    expect(result?.project.workflow[activeIndex + 1].status).toBe('Active')
    expect(result?.project.currentStage).toBe(project.workflow[activeIndex + 1].name)
    expect(result?.project.progress).toBeGreaterThan(project.progress)
  })

  it('raises a traceable risk signal when a stage is sent back', () => {
    const project = createSeedData().projects[0]
    const active = project.workflow.find(stage => stage.status === 'Active')!
    const result = applyWorkflowAction(project, active.id, 'send-back', 'Missing authority approval.', '2026-09-27T10:00:00.000Z')

    expect(result?.newStatus).toBe('Blocked')
    expect(result?.project.riskScore).toBeGreaterThan(project.riskScore)
    expect(result?.project.workflow.find(stage => stage.id === active.id)?.comments).toContain('Missing authority approval.')
  })
})
