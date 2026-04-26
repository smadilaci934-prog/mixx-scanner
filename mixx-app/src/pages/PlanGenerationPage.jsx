import { useState } from 'react'
import {
  getPlanGenerationRequirements,
  generateMeasuredPlan,
  generatePlanCollage,
  generateTechnicalDrawing,
} from '../lib/planGeneration'
import { uploadImageFileToSupabase, uploadImageSourceToSupabase } from '../lib/imageUpload'

function PlanGenerationPage({
  project,
  onBack,
  onSavePlanSourceImage,
  onSetPlanSourceImages,
  onSaveGeneratedPlanPack,
}) {
  const [isGeneratingCollage, setIsGeneratingCollage] = useState(false)
  const [isGeneratingMeasuredPlan, setIsGeneratingMeasuredPlan] = useState(false)
  const [isGeneratingDrawing, setIsGeneratingDrawing] = useState(false)
  const [isPlanUploading, setIsPlanUploading] = useState(false)
  const [generationError, setGenerationError] = useState('')

  const collageImageUrl = project.generatedPlanPack?.collageImageUrl || ''
  const measuredPlanImageUrl = project.generatedPlanPack?.measuredPlanImageUrl || ''
  const technicalDrawingImageUrl = project.generatedPlanPack?.technicalDrawingImageUrl || ''
  const requirements = getPlanGenerationRequirements(project)
  const canGenerate = requirements.isReady
  const planSourceImages = Array.isArray(project.planSourceImages) && project.planSourceImages.length > 0
    ? project.planSourceImages
    : (project.planSourceImage?.imageUrl ? [project.planSourceImage] : [])

  function savePlanPackPatch(patch) {
    onSaveGeneratedPlanPack({
      ...(project.generatedPlanPack || {}),
      ...patch,
      updatedAt: new Date().toISOString(),
    })
  }

  function handlePlanSourceChange(event) {
    const selectedFiles = Array.from(event.target.files || [])

    if (selectedFiles.length === 0) {
      return
    }

    setGenerationError('')
    setIsPlanUploading(true)

    Promise.all(selectedFiles.map(async (selectedFile) => uploadImageFileToSupabase(selectedFile, 'plan-source')))
      .then((nextImages) => {
        onSavePlanSourceImage(nextImages)
      })
      .catch((error) => {
        setGenerationError(error instanceof Error ? error.message : 'Не удалось загрузить фото плана')
      })
      .finally(() => {
        setIsPlanUploading(false)
        event.target.value = ''
      })
  }

  async function handleGenerateCollage() {
    if (isGeneratingCollage || !canGenerate || isPlanUploading) {
      return
    }

    try {
      setIsGeneratingCollage(true)
      setGenerationError('')

      const result = await generatePlanCollage(project)
      const uploadedImage = await uploadImageSourceToSupabase(
        result.imageUrl,
        'generated/plan/collage',
        `plan-collage-${project.id}`,
      )
      savePlanPackPatch({
        collageImageUrl: uploadedImage.imageUrl,
        collagePrompt: result.prompt,
        collageReferencesCount: result.referencesCount,
      })
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Не удалось собрать коллаж')
    } finally {
      setIsGeneratingCollage(false)
    }
  }

  async function handleGenerateMeasuredPlan() {
    if (isGeneratingMeasuredPlan || !canGenerate || isPlanUploading) {
      return
    }

    try {
      setIsGeneratingMeasuredPlan(true)
      setGenerationError('')

      const result = await generateMeasuredPlan(project)
      const uploadedImage = await uploadImageSourceToSupabase(
        result.imageUrl,
        'generated/plan/measured',
        `plan-measured-${project.id}`,
      )
      savePlanPackPatch({
        measuredPlanImageUrl: uploadedImage.imageUrl,
        measuredPlanPrompt: result.prompt,
        measuredPlanReferencesCount: result.referencesCount,
      })
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Не удалось собрать обмерный план')
    } finally {
      setIsGeneratingMeasuredPlan(false)
    }
  }

  async function handleGenerateTechnicalDrawing() {
    if (isGeneratingDrawing || !canGenerate || isPlanUploading) {
      return
    }

    try {
      setIsGeneratingDrawing(true)
      setGenerationError('')

      const result = await generateTechnicalDrawing(project)
      const uploadedImage = await uploadImageSourceToSupabase(
        result.imageUrl,
        'generated/plan/drawing',
        `plan-drawing-${project.id}`,
      )
      savePlanPackPatch({
        technicalDrawingImageUrl: uploadedImage.imageUrl,
        technicalDrawingPrompt: result.prompt,
        technicalDrawingReferencesCount: result.referencesCount,
      })
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Не удалось собрать чертеж')
    } finally {
      setIsGeneratingDrawing(false)
    }
  }

  function handleRemovePlanSourceImage(imageIndex) {
    const shouldRemove = window.confirm('Удалить это фото плана?')
    if (!shouldRemove) {
      return
    }

    const nextImages = planSourceImages.filter((_, index) => index !== imageIndex)
    onSetPlanSourceImages(nextImages)
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>План кухни</h1>
          <p>{project.clientName || project.name || 'Проект без названия'}</p>
        </div>

        <button type="button" className="secondary-button" onClick={onBack}>
          Назад в Dashboard
        </button>
      </header>

      <section className="assembly-check-card">
        <h2>Исходный план</h2>
        <p>Загрузите фото техпаспорта или ручного чертежа для анализа геометрии и масштаба.</p>
        {!canGenerate ? (
          <p className="generation-error">
            Генерация заблокирована. Нужно заполнить все обязательные данные:
            {!requirements.hasMoodboard ? ' мудборд;' : ''}
            {!requirements.hasPlanSourceImage ? ' план помещения;' : ''}
            {!requirements.hasManagerReferences ? ' референсы менеджера (материалы или фото кухни);' : ''}
          </p>
        ) : null}
        <p className="material-meta">
          Референсов менеджера: {requirements.managerReferencesCount}
        </p>
        <p className="material-meta">
          Фото плана загружено: {requirements.planSourceImagesCount}
        </p>

        <label className="upload-photo-label" htmlFor="planSourceInput">
          Загрузить план
        </label>

        <input
          id="planSourceInput"
          className="upload-photo-input"
          type="file"
          accept="image/*"
          multiple
          onChange={handlePlanSourceChange}
          disabled={isPlanUploading}
        />
        {isPlanUploading ? <p className="material-meta">Загружаем фото плана в облако...</p> : null}

        {planSourceImages.length > 0 ? (
          <div className="material-preview-wrap">
            {planSourceImages.map((planSourceImage, index) => (
              <div key={`${planSourceImage.fileName || 'plan'}-${index}`}>
                <img
                  src={planSourceImage.imageUrl}
                  alt={planSourceImage.fileName || `План помещения ${index + 1}`}
                  className="material-preview"
                />
                <p className="material-meta">
                  Файл {index + 1}: {planSourceImage.fileName || 'без названия'}
                </p>
                <button
                  type="button"
                  className="small-button"
                  onClick={() => handleRemovePlanSourceImage(index)}
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-material">План пока не загружен</p>
        )}
      </section>

      {generationError ? <p className="generation-error">{generationError}</p> : null}

      <section className="generated-image-card">
        <div className="moodboard-actions plan-actions-column">
          <h2>Коллаж кухни (разные ракурсы)</h2>
          <button
            type="button"
            className="create-button"
            onClick={handleGenerateCollage}
            disabled={isGeneratingCollage || !canGenerate || isPlanUploading}
          >
            {isGeneratingCollage ? 'Генерируем коллаж...' : 'Сгенерировать коллаж'}
          </button>
        </div>
        {collageImageUrl ? (
          <img src={collageImageUrl} alt="Коллаж кухни" className="generated-image" />
        ) : (
          <p className="empty-material">Коллаж еще не создан.</p>
        )}
      </section>

      <section className="generated-image-card">
        <div className="moodboard-actions plan-actions-column">
          <h2>Обмерный план с мебелью</h2>
          <button
            type="button"
            className="create-button"
            onClick={handleGenerateMeasuredPlan}
            disabled={isGeneratingMeasuredPlan || !canGenerate || isPlanUploading}
          >
            {isGeneratingMeasuredPlan ? 'Генерируем план...' : 'Сгенерировать обмерный план'}
          </button>
        </div>
        {measuredPlanImageUrl ? (
          <img src={measuredPlanImageUrl} alt="Обмерный план с мебелью" className="generated-image" />
        ) : (
          <p className="empty-material">Обмерный план еще не создан.</p>
        )}
      </section>

      <section className="generated-image-card">
        <div className="moodboard-actions plan-actions-column">
          <h2>Чертеж</h2>
          <button
            type="button"
            className="create-button"
            onClick={handleGenerateTechnicalDrawing}
            disabled={isGeneratingDrawing || !canGenerate || isPlanUploading}
          >
            {isGeneratingDrawing ? 'Генерируем чертеж...' : 'Сгенерировать чертеж'}
          </button>
        </div>
        {technicalDrawingImageUrl ? (
          <img src={technicalDrawingImageUrl} alt="Чертеж кухни" className="generated-image" />
        ) : (
          <p className="empty-material">Чертеж еще не создан.</p>
        )}
      </section>
    </main>
  )
}

export default PlanGenerationPage
