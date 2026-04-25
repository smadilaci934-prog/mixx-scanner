function getMaterialDescription(project, key, title, fallbackValue = null) {
  const material = project.materials?.[key]

  if (!material) {
    if (fallbackValue) {
      return `${title}: ${fallbackValue} (default)`
    }

    return `${title}: not specified`
  }

  const materialName = material.materialName || 'без названия'
  const source = material.sourceType || 'unknown'

  return `${title}: ${materialName} (источник: ${source})`
}

function getSelectedItemsLine(itemsObject, title, fallbackText = 'not specified') {
  const selectedItems = Object.entries(itemsObject || {})
    .filter(([, isSelected]) => Boolean(isSelected))
    .map(([itemName]) => itemName)

  if (selectedItems.length === 0) {
    return `${title}: ${fallbackText}`
  }

  return `${title}: ${selectedItems.join(', ')}`
}

export function buildMoodboardPrompt(project) {
  const countertopDefault = 'Ligron'

  const lines = [
    'MIXX STRICT + STATIC MASTER SYSTEM',
    '',
    'TASK: build technical brief and final prompt for Gemini based on project inputs.',
    '',
    'CREATE A PREMIUM MOODBOARD USING A STRICT FIXED GRID.',
    '',
    'KITCHEN ALREADY EXISTS -> DO NOT REDESIGN IT.',
    'CONSTRUCTION AND GEOMETRY ARE FIXED.',
    'MOODBOARD IS AN EXPLANATION OF THE PROJECT.',
    'CHANGE MATERIALS ONLY BY INPUT DATA.',
    'NO EXTRA DECOR, NO FANTASY, NO GEOMETRY CHANGES.',
    '',
    'DEFAULT BRAND CONSTRAINTS:',
    '- Appliances: Maunfeld',
    '- Sink and plumbing: Granula',
    '- Countertop by default: Ligron',
    '',
    'STEPS:',
    '- Kitchen photo',
    '- Materials',
    '- Task: assemble technical brief + final Gemini prompt',
    '',
    'ABSOLUTE RULE:',
    'DO NOT CHANGE LAYOUT',
    'DO NOT MOVE BLOCKS',
    'DO NOT ADD ELEMENTS',
    'DO NOT REDESIGN',
    '',
    'GRID:',
    '',
    'TOP:',
    '[ HERO MATERIAL ] [ FINAL KITCHEN ]',
    '',
    'MIDDLE:',
    '[ PLINTH ] [ SINK ] [ HANDLES ] [ APPLIANCES ]',
    '',
    'BOTTOM:',
    '[ UPPER ] [ LOWER ] [ COLOR PALETTE ]',
    '',
    'INPUT IMAGES:',
    '- Kitchen: use as is (no edits)',
    '- Countertop: hero material',
    '- Upper cabinets',
    '- Lower cabinets',
    '- Plinth',
    '- Appliances',
    '',
    'TEXT ON MOODBOARD:',
    '- All visible labels on the final moodboard must be in Russian.',
    '- Use correct Russian names for sections and material blocks.',
    '',
    'RULES:',
    '- Kitchen must remain unchanged',
    '- Materials must look like clean catalog samples',
    '- Same lighting across all blocks',
    '- Dark premium background',
    '- Soft shadows',
    '- Magazine quality',
    '',
    'STYLE:',
    'European premium showroom',
    'Minimalism',
    'High realism',
    'No collage look',
    '',
    `Kitchen type: ${project.kitchenType || 'not specified'}`,
    `Kitchen design style: ${project.kitchenDesignStyle || 'not specified'}`,
    `Wall size 1: ${project.wallSize1 || 'not specified'}`,
    `Wall size 2: ${project.wallSize2 || 'not specified'}`,
    `Manager comment: ${project.managerComment || 'none'}`,
    getSelectedItemsLine(project.equipmentItems, 'Equipment'),
    getSelectedItemsLine(project.fittingsItems, 'Fittings'),
    '',
    getMaterialDescription(project, 'countertop', 'Countertop (Hero Material)', countertopDefault),
    getMaterialDescription(project, 'topKitchen', 'Upper cabinets'),
    getMaterialDescription(project, 'bottomKitchen', 'Lower cabinets'),
    getMaterialDescription(project, 'socle', 'Plinth'),
    getMaterialDescription(project, 'sink', 'Sink'),
    getMaterialDescription(project, 'handlesOrGola', 'Handles / Gola'),
    getMaterialDescription(project, 'appliances', 'Appliances'),
  ]

  return lines.join('\n')
}
