import { useEffect, useState } from 'react'
import MaterialBlock from '../components/MaterialBlock'
import { uploadImageFileToSupabase } from '../lib/imageUpload'
import { MATERIAL_BLOCKS } from '../lib/materialsConfig'

const EQUIPMENT_ITEMS = [
  'Холодильник',
  'Варочная панель',
  'Духовой шкаф',
  'Вытяжка',
  'Мойка',
]

const FITTINGS_ITEMS = [
  'Петли с доводчиками',
  'Направляющие для ящиков',
  'Системы хранения',
  'Ручки',
  'Сушилки',
  'Цоколи',
  'Подсветка',
]

function ChecklistSection({ title, sectionKey, items, selectedItems, onToggleItem }) {
  return (
    <section className="checklist-card">
      <h3>{title}</h3>
      <ul className="checklist-items">
        {items.map((itemName) => (
          <li key={itemName}>
            <label className="checklist-label">
              <input
                type="checkbox"
                checked={Boolean(selectedItems?.[itemName])}
                onChange={() => onToggleItem(sectionKey, itemName)}
              />
              <span>{itemName}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

function getPageTitleBySection(section) {
  if (section === 'all') {
    return 'Редактирование проекта'
  }

  if (section === 'equipment') {
    return 'Оборудование проекта'
  }

  if (section === 'fittings') {
    return 'Фурнитура проекта'
  }

  return 'Материалы проекта'
}

function MaterialsPage({
  project,
  initialSection,
  onBack,
  onUpdateProjectDetails,
  onUpdateMaterial,
  onToggleChecklistItem,
  onSaveKitchenPhoto,
}) {
  const section = initialSection || 'materials'
  const isAllMode = section === 'all'
  const showMaterials = isAllMode || section === 'materials'
  const showEquipment = isAllMode || section === 'equipment'
  const showFittings = isAllMode || section === 'fittings'
  const showKitchenPhoto = isAllMode

  const [projectForm, setProjectForm] = useState({
    clientName: project.clientName || '',
    clientPhone: project.clientPhone || '',
    kitchenType: project.kitchenType || '',
    kitchenDesignStyle: project.kitchenDesignStyle || '',
    wallSize1: project.wallSize1 || '',
    wallSize2: project.wallSize2 || '',
    managerComment: project.managerComment || '',
  })
  const [isProjectFormDirty, setIsProjectFormDirty] = useState(false)
  const [kitchenPhotoUploadError, setKitchenPhotoUploadError] = useState('')
  const [isKitchenPhotoUploading, setIsKitchenPhotoUploading] = useState(false)

  useEffect(() => {
    setProjectForm({
      clientName: project.clientName || '',
      clientPhone: project.clientPhone || '',
      kitchenType: project.kitchenType || '',
      kitchenDesignStyle: project.kitchenDesignStyle || '',
      wallSize1: project.wallSize1 || '',
      wallSize2: project.wallSize2 || '',
      managerComment: project.managerComment || '',
    })
    setIsProjectFormDirty(false)
  }, [project.id])

  function handleProjectFieldChange(event) {
    const { name, value } = event.target

    setProjectForm((previousValues) => ({
      ...previousValues,
      [name]: value,
    }))
    setIsProjectFormDirty(true)
  }

  function handleResetProjectDetails() {
    setProjectForm({
      clientName: project.clientName || '',
      clientPhone: project.clientPhone || '',
      kitchenType: project.kitchenType || '',
      kitchenDesignStyle: project.kitchenDesignStyle || '',
      wallSize1: project.wallSize1 || '',
      wallSize2: project.wallSize2 || '',
      managerComment: project.managerComment || '',
    })
    setIsProjectFormDirty(false)
  }

  function handleSaveProjectDetails() {
    onUpdateProjectDetails({
      clientName: projectForm.clientName,
      clientPhone: projectForm.clientPhone,
      kitchenType: projectForm.kitchenType,
      kitchenDesignStyle: projectForm.kitchenDesignStyle,
      wallSize1: projectForm.wallSize1,
      wallSize2: projectForm.wallSize2,
      managerComment: projectForm.managerComment,
    })
    setIsProjectFormDirty(false)
  }

  async function handlePhotoChange(event) {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) {
      return
    }

    try {
      setKitchenPhotoUploadError('')
      setIsKitchenPhotoUploading(true)
      const uploadedImage = await uploadImageFileToSupabase(selectedFile, 'kitchen-photo')
      onSaveKitchenPhoto({
        fileName: selectedFile.name,
        imageUrl: uploadedImage.imageUrl,
      })
    } catch (error) {
      setKitchenPhotoUploadError(error instanceof Error ? error.message : 'Не удалось загрузить фото кухни')
    } finally {
      setIsKitchenPhotoUploading(false)
      event.target.value = ''
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>{getPageTitleBySection(section)}</h1>
          <p>{project.clientName || project.name || 'Проект без названия'}</p>
        </div>

        <button type="button" className="secondary-button" onClick={onBack}>
          Назад в Dashboard
        </button>
      </header>

      {isAllMode ? (
        <section className="project-form">
          <h2>Данные проекта</h2>

          <label className="form-field" htmlFor="clientName">
            Имя клиента
            <input
              id="clientName"
              name="clientName"
              value={projectForm.clientName}
              onChange={handleProjectFieldChange}
            />
          </label>

          <label className="form-field" htmlFor="clientPhone">
            Номер телефона клиента
            <input
              id="clientPhone"
              name="clientPhone"
              value={projectForm.clientPhone}
              onChange={handleProjectFieldChange}
            />
          </label>

          <label className="form-field" htmlFor="kitchenType">
            Тип кухни
            <input
              id="kitchenType"
              name="kitchenType"
              value={projectForm.kitchenType}
              onChange={handleProjectFieldChange}
            />
          </label>

          <label className="form-field" htmlFor="kitchenDesignStyle">
            Стиль кухни
            <input
              id="kitchenDesignStyle"
              name="kitchenDesignStyle"
              value={projectForm.kitchenDesignStyle}
              onChange={handleProjectFieldChange}
            />
          </label>

          <label className="form-field" htmlFor="wallSize1">
            Размер стены 1
            <input
              id="wallSize1"
              name="wallSize1"
              value={projectForm.wallSize1}
              onChange={handleProjectFieldChange}
            />
          </label>

          <label className="form-field" htmlFor="wallSize2">
            Размер стены 2
            <input
              id="wallSize2"
              name="wallSize2"
              value={projectForm.wallSize2}
              onChange={handleProjectFieldChange}
            />
          </label>

          <label className="form-field" htmlFor="managerComment">
            Комментарий менеджера
            <textarea
              id="managerComment"
              name="managerComment"
              rows="3"
              value={projectForm.managerComment}
              onChange={handleProjectFieldChange}
            />
          </label>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={handleResetProjectDetails}
              disabled={!isProjectFormDirty}
            >
              Отменить
            </button>
            <button
              type="button"
              className="create-button"
              onClick={handleSaveProjectDetails}
              disabled={!isProjectFormDirty}
            >
              Сохранить изменения
            </button>
          </div>
        </section>
      ) : null}

      {showMaterials ? (
        <section className="materials-grid">
          {MATERIAL_BLOCKS.map((block) => (
            <MaterialBlock
              key={block.key}
              blockKey={block.key}
              blockTitle={block.title}
              value={project.materials?.[block.key] || null}
              onChange={onUpdateMaterial}
            />
          ))}
        </section>
      ) : null}

      {showKitchenPhoto ? (
        <section className="kitchen-photo-card">
          <h2>Фото кухни</h2>

          <label className="upload-photo-label" htmlFor="kitchenPhotoInputInline">
            Загрузить фото кухни
          </label>

          <input
            id="kitchenPhotoInputInline"
            className="upload-photo-input"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            disabled={isKitchenPhotoUploading}
          />

          {kitchenPhotoUploadError ? <p className="generation-error">{kitchenPhotoUploadError}</p> : null}
          {isKitchenPhotoUploading ? <p className="material-meta">Загружаем в облако...</p> : null}

          {project.kitchenPhoto?.imageUrl ? (
            <div className="material-preview-wrap">
              <img
                src={project.kitchenPhoto.imageUrl}
                alt={project.kitchenPhoto.fileName || 'Фото кухни'}
                className="material-preview"
              />
              <p className="material-meta">Файл: {project.kitchenPhoto.fileName || 'без названия'}</p>
            </div>
          ) : (
            <p className="empty-material">Фото пока не загружено</p>
          )}
        </section>
      ) : null}

      {showEquipment || showFittings ? (
        <section className="checklist-grid">
          {showEquipment ? (
            <ChecklistSection
              title="Оборудование"
              sectionKey="equipmentItems"
              items={EQUIPMENT_ITEMS}
              selectedItems={project.equipmentItems || {}}
              onToggleItem={onToggleChecklistItem}
            />
          ) : null}

          {showFittings ? (
            <ChecklistSection
              title="Фурнитура"
              sectionKey="fittingsItems"
              items={FITTINGS_ITEMS}
              selectedItems={project.fittingsItems || {}}
              onToggleItem={onToggleChecklistItem}
            />
          ) : null}
        </section>
      ) : null}
    </main>
  )
}

export default MaterialsPage
