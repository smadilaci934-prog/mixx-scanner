import { buildMoodboardPrompt as buildPromptFromConfig } from './moodboardPromptBuilder'

export function collectProjectReferences(project) {
  const references = []

  if (project.kitchenPhoto?.imageUrl) {
    references.push({
      label: 'Кухня (оригинальное фото)',
      imageUrl: project.kitchenPhoto.imageUrl,
    })
  }

  const materialMap = [
    ['countertop', 'Столешница'],
    ['topKitchen', 'Верх кухни'],
    ['bottomKitchen', 'Низ кухни'],
    ['socle', 'Цоколь'],
    ['sink', 'Мойка'],
    ['handlesOrGola', 'Ручки / Gola'],
    ['appliances', 'Техника'],
  ]

  materialMap.forEach(([key, title]) => {
    const material = project.materials?.[key]

    if (material?.imageUrl) {
      references.push({
        label: title,
        imageUrl: material.imageUrl,
      })
    }
  })

  return references
}

export function buildMoodboardPrompt(project) {
  return buildPromptFromConfig(project)
}

function getApiErrorMessage(status, data) {
  const apiMessage = data?.error?.message || data?.message

  if (apiMessage) {
    return `Ошибка API (${status}): ${apiMessage}`
  }

  return `Ошибка API (${status})`
}

export async function generateMoodboardImage(project) {
  const prompt = buildMoodboardPrompt(project)
  const references = collectProjectReferences(project)

  const customApiUrl = import.meta.env.VITE_MOODBOARD_API_URL
  const customApiKey = import.meta.env.VITE_MOODBOARD_API_KEY

  if (customApiUrl) {
    const customResponse = await fetch(customApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customApiKey ? { Authorization: `Bearer ${customApiKey}` } : {}),
      },
      body: JSON.stringify({
        prompt,
        references,
        projectInfo: {
          clientName: project.clientName,
          kitchenType: project.kitchenType,
          kitchenDesignStyle: project.kitchenDesignStyle,
          wallSize1: project.wallSize1,
          wallSize2: project.wallSize2,
          equipmentItems: project.equipmentItems || {},
          fittingsItems: project.fittingsItems || {},
        },
      }),
    })

    const customData = await customResponse.json()

    if (!customResponse.ok) {
      throw new Error(getApiErrorMessage(customResponse.status, customData))
    }

    if (customData.imageUrl) {
      return {
        imageUrl: customData.imageUrl,
        prompt,
        referencesCount: references.length,
      }
    }

    if (customData.b64_json) {
      return {
        imageUrl: `data:image/png;base64,${customData.b64_json}`,
        prompt,
        referencesCount: references.length,
      }
    }

    throw new Error('API вернул ответ без изображения')
  }

  const openAiApiKey = import.meta.env.VITE_OPENAI_API_KEY
  const modelName = import.meta.env.VITE_IMAGE_MODEL || 'gpt-image-1'

  if (!openAiApiKey) {
    throw new Error('Не найден VITE_OPENAI_API_KEY в .env')
  }

  const response = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openAiApiKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      prompt,
      size: '1536x1024',
      quality: 'high',
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(getApiErrorMessage(response.status, data))
  }

  const b64Image = data?.data?.[0]?.b64_json

  if (!b64Image) {
    throw new Error('API вернул ответ без b64_json')
  }

  return {
    imageUrl: `data:image/png;base64,${b64Image}`,
    prompt,
    referencesCount: references.length,
  }
}
