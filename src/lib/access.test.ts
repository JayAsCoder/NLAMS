import { describe, expect, it } from 'vitest'
import { createSeedData, demoUsers } from '../data/seed'
import { canAccessRoute, canCreateProject, canUpdateCompensation, scopeDataForUser } from './access'

describe('demo RBAC', () => {
  it('limits a district officer to assigned district projects', () => {
    const data = createSeedData()
    const districtOfficer = demoUsers.find(user => user.role === 'District Officer')!
    const scoped = scopeDataForUser(data, districtOfficer)

    expect(scoped.projects.length).toBeGreaterThan(0)
    expect(scoped.projects.every(project => project.state === 'Gujarat' && project.district === 'Ahmedabad')).toBe(true)
    expect(canUpdateCompensation(districtOfficer)).toBe(false)
  })

  it('keeps public data separate from protected case records', () => {
    const data = createSeedData()
    const publicUser = demoUsers.find(user => user.role === 'Citizen/Public Viewer')!
    const scoped = scopeDataForUser(data, publicUser)

    expect(scoped.documents).toEqual([])
    expect(scoped.compensation).toEqual([])
    expect(scoped.rr).toEqual([])
    expect(scoped.projects.every(project => project.compensationPaid === 0)).toBe(true)
    expect(canAccessRoute(publicUser, '/compensation')).toBe(false)
    expect(canCreateProject(publicUser)).toBe(false)
  })
})
