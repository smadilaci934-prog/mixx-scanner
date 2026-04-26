import { getSupabaseClient } from './supabaseClient'

function getSafeString(value) {
  return typeof value === 'string' ? value : ''
}

function getSafeObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {}
  }

  return value
}

function isMissingColumnError(errorMessage, columnName) {
  const normalizedMessage = String(errorMessage || '').toLowerCase()
  return normalizedMessage.includes(columnName.toLowerCase()) && normalizedMessage.includes('column')
}

function getFileNameFromImageUrl(imageUrl) {
  try {
    const pathname = new URL(imageUrl).pathname
    const lastSegment = pathname.split('/').filter(Boolean).pop()
    return lastSegment ? decodeURIComponent(lastSegment) : ''
  } catch {
    return ''
  }
}

function mapProjectToProjectRow(project) {
  return {
    id: project.id,
    client_name: getSafeString(project.clientName),
    client_phone: getSafeString(project.clientPhone),
    kitchen_type: getSafeString(project.kitchenType),
    kitchen_design_style: getSafeString(project.kitchenDesignStyle),
    wall_1: getSafeString(project.wallSize1),
    wall_2: getSafeString(project.wallSize2),
    manager_comment: getSafeString(project.managerComment),
    equipment_items: getSafeObject(project.equipmentItems),
    fittings_items: getSafeObject(project.fittingsItems),
    created_at: project.createdAt || new Date().toISOString(),
  }
}

function mapProjectToLegacyProjectRow(project) {
  return {
    id: project.id,
    client_name: getSafeString(project.clientName),
    client_phone: getSafeString(project.clientPhone),
    kitchen_type: getSafeString(project.kitchenType),
    wall_1: getSafeString(project.wallSize1),
    wall_2: getSafeString(project.wallSize2),
    manager_comment: getSafeString(project.managerComment),
    created_at: project.createdAt || new Date().toISOString(),
  }
}

function mapProjectToMaterialRows(project) {
  return Object.entries(project.materials || {})
    .filter(([, material]) => Boolean(material?.imageUrl || material?.materialName))
    .map(([materialType, material]) => ({
      project_id: project.id,
      material_type: materialType,
      material_name: getSafeString(material.materialName),
      image_url: getSafeString(material.imageUrl),
      source_type: getSafeString(material.sourceType),
      created_at: new Date().toISOString(),
    }))
}

function mapProjectToImageRows(project) {
  const imageRows = []

  if (project.kitchenPhoto?.imageUrl) {
    imageRows.push({
      project_id: project.id,
      image_type: 'kitchen_photo',
      image_url: project.kitchenPhoto.imageUrl,
      meta: {
        fileName: project.kitchenPhoto.fileName || getFileNameFromImageUrl(project.kitchenPhoto.imageUrl),
      },
      created_at: new Date().toISOString(),
    })
  }

  if (project.generatedMoodboard?.imageUrl) {
    imageRows.push({
      project_id: project.id,
      image_type: 'generated_moodboard',
      image_url: project.generatedMoodboard.imageUrl,
      meta: {
        prompt: getSafeString(project.generatedMoodboard.prompt),
        referencesCount: Number(project.generatedMoodboard.referencesCount || 0),
      },
      created_at: project.generatedMoodboard.createdAt || new Date().toISOString(),
    })
  }

  const planSourceImages = Array.isArray(project.planSourceImages) ? project.planSourceImages : []
  planSourceImages.forEach((planSourceImage, index) => {
    if (!planSourceImage?.imageUrl) {
      return
    }

    imageRows.push({
      project_id: project.id,
      image_type: 'plan_source',
      image_url: planSourceImage.imageUrl,
      meta: {
        fileName: planSourceImage.fileName || getFileNameFromImageUrl(planSourceImage.imageUrl),
        order: index,
      },
      created_at: new Date().toISOString(),
    })
  })

  if (project.generatedPlanPack?.collageImageUrl) {
    imageRows.push({
      project_id: project.id,
      image_type: 'plan_collage',
      image_url: project.generatedPlanPack.collageImageUrl,
      meta: {
        prompt: getSafeString(project.generatedPlanPack.collagePrompt),
        referencesCount: Number(project.generatedPlanPack.collageReferencesCount || 0),
      },
      created_at: project.generatedPlanPack.updatedAt || new Date().toISOString(),
    })
  }

  if (project.generatedPlanPack?.measuredPlanImageUrl) {
    imageRows.push({
      project_id: project.id,
      image_type: 'plan_measured',
      image_url: project.generatedPlanPack.measuredPlanImageUrl,
      meta: {
        prompt: getSafeString(project.generatedPlanPack.measuredPlanPrompt),
        referencesCount: Number(project.generatedPlanPack.measuredPlanReferencesCount || 0),
      },
      created_at: project.generatedPlanPack.updatedAt || new Date().toISOString(),
    })
  }

  if (project.generatedPlanPack?.technicalDrawingImageUrl) {
    imageRows.push({
      project_id: project.id,
      image_type: 'plan_drawing',
      image_url: project.generatedPlanPack.technicalDrawingImageUrl,
      meta: {
        prompt: getSafeString(project.generatedPlanPack.technicalDrawingPrompt),
        referencesCount: Number(project.generatedPlanPack.technicalDrawingReferencesCount || 0),
      },
      created_at: project.generatedPlanPack.updatedAt || new Date().toISOString(),
    })
  }

  return imageRows
}

