const PROJECTS_KEY = 'kitchen-projects'

export function getProjects() {
  const savedProjects = localStorage.getItem(PROJECTS_KEY)

  if (!savedProjects) {
    return []
  }

  try {
    return JSON.parse(savedProjects)
  } catch {
    return []
  }
}

export function saveProjects(projects) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}

export function createProject(projectFormValues) {
  const now = new Date()

  return {
    id: now.getTime(),
    createdAt: now.toISOString(),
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
