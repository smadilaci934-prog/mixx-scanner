function getMaterialDescription(project, key, title, fallbackValue = null) {
  const material = project.materials?.[key]

  if (!material) {
    if (fallbackValue) {
      return `${title}: ${fallbackValue} (default)`
    }

    return `${title}: KEEP CURRENT MATERIAL (not specified)`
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
    'TASK: Build ONE final moodboard image from project inputs.',
    '',
    'ABSOLUTE RULE:',
    'DO NOT CHANGE LAYOUT',
    'DO NOT MOVE BLOCKS',
    'DO NOT ADD ELEMENTS',
    'DO NOT REDESIGN',
    '',
    'ABSOLUTE RULES:',
    '- Kitchen geometry and layout are fixed.',
    '- Do not redesign the kitchen.',
    '- Do not add or remove furniture modules.',
    '- Do not invent new materials/colors not present in provided references.',
    '- Use project references as primary truth.',
    '',
    'MOODBOARD GRID (fixed):',
    'TOP:    [ HERO MATERIAL ] [ FINAL KITCHEN ]',
    'MIDDLE: [ PLINTH ] [ SINK ] [ HANDLES ] [ APPLIANCES ]',
    'BOTTOM: [ UPPER ] [ LOWER ] [ COLOR PALETTE ]',
    '',
    'RUSSIAN TEXT REQUIREMENT:',
    '- All visible labels on the final moodboard must be in Russian only.',
    '- Correct labels: "Столешница", "Верх кухни", "Низ кухни", "Цоколь", "Мойка", "Ручки", "Техника", "Палитра".',
    '',
    'MATERIAL ASSIGNMENT (STRICT, NO SWAPS):',
    '- HERO MATERIAL -> countertop',
    '- UPPER -> topKitchen',
    '- LOWER -> bottomKitchen',
    '- PLINTH -> socle',
    '- SINK -> sink',
    '- HANDLES -> handlesOrGola',
    '- APPLIANCES -> appliances',
    '',
    'If a material is missing in input, keep that block neutral and consistent with existing kitchen context.',
    '',
    'PROJECT CONTEXT:',
    `Kitchen type: ${project.kitchenType || 'not specified'}`,
    `Kitchen design style: ${project.kitchenDesignStyle || 'not specified'}`,
    `Wall size 1: ${project.wallSize1 || 'not specified'}`,
    `Wall size 2: ${project.wallSize2 || 'not specified'}`,
    `Manager comment: ${project.managerComment || 'none'}`,
    getSelectedItemsLine(project.equipmentItems, 'Equipment'),
    getSelectedItemsLine(project.fittingsItems, 'Fittings'),
    '',
    'INPUT MATERIALS (use exactly these):',
    getMaterialDescription(project, 'countertop', 'Countertop (Hero Material)', countertopDefault),
    getMaterialDescription(project, 'topKitchen', 'Upper cabinets'),
    getMaterialDescription(project, 'bottomKitchen', 'Lower cabinets'),
    getMaterialDescription(project, 'socle', 'Plinth'),
    getMaterialDescription(project, 'sink', 'Sink'),
    getMaterialDescription(project, 'handlesOrGola', 'Handles / Gola'),
    getMaterialDescription(project, 'appliances', 'Appliances'),
    '',
    'VISUAL STYLE:',
    '- Premium European showroom',
    '- High realism, catalog-clean materials',
    '- Unified lighting, soft shadows',
    '- No collage look',
    '- One final image only',
  ]

  return lines.join('\n')
}
