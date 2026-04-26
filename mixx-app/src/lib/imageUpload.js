import { getSupabaseBucketName, getSupabaseClient } from './supabaseClient'

function sanitizeFileName(fileName) {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
}

function normalizeFolderPath(folder) {
  const normalized = String(folder || '')
    .trim()
    .replace(/\\/g, '/')
    .split('/')
    .map((segment) => sanitizeFileName(segment))
    .filter(Boolean)
    .join('/')

  return normalized || 'uploads'
}

function isSegmentNotFoundError(errorMessage) {
  const normalizedMessage = String(errorMessage || '').toLowerCase()
  return (
    normalizedMessage.includes('segment not found') ||
    normalizedMessage.includes('сегмент не найден') ||
    (normalizedMessage.includes('segment') && normalizedMessage.includes('found'))
  )
}

async function uploadWithPath(supabase, bucketName, storagePath, file) {
  return supabase
    .storage
    .from(bucketName)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    })
}

function buildStoragePathCandidates(normalizedFolder, uniqueFileName) {
  const primaryPath = `${normalizedFolder}/${uniqueFileName}`
  const flattenedFolder = normalizedFolder.replace(/\//g, '-')
  const flattenedPath = `${flattenedFolder}/${uniqueFileName}`
  const uploadsFallbackPath = `uploads/${flattenedFolder}/${uniqueFileName}`
  const plainUploadsPath = `uploads/${uniqueFileName}`

  return [...new Set([primaryPath, flattenedPath, uploadsFallbackPath, plainUploadsPath])]
}

function getFileExtensionByType(contentType) {
  if (!contentType) {
    return 'jpg'
  }

  const normalizedType = contentType.toLowerCase()

  if (normalizedType.includes('png')) {
    return 'png'
  }

  if (normalizedType.includes('webp')) {
    return 'webp'
  }

  if (normalizedType.includes('gif')) {
    return 'gif'
  }

  if (normalizedType.includes('avif')) {
    return 'avif'
  }

  return 'jpg'
}

function parseDataUrl(dataUrl) {
  const match = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(dataUrl || '')

  if (!match) {
    throw new Error('Некорректный data:image URL')
  }

  const contentType = match[1]
  const base64Data = match[2]
  const binaryString = atob(base64Data)
  const bytes = new Uint8Array(binaryString.length)

  for (let index = 0; index < binaryString.length; index += 1) {
    bytes[index] = binaryString.charCodeAt(index)
  }

  return new Blob([bytes], { type: contentType })
}

async function fetchBlobFromImageUrl(imageUrl) {
  const response = await fetch(imageUrl)

  if (!response.ok) {
    throw new Error(`Не удалось скачать изображение по URL (${response.status})`)
  }

  const blob = await response.blob()

  if (!blob.type.startsWith('image/')) {
    throw new Error('По URL получен не image-контент')
  }

  return blob
}

async function uploadImageBlobToSupabase(blob, folder, fileNameBase = 'image') {
  const extension = getFileExtensionByType(blob.type)
  const generatedFileName = `${fileNameBase}.${extension}`
  const file = new File([blob], generatedFileName, { type: blob.type || 'image/jpeg' })

  return uploadImageFileToSupabase(file, folder)
}

export async function uploadImageSourceToSupabase(imageSource, folder, fileNameBase = 'generated-image') {
  if (!imageSource) {
    throw new Error('Пустой источник изображения')
  }

  const trimmedSource = imageSource.trim()

  if (trimmedSource.startsWith('data:image/')) {
    const blob = parseDataUrl(trimmedSource)
    return uploadImageBlobToSupabase(blob, folder, fileNameBase)
  }

  if (/^https?:\/\//i.test(trimmedSource)) {
    const blob = await fetchBlobFromImageUrl(trimmedSource)
    return uploadImageBlobToSupabase(blob, folder, fileNameBase)
  }

  throw new Error('Неподдерживаемый формат изображения: ожидается data:image или http(s) URL')
}

export async function uploadImageFileToSupabase(file, folder) {
  const supabase = getSupabaseClient()
  const bucketName = getSupabaseBucketName()
  const normalizedFolder = normalizeFolderPath(folder)

  const safeFileName = sanitizeFileName(file.name || 'image')
  const uniqueFileName = `${Date.now()}-${crypto.randomUUID()}-${safeFileName}`
  const candidates = buildStoragePathCandidates(normalizedFolder, uniqueFileName)

  let finalStoragePath = candidates[0]
  let uploadError = null

  for (let index = 0; index < candidates.length; index += 1) {
    const candidatePath = candidates[index]
    const uploadResult = await uploadWithPath(supabase, bucketName, candidatePath, file)

    if (!uploadResult.error) {
      finalStoragePath = candidatePath
      uploadError = null
      break
    }

    uploadError = uploadResult.error

    const isLastAttempt = index === candidates.length - 1
    if (!isSegmentNotFoundError(uploadError.message) || isLastAttempt) {
      break
    }
  }

  if (uploadError) {
    throw new Error(`Ошибка загрузки в Supabase: ${uploadError.message}`)
  }

  const { data } = supabase
    .storage
    .from(bucketName)
    .getPublicUrl(finalStoragePath)

  if (!data?.publicUrl) {
    throw new Error('Не удалось получить публичный URL файла из Supabase')
  }

  return {
    fileName: file.name,
    imageUrl: data.publicUrl,
  }
}
