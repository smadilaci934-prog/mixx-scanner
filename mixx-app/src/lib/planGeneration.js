import { collectProjectReferences } from './moodboardGeneration'
import {
  buildKitchenCollagePrompt,
  buildMeasuredPlanPrompt,
  buildTechnicalDrawingPrompt,
} from './planPromptBuilder'

export const PLAN_DRAWING_STYLE_REFERENCE_PATH = '/examples/plan-drawing-style-example.jpg'

function getApiErrorMessage(status, data) {
  const apiMessage = data?.error?.message || data?.message

  if (apiMessage) {
    return `Ошибка API (${status}): ${apiMessage}`
  }

  return `Ошибка API (${status})`
}

function ensureMoodboard(project) {
  if (!project.generatedMoodboard?.imageUrl) {
    throw new Error('Сначала соберите мудборд этого проекта, затем запускайте генерацию плана')
  }
}

function getPlanSourceImages(project) {
  if (Array.isArray(project.planSourceImages) && project.planSourceImages.length > 0) {
    return project.planSourceImages.filter((image) => Boolean(image?.imageUrl))
  }

  if (project.planSourceImage?.imageUrl) {
    return [project.planSourceImage]
  }

  return []
}

export function getPlanGenerationRequirements(project) {
  const managerReferences = collectProjectReferences(project)
  const hasMoodboard = Boolean(project.generatedMoodboard?.imageUrl)
  const planSourceImages = getPlanSourceImages(project)
  const hasPlanSourceImage = planSourceImages.length > 0
  const hasManagerReferences = managerReferences.length > 0

  return {
    hasMoodboard,
    hasPlanSourceImage,
    planSourceImagesCount: planSourceImages.length,
    hasManagerReferences,
    managerReferencesCount: managerReferences.length,
    isReady: hasMoodboard && hasPlanSourceImage && hasManagerReferences,
  }
}

function ensurePlanGenerationInputs(project) {
  const requirements = getPlanGenerationRequirements(project)
  const missing = []

  if (!requirements.hasMoodboard) {
    missing.push('мудборд проекта')
  }

  if (!requirements.hasPlanSourceImage) {
    missing.push('план помещения')
  }

  if (!requirements.hasManagerReferences) {
    missing.push('референсы менеджера (материалы или фото кухни)')
  }

  if (missing.length > 0) {
    throw new Error(`Недостаточно данных для генерации: ${missing.join(', ')}`)
  }
}

function getPlanDrawingStyleReferenceUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return new URL(PLAN_DRAWING_STYLE_REFERENCE_PATH, window.location.origin).toString()
  }

  return PLAN_DRAWING_STYLE_REFERENCE_PATH
}

function buildReferences(project, includeDrawingStyleReference = false) {
  const references = [...collectProjectReferences(project)]
  const planSourceImages = getPlanSourceImages(project)

  for (let index = planSourceImages.length - 1; index >= 0; index -= 1) {
    const planSourceImage = planSourceImages[index]
    references.unshift({
      label: planSourceImages.length === 1 ? 'План помещения' : `План помещения ${index + 1}`,
      imageUrl: planSourceImage.imageUrl,
    })
  }

  if (project.generatedMoodboard?.imageUrl) {
    references.unshift({
      label: 'Готовый мудборд',
      imageUrl: project.generatedMoodboard.imageUrl,
    })
  }

  if (includeDrawingStyleReference) {
    references.unshift({
      label: 'Эталон стиля чертежа (только стиль, без копирования размеров и мебели)',
      imageUrl: getPlanDrawingStyleReferenceUrl(),
    })
  }

  return references
}

async function callImageApi(prompt, references) {
  const customApiUrl = import.meta.env.VITE_MOODBOARD_API_URL
  const customApiKey = import.meta.env.VITE_MOODBOARD_API_KEY

  if (!customApiUrl) {
    throw new Error('Не найден VITE_MOODBOARD_API_URL в .env')
  }

  const response = await fetch(customApiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(customApiKey ? { Authorization: `Bearer ${customApiKey}` } : {}),
    },
    body: JSON.stringify({
      prompt,
      references,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(getApiErrorMessage(response.status, data))
  }

  if (data.imageUrl) {
    return data.imageUrl
  }

  if (data.b64_json) {
    return `data:image/png;base64,${data.b64_json}`
  }

  throw new Error('API вернул ответ без изображения')
}

export async function generatePlanCollage(project) {
  ensureMoodboard(project)
  ensurePlanGenerationInputs(project)

  const prompt = buildKitchenCollagePrompt(project)
  const references = buildReferences(project, false)
  const imageUrl = await callImageApi(prompt, references)

  return {
    imageUrl,
    prompt,
    referencesCount: references.length,
  }
}

export async function generateMeasuredPlan(project) {
  ensureMoodboard(project)
  ensurePlanGenerationInputs(project)

  const prompt = buildMeasuredPlanPrompt(project)
  const references = buildReferences(project, true)
  const imageUrl = await callImageApi(prompt, references)

  return {
    imageUrl,
    prompt,
    referencesCount: references.length,
  }
}

export async function generateTechnicalDrawing(project) {
  ensureMoodboard(project)
  ensurePlanGenerationInputs(project)

  const prompt = buildTechnicalDrawingPrompt(project)
  const references = buildReferences(project, true)
  const imageUrl = await callImageApi(prompt, references)

  return {
    imageUrl,
    prompt,
    referencesCount: references.length,
  }
}
