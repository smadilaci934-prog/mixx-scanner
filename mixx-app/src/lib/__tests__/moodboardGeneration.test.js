import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  buildMoodboardPrompt,
  collectProjectReferences,
  generateMoodboardImage,
} from '../moodboardGeneration'

function makeProject() {
  return {
    id: 42,
    clientName: 'Тест',
    kitchenType: 'Линейная (прямая)',
    kitchenDesignStyle: 'Современные',
    wallSize1: '3200',
    wallSize2: '1800',
    managerComment: 'Комментарий',
    kitchenPhoto: { imageUrl: 'data:image/png;base64,kitchen' },
    materials: {
      countertop: { imageUrl: 'data:image/png;base64,countertop', materialName: 'Дуб', sourceType: 'price' },
      sink: { imageUrl: 'data:image/png;base64,sink', materialName: 'Sink', sourceType: 'gallery' },
    },
  }
}

describe('moodboardGeneration', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('collects kitchen and material references', () => {
    const references = collectProjectReferences(makeProject())

    expect(references.map((item) => item.label)).toEqual([
      'Кухня (оригинальное фото)',
      'Столешница',
      'Мойка',
    ])
  })

  it('builds prompt with fixed grid instructions and project data', () => {
    const prompt = buildMoodboardPrompt(makeProject())

    expect(prompt).toContain('ABSOLUTE RULE:')
    expect(prompt).toContain('DO NOT CHANGE LAYOUT')
    expect(prompt).toContain('[ HERO MATERIAL ] [ FINAL KITCHEN ]')
    expect(prompt).toContain('Kitchen design style: Современные')
    expect(prompt).toContain('Countertop (Hero Material): Дуб')
  })

  it('calls custom API and returns imageUrl', async () => {
    vi.stubEnv('VITE_MOODBOARD_API_URL', 'https://example.com/generate')
    vi.stubEnv('VITE_MOODBOARD_API_KEY', 'secret')

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ imageUrl: 'https://cdn.example.com/result.png' }),
    })

    const result = await generateMoodboardImage(makeProject())

    expect(result.imageUrl).toBe('https://cdn.example.com/result.png')
    expect(result.referencesCount).toBe(3)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