function applyImageToProject(project, imageRow) {
  if (!imageRow?.image_url) {
    return
  }

  const meta = getSafeObject(imageRow.meta)

  if (imageRow.image_type === 'kitchen_photo') {
    project.kitchenPhoto = {
      imageUrl: imageRow.image_url,
      fileName: getSafeString(meta.fileName) || getFileNameFromImageUrl(imageRow.image_url),
    }
    return
  }

  if (imageRow.image_type === 'generated_moodboard') {
    project.generatedMoodboard = {
      imageUrl: imageRow.image_url,
      prompt: getSafeString(meta.prompt),
      referencesCount: Number(meta.referencesCount || 0),
      createdAt: imageRow.created_at,
    }
    return
  }

  if (imageRow.image_type === 'plan_source') {
    project.planSourceImages.push({
      imageUrl: imageRow.image_url,
      fileName: getSafeString(meta.fileName) || getFileNameFromImageUrl(imageRow.image_url),
      order: Number(meta.order || 0),
    })
    return
  }

  if (!project.generatedPlanPack) {
    project.generatedPlanPack = { updatedAt: imageRow.created_at || new Date().toISOString() }
  }

  project.generatedPlanPack.updatedAt = imageRow.created_at || project.generatedPlanPack.updatedAt

  if (imageRow.image_type === 'plan_collage') {
    project.generatedPlanPack.collageImageUrl = imageRow.image_url
    project.generatedPlanPack.collagePrompt = getSafeString(meta.prompt)
    project.generatedPlanPack.collageReferencesCount = Number(meta.referencesCount || 0)
  }

  if (imageRow.image_type === 'plan_measured') {
    project.generatedPlanPack.measuredPlanImageUrl = imageRow.image_url
    project.generatedPlanPack.measuredPlanPrompt = getSafeString(meta.prompt)
    project.generatedPlanPack.measuredPlanReferencesCount = Number(meta.referencesCount || 0)
  }

  if (imageRow.image_type === 'plan_drawing') {
    project.generatedPlanPack.technicalDrawingImageUrl = imageRow.image_url
    project.generatedPlanPack.technicalDrawingPrompt = getSafeString(meta.prompt)
    project.generatedPlanPack.technicalDrawingReferencesCount = Number(meta.referencesCount || 0)
  }
}

function mapDatabaseRowsToProject(projectRow, materialRows, imageRows) {
  const project = {
    id: projectRow.id,
    createdAt: projectRow.created_at || new Date().toISOString(),
    clientName: getSafeString(projectRow.client_name),
    clientPhone: getSafeString(projectRow.client_phone),
    kitchenType: getSafeString(projectRow.kitchen_type),
    kitchenDesignStyle: getSafeString(projectRow.kitchen_design_style),
    wallSize1: getSafeString(projectRow.wall_1),
    wallSize2: getSafeString(projectRow.wall_2),
    managerComment: getSafeString(projectRow.manager_comment),
    materials: {},
    equipmentItems: getSafeObject(projectRow.equipment_items),
    fittingsItems: getSafeObject(projectRow.fittings_items),
    kitchenPhoto: null,
    generatedMoodboard: null,
    planSourceImage: null,
    planSourceImages: [],
    generatedPlanPack: null,
  }

  materialRows.forEach((materialRow) => {
    if (!materialRow.material_type) {
      return
    }

    project.materials[materialRow.material_type] = {
      materialName: getSafeString(materialRow.material_name),
      imageUrl: getSafeString(materialRow.image_url),
      sourceType: getSafeString(materialRow.source_type) || 'gallery',
    }
  })

  imageRows
    .sort((left, right) => {
      const leftTime = new Date(left.created_at || 0).getTime()
      const rightTime = new Date(right.created_at || 0).getTime()
      return leftTime - rightTime
    })
    .forEach((imageRow) => applyImageToProject(project, imageRow))

  project.planSourceImages = project.planSourceImages
    .sort((left, right) => Number(left.order || 0) - Number(right.order || 0))
    .map((image) => ({
      imageUrl: image.imageUrl,
      fileName: image.fileName,
    }))

  project.planSourceImage = project.planSourceImages[0] || null

  return project
}

