function mapSelectedItems(itemsObject) {
  return Object.entries(itemsObject || {})
    .filter(([, value]) => Boolean(value))
    .map(([name]) => name)
}

function mapFilledMaterials(materialsObject) {
  return Object.entries(materialsObject || {})
    .filter(([, material]) => Boolean(material?.priceTag || material?.fileName || material?.imageUrl))
    .map(([key, material]) => {
      const label = material?.priceTag || material?.fileName || 'без названия'
      return `${key}: ${label}`
    })
}

function buildProjectFacts(project) {
  const selectedEquipment = mapSelectedItems(project.equipmentItems)
  const selectedFittings = mapSelectedItems(project.fittingsItems)
  const filledMaterials = mapFilledMaterials(project.materials)

  return [
    `Клиент: ${project.clientName || 'не указан'}`,
    `Телефон: ${project.clientPhone || 'не указан'}`,
    `Тип кухни: ${project.kitchenType || 'не указан'}`,
    `Стиль кухни: ${project.kitchenDesignStyle || 'не указан'}`,
    `Размер стены 1: ${project.wallSize1 || 'не указан'}`,
    `Размер стены 2: ${project.wallSize2 || 'не указан'}`,
    `Комментарий менеджера: ${project.managerComment || 'нет'}`,
    `Выбранные материалы: ${filledMaterials.length > 0 ? filledMaterials.join('; ') : 'не заполнены'}`,
    `Оборудование: ${selectedEquipment.length > 0 ? selectedEquipment.join(', ') : 'не выбрано'}`,
    `Фурнитура: ${selectedFittings.length > 0 ? selectedFittings.join(', ') : 'не выбрано'}`,
  ].join('\n')
}

function buildMoodboardRule(project, fallbackText) {
  if (project.generatedMoodboard?.imageUrl) {
    return 'КРИТИЧНО: визуальный стиль, палитра и фактуры должны соответствовать мудборду этого же проекта.'
  }

  return fallbackText
}

export function buildKitchenCollagePrompt(project) {
  return `Сделай один коллаж кухни в нескольких ракурсах (вид спереди, угловой вид, крупные планы материалов).
Требования:
- Подписи на изображении и все текстовые элементы только на русском языке.
- Соблюдай реальные пропорции, масштаб и геометрию помещения по загруженному плану.
- Используй стиль, материалы, оборудование и фурнитуру строго из данных проекта и референсов.
- Не добавляй элементы, которых нет в проекте.
- Нельзя менять выбранный стиль кухни на другой.
- Нельзя подменять материалы на похожие, но другие.
- Нельзя менять цветовую гамму, если она задана мудбордом.
- Если есть конфликт между текстом и референсами, приоритет у референсов проекта.
- ${buildMoodboardRule(project, 'КРИТИЧНО: мудборд не приложен, поэтому опирайся только на данные проекта и референсы материалов.')}
- Фотореализм, аккуратный свет, чистая презентация для клиента.

Данные проекта:
${buildProjectFacts(project)}`
}

export function buildMeasuredPlanPrompt(project) {
  return `Сделай отдельную картинку обмерного плана кухни с мебелью (вид сверху, технический план).
Требования:
- Все подписи, размеры и обозначения только на русском языке.
- Сохрани масштаб и пропорции по загруженному плану.
- Отобрази мебель, модули и ключевое оборудование в корректных местах.
- Добавь основные размеры для чтения менеджером и клиентом.
- Стиль чертежа: чистый, понятный, без лишнего декора.
- Используй приложенный эталон чертежа только как графический стиль оформления.
- Категорически нельзя копировать из эталона геометрию, размеры, подписи или мебель.
- Все размеры и состав мебели бери только из данных этого проекта и загруженного плана.
- Не добавляй модули и технику, которых нет в проекте.
- Не меняй базовую геометрию помещения.
- ${buildMoodboardRule(project, 'КРИТИЧНО: мудборд не приложен, используй только данные проекта и план помещения.')}

Данные проекта:
${buildProjectFacts(project)}`
}

export function buildTechnicalDrawingPrompt(project) {
  return `Сделай отдельную картинку: подробный чертеж кухни (не коллаж и не художественный рендер).
Требования:
- Формат: технический чертеж с размерами и выносками на русском языке.
- Вид: основной вид + дополнительные выносные узлы, если нужно.
- Размеры и геометрия строго по загруженному плану и данным проекта.
- Отрази модули кухни, технику и ключевые элементы фурнитуры.
- Графика должна быть в стиле приложенного эталона чертежа, но без копирования его содержимого.
- Нельзя придумывать новые размеры, помещения или мебель вне проекта.
- ${buildMoodboardRule(project, 'КРИТИЧНО: мудборд не приложен, но стиль и материалы бери только из данных проекта.')}

Данные проекта:
${buildProjectFacts(project)}`
}
