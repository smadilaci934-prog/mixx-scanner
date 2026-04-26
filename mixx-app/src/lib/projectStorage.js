const PROJECTS_KEY = 'kitchen-projects'
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function ensureProjectShape(project) {
  const safeProject = project && typeof project === 'object' ? project : {}
  const id = UUID_PATTERN.test(String(safeProject.id || ''))
    ? String(safeProject.id)
    : crypto.randomUUID()

  return {
    id,
    createdAt: safeProject.createdAt || new Date().toISOString(),
    clientName: safeProject.clientName || '',
    clientPhone: safeProject.clientPhone || '',
    kitchenType: safeProject.kitchenType || '',
    kitchenDesignStyle: safeProject.kitchenDesignStyle || '',
    wallSize1: safeProject.wallSize1 || '',
    wallSize2: safeProject.wallSize2 || '',
    managerComment: safeProject.managerComment || '',
    materials: safeProject.materials && typeof safeProject.materials === 'object' ? safeProject.materials : {},
    equipmentItems: safeProject.equipmentItems && typeof safeProject.equipmentItems === 'object' ? safeProject.equipmentItems : {},
    fittingsItems: safeProject.fittingsItems && typeof safeProject.fittingsItems === 'object' ? safeProject.fittingsItems : {},
    kitchenPhoto: safeProject.kitchenPhoto || null,
    generatedMoodboard: safeProject.generatedMoodboard || null,
    planSourceImage: safeProject.planSourceImage || null,
    planSourceImages: Array.isArray(safeProject.planSourceImages) ? safeProject.planSourceImages : [],
    generatedPlanPack: safeProject.generatedPlanPack || null,
  }
}

export function getProjects() {
  const savedProjects = localStorage.getItem(PROJECTS_KEY)

  if (!savedProjects) {
    return []
  }

  try {
    const parsedProjects = JSON.parse(savedProjects)
    if (!Array.isArray(parsedProjects)) {
      return []
    }

    return parsedProjects.map((project) => ensureProjectShape(project))
  } catch {
    return []
  }
}

export function saveProjects(projects) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}

export function createProject(projectFormValues) {
  const now = new Date().toISOString()

  return {
    id: crypto.randomUUID(),
    createdAt: now,
    clientName: projectFormValues.clientName.trim(),
    clientPhone: projectFormValues.clientPhone.trim(),
    kitchenType: projectFormValues.kitchenType,
    kitchenDesignStyle: projectFormValues.kitchenDesignStyle,
    wallSize1: projectFormValues.wallSize1.trim(),
    wallSize2: projectFormValues.wallSize2.trim(),
    managerComment: projectFormValues.managerComment.trim(),
    materials: {},
    equipmentItems: {},
    fittingsItems: {},
    kitchenPhoto: null,
    generatedMoodboard: null,
    planSourceImage: null,
    planSourceImages: [],
    generatedPlanPack: null,
  }
}
