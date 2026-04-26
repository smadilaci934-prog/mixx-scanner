import { beforeEach, describe, expect, it } from 'vitest'
import { createProject, getProjects, saveProjects } from '../projectStorage'

describe('projectStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('creates project with trimmed fields and default nested data', () => {
    const project = createProject({
      clientName: '  Анна  ',
      clientPhone: '  +7 900 000-00-00  ',
      kitchenType: 'Линейная (прямая)',
      kitchenDesignStyle: 'Классика',
      wallSize1: ' 3200 мм ',
      wallSize2: ' 1800 мм ',
      managerComment: '  тест  ',
    })

    expect(project.clientName).toBe('Анна')
    expect(project.clientPhone).toBe('+7 900 000-00-00')
    expect(project.wallSize1).toBe('3200 мм')
    expect(project.wallSize2).toBe('1800 мм')
    expect(project.managerComment).toBe('тест')
    expect(project.kitchenDesignStyle).toBe('Классика')
    expect(project.materials).toEqual({})
    expect(project.equipmentItems).toEqual({})
    expect(project.fittingsItems).toEqual({})
    expect(project.kitchenPhoto).toBeNull()
    expect(project.generatedMoodboard).toBeNull()
    expect(typeof project.id).toBe('string')
    expect(project.id).toMatch(/[0-9a-f-]{36}/i)
    expect(typeof project.createdAt).toBe('string')
  })

  it('saves and reads projects from localStorage', () => {
    const projects = [{ id: '8a2ef3f9-df14-4a37-b63e-a31f2f3ad529', clientName: 'A' }]

    saveProjects(projects)

    expect(getProjects()).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: projects[0].id, clientName: 'A' }),
    ]))
  })

  it('returns empty array when localStorage has invalid JSON', () => {
    localStorage.setItem('kitchen-projects', '{broken json')

    expect(getProjects()).toEqual([])
  })
})
