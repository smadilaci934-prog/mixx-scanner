import { useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { generateMoodboardImage } from '../lib/moodboardGeneration'
import { uploadImageSourceToSupabase } from '../lib/imageUpload'

function getFilledMaterialsCount(project) {
  const materialKeys = ['countertop', 'topKitchen', 'bottomKitchen', 'socle']

  return materialKeys.filter((key) => project.materials?.[key]?.imageUrl).length
}

function getSelectedCount(itemsObject) {
  return Object.values(itemsObject || {}).filter((value) => Boolean(value)).length
}

function MoodboardPage({ project, onBack, onSaveGeneratedMoodboard }) {
  const generatedImage = project.generatedMoodboard?.imageUrl || ''
  const generatedCardRef = useRef(null)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [isGeneratingImage, setIsGeneratingImage] = useState(false)
  const [generationError, setGenerationError] = useState('')

  const filledMaterialsCount = getFilledMaterialsCount(project)
  const equipmentCount = getSelectedCount(project.equipmentItems)
  const fittingsCount = getSelectedCount(project.fittingsItems)
  const hasKitchenPhoto = Boolean(project.kitchenPhoto?.imageUrl)

  async function handleDownloadPdf() {
    if (!generatedImage || !generatedCardRef.current || isExportingPdf) {
      return
    }

    try {
      setIsExportingPdf(true)

      const canvas = await html2canvas(generatedCardRef.current, {
        useCORS: true,
        scale: 2,
        backgroundColor: '#0d0d12',
      })

      const imageData = canvas.toDataURL('image/png')
      const pdfWidth = 297
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      const pdf = new jsPDF('landscape', 'mm', 'a4')

      pdf.addImage(imageData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`moodboard-${project.id}.pdf`)
    } finally {
      setIsExportingPdf(false)
    }
  }

  async function handleGenerateMoodboard() {
    if (isGeneratingImage) {
      return
    }

    try {
      setIsGeneratingImage(true)
      setGenerationError('')

      const result = await generateMoodboardImage(project)
      const uploadedImage = await uploadImageSourceToSupabase(
        result.imageUrl,
        'generated/moodboard',
        `moodboard-${project.id}`,
      )

      onSaveGeneratedMoodboard({
        imageUrl: uploadedImage.imageUrl,
        prompt: result.prompt,
        referencesCount: result.referencesCount,
        createdAt: new Date().toISOString(),
      })
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Не удалось собрать мудборд')
    } finally {
      setIsGeneratingImage(false)
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Мудборд</h1>
          <p>{project.clientName || project.name || 'Проект без названия'}</p>
        </div>

        <div className="moodboard-actions">
          <button
            type="button"
            className="create-button"
            onClick={handleGenerateMoodboard}
            disabled={isGeneratingImage}
          >
            {isGeneratingImage
              ? 'Собираем...'
              : generatedImage
                ? 'Пересобрать мудборд'
                : 'Собрать мудборд'}
          </button>

          <button
            type="button"
            className="create-button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf || !generatedImage}
          >
            {isExportingPdf ? 'Готовим PDF...' : 'Скачать PDF'}
          </button>

          <button type="button" className="secondary-button" onClick={onBack}>
            Назад в Dashboard
          </button>
        </div>
      </header>

      <section className="assembly-check-card">
        <h2>Проверка сборки (Все учтено? Надо что-то добавить или изменить? Можно редактировать через кнопку «Открыть проект».)</h2>
        <ul>
          <li>Шаг 1: Фото кухни — {hasKitchenPhoto ? 'загружено' : 'не загружено'}</li>
          <li>Шаг 2: Материалы — {filledMaterialsCount} из 4 заполнено</li>
          <li>Шаг 3: Оборудование — {equipmentCount} позиций выбрано</li>
          <li>Шаг 4: Фурнитура — {fittingsCount} позиций выбрано</li>
          <li>Шаг 5: Сборка в один финальный мудборд</li>
        </ul>
      </section>

      {generationError ? <p className="generation-error">{generationError}</p> : null}

      <section className="generated-image-card" ref={generatedCardRef}>
        <h2>Готовый мудборд (одна картинка)</h2>
        {generatedImage ? (
          <img src={generatedImage} alt="Готовый мудборд" className="generated-image" />
        ) : (
          <p className="empty-material">Пока не собрано. Нажмите «Собрать мудборд».</p>
        )}
      </section>
    </main>
  )
}

export default MoodboardPage