export async function fetchProjectsFromSupabase() {
  const supabase = getSupabaseClient()

  const { data: projectRows, error: projectsError } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (projectsError) {
    throw new Error(`Ошибка чтения projects из Supabase: ${projectsError.message}`)
  }

  if (!projectRows || projectRows.length === 0) {
    return []
  }

  const projectIds = projectRows.map((projectRow) => projectRow.id)

  const [{ data: materialRows, error: materialsError }, { data: imageRows, error: imagesError }] = await Promise.all([
    supabase
      .from('project_materials')
      .select('*')
      .in('project_id', projectIds),
    supabase
      .from('project_images')
      .select('*')
      .in('project_id', projectIds),
  ])

  if (materialsError) {
    throw new Error(`Ошибка чтения project_materials из Supabase: ${materialsError.message}`)
  }

  if (imagesError) {
    throw new Error(`Ошибка чтения project_images из Supabase: ${imagesError.message}`)
  }

  return projectRows.map((projectRow) => mapDatabaseRowsToProject(
    projectRow,
    (materialRows || []).filter((materialRow) => materialRow.project_id === projectRow.id),
    (imageRows || []).filter((imageRow) => imageRow.project_id === projectRow.id),
  ))
}

export async function upsertProjectToSupabase(project) {
  const supabase = getSupabaseClient()

  let { error: projectError } = await supabase
    .from('projects')
    .upsert(mapProjectToProjectRow(project), { onConflict: 'id' })

  if (
    projectError &&
    (
      isMissingColumnError(projectError.message, 'kitchen_design_style') ||
      isMissingColumnError(projectError.message, 'equipment_items') ||
      isMissingColumnError(projectError.message, 'fittings_items')
    )
  ) {
    const legacyProjectResult = await supabase
      .from('projects')
      .upsert(mapProjectToLegacyProjectRow(project), { onConflict: 'id' })
    projectError = legacyProjectResult.error
  }

  if (projectError) {
    throw new Error(`Ошибка записи projects в Supabase: ${projectError.message}`)
  }

  const { error: deleteMaterialsError } = await supabase
    .from('project_materials')
    .delete()
    .eq('project_id', project.id)

  if (deleteMaterialsError) {
    throw new Error(`Ошибка очистки project_materials в Supabase: ${deleteMaterialsError.message}`)
  }

  const materialRows = mapProjectToMaterialRows(project)
  if (materialRows.length > 0) {
    const { error: insertMaterialsError } = await supabase
      .from('project_materials')
      .insert(materialRows)

    if (insertMaterialsError) {
      throw new Error(`Ошибка записи project_materials в Supabase: ${insertMaterialsError.message}`)
    }
  }

  const { error: deleteImagesError } = await supabase
    .from('project_images')
    .delete()
    .eq('project_id', project.id)

  if (deleteImagesError) {
    throw new Error(`Ошибка очистки project_images в Supabase: ${deleteImagesError.message}`)
  }

  const imageRows = mapProjectToImageRows(project)
  if (imageRows.length > 0) {
    let { error: insertImagesError } = await supabase
      .from('project_images')
      .insert(imageRows)

    if (insertImagesError && isMissingColumnError(insertImagesError.message, 'meta')) {
      const legacyImageRows = imageRows.map((imageRow) => {
        const nextRow = { ...imageRow }
        delete nextRow.meta
        return nextRow
      })
      const legacyImagesResult = await supabase
        .from('project_images')
        .insert(legacyImageRows)
      insertImagesError = legacyImagesResult.error
    }

    if (insertImagesError) {
      throw new Error(`Ошибка записи project_images в Supabase: ${insertImagesError.message}`)
    }
  }
}

export async function syncProjectsToSupabase(projects) {
  for (const project of projects) {
    await upsertProjectToSupabase(project)
  }
}
