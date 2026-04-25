import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'

dotenv.config({ path: '.env.server' })
dotenv.config()

const app = express()

const PORT = Number(process.env.MOODBOARD_SERVER_PORT || 3001)
const PROVIDER_API_URL =
  process.env.PROVIDER_API_URL ||
  process.env.ROUTERAI_API_URL ||
  'https://neuroapi.host/v1/images/generations'
const PROVIDER_API_KEY =
  process.env.PROVIDER_API_KEY ||
  process.env.ROUTERAI_API_KEY ||
  ''
const PROVIDER_MODEL =
  process.env.PROVIDER_MODEL ||
  process.env.ROUTERAI_MODEL ||
  'gemini-3-pro-image-preview'
const PROVIDER_IMAGE_SIZE = process.env.PROVIDER_IMAGE_SIZE || '1536x1024'
const PROVIDER_IMAGE_QUALITY = process.env.PROVIDER_IMAGE_QUALITY || 'low'
const PROVIDER_NAME = process.env.PROVIDER_NAME || 'provider'
const FRONTEND_BEARER_TOKEN = process.env.MOODBOARD_FRONTEND_TOKEN || ''
const CORS_ORIGIN = process.env.MOODBOARD_CORS_ORIGIN || '*'

app.use(cors({ origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((value) => value.trim()) }))
app.use(express.json({ limit: '20mb' }))

function getFrontendTokenFromHeader(headerValue) {
  if (!headerValue || !headerValue.startsWith('Bearer ')) {
    return ''
  }

  return headerValue.slice('Bearer '.length).trim()
}

function buildPromptWithReferences(prompt, references) {
  const referenceLabels = references
    .filter((reference) => reference?.imageUrl)
    .map((reference) => reference.label || 'image reference')

  if (referenceLabels.length === 0) {
    return prompt
  }

  return `${prompt}\n\nReference materials to consider: ${referenceLabels.join(', ')}`
}

function normalizeImageGenerationUrl(rawUrl) {
  if (!rawUrl) {
    return 'https://neuroapi.host/v1/images/generations'
  }

  if (rawUrl.endsWith('/chat/completions')) {
    return rawUrl.replace('/chat/completions', '/images/generations')
  }

  if (rawUrl.endsWith('/images/generations')) {
    return rawUrl
  }

  if (rawUrl.endsWith('/v1')) {
    return `${rawUrl}/images/generations`
  }

  return rawUrl
}

async function requestProviderImage(prompt, references) {
  const imageApiUrl = normalizeImageGenerationUrl(PROVIDER_API_URL)
  const mergedPrompt = buildPromptWithReferences(prompt, references)

  try {
    const response = await fetch(imageApiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${PROVIDER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: PROVIDER_MODEL,
        prompt: mergedPrompt,
        size: PROVIDER_IMAGE_SIZE,
        quality: PROVIDER_IMAGE_QUALITY,
      }),
    })

    const payload = await response.json().catch(() => ({}))

    return {
      ok: response.ok,
      status: response.status,
      payload,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'fetch failed'
    throw new Error(`Provider network error: ${message}`)
  }
}

function findImageInMessageContent(content) {
  if (!content) {
    return null
  }

  if (typeof content === 'string') {
    if (content.startsWith('data:image/')) {
      return { imageUrl: content }
    }

    const markdownImageMatch = content.match(/\((https?:\/\/[^\s)]+)\)/)
    if (markdownImageMatch?.[1]) {
      return { imageUrl: markdownImageMatch[1] }
    }

    const directUrlMatch = content.match(/https?:\/\/[^\s"']+/)
    if (directUrlMatch?.[0]) {
      return { imageUrl: directUrlMatch[0] }
    }

    return null
  }

  if (Array.isArray(content)) {
    for (const part of content) {
      if (typeof part === 'string') {
        const fromString = findImageInMessageContent(part)
        if (fromString) {
          return fromString
        }
        continue
      }

      const maybeUrl = part?.image_url?.url || part?.imageUrl || part?.url
      if (maybeUrl) {
        return { imageUrl: maybeUrl }
      }

      const maybeBase64 = part?.b64_json || part?.image_base64 || part?.base64 || part?.data
      if (maybeBase64) {
        return { b64_json: maybeBase64 }
      }

      if (part?.text) {
        const fromText = findImageInMessageContent(part.text)
        if (fromText) {
          return fromText
        }
      }
    }
  }

  return null
}

function extractImageFromProviderPayload(payload) {
  const imageData = payload?.data?.[0]

  if (imageData?.url) {
    return { imageUrl: imageData.url }
  }

  if (imageData?.b64_json) {
    return { b64_json: imageData.b64_json }
  }

  if (payload?.imageUrl) {
    return { imageUrl: payload.imageUrl }
  }

  if (payload?.b64_json) {
    return { b64_json: payload.b64_json }
  }

  const firstChoice = payload?.choices?.[0]
  if (!firstChoice) {
    return null
  }

  const message = firstChoice.message || {}

  const imageFromContent = findImageInMessageContent(message.content)
  if (imageFromContent) {
    return imageFromContent
  }

  const imageFromMessage =
    message?.image_url?.url ||
    message?.imageUrl ||
    message?.url

  if (imageFromMessage) {
    return { imageUrl: imageFromMessage }
  }

  const b64FromMessage =
    message?.b64_json ||
    message?.image_base64 ||
    message?.base64

  if (b64FromMessage) {
    return { b64_json: b64FromMessage }
  }

  return null
}

function getProviderErrorMessage(status, payload) {
  const message = payload?.error?.message || payload?.message || payload?.detail

  if (message) {
    return `${PROVIDER_NAME} error (${status}): ${message}`
  }

  return `${PROVIDER_NAME} error (${status})`
}

app.get('/api/health', (_request, response) => {
  response.json({ ok: true })
})

app.post('/api/moodboard/generate', async (request, response) => {
  try {
    if (FRONTEND_BEARER_TOKEN) {
      const providedToken = getFrontendTokenFromHeader(request.headers.authorization)
      if (providedToken !== FRONTEND_BEARER_TOKEN) {
        return response.status(401).json({ message: 'Unauthorized' })
      }
    }

    if (!PROVIDER_API_KEY) {
      return response.status(500).json({ message: 'PROVIDER_API_KEY is not configured on server' })
    }

    const prompt = String(request.body?.prompt || '').trim()
    const references = Array.isArray(request.body?.references) ? request.body.references : []

    if (!prompt) {
      return response.status(400).json({ message: 'Field "prompt" is required' })
    }

    const providerResult = await requestProviderImage(prompt, references)

    if (!providerResult.ok) {
      return response.status(providerResult.status).json({
        message: getProviderErrorMessage(providerResult.status, providerResult.payload),
      })
    }

    const image = extractImageFromProviderPayload(providerResult.payload)

    if (!image) {
      return response.status(502).json({
        message: `${PROVIDER_NAME} response does not contain an image`,
        providerPayloadPreview: {
          id: providerResult.payload?.id,
          model: providerResult.payload?.model,
          choicesCount: Array.isArray(providerResult.payload?.choices) ? providerResult.payload.choices.length : 0,
        },
      })
    }

    return response.json(image)
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unexpected server error'
    if (errorMessage.includes('Provider network error')) {
      return response.status(502).json({
        message: `Не удалось подключиться к ${PROVIDER_NAME}. Проверьте сеть/VPN и доступ к ${PROVIDER_API_URL}`,
      })
    }

    return response.status(500).json({
      message: errorMessage,
    })
  }
})

app.listen(PORT, () => {
  console.log(`[moodboard-server] Listening on http://localhost:${PORT}`)
})
