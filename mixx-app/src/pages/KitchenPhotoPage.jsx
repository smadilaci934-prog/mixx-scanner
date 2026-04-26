import { useState } from 'react'
import { uploadImageFileToSupabase } from '../lib/imageUpload'

function KitchenPhotoPage({ project, onBack, onSaveKitchenPhoto }) {
  const [uploadError, setUploadError] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  async function handlePhotoChange(event) {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) {
      return
    }

    try {
      setUploadError('')
      setIsUploading(true)

      const uploadedImage = await uploadImageFileToSupabase(selectedFile, 'kitchen-photo')
      onSaveKitchenPhoto({
        fileName: selectedFile.name,
        imageUrl: uploadedImage.imageUrl,
      })
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Не удалось загрузить фото кухни')
    } finally {
      setIsUploading(false)
      event.target.value = ''
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Фото кухни</h1>
          <p>{project.clientName || project.name || 'Проект без названия'}</p>
        </div>

        <button type="button" className="secondary-button" onClick={onBack}>
          Назад в Dashboard
        </button>
      </header>

      <section className="kitchen-photo-card">
        <p className="kitchen-photo-warning">
          Кухня не редактируется. Только оригинальное изображение.
        </p>
        <p className="kitchen-photo-note">
          Это пример уже готовой кухни: если у клиента есть референс на примете
          или если менеджер подготовил пример самостоятельно.
        </p>

        <label className="upload-photo-label" htmlFor="kitchenPhotoInput">
          Загрузить фото кухни
        </label>

        <input
          id="kitchenPhotoInput"
          className="upload-photo-input"
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          disabled={isUploading}
        />

        {uploadError ? <p className="generation-error">{uploadError}</p> : null}
        {isUploading ? <p className="material-meta">Загружаем в облако...</p> : null}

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
    </main>
  )
}

export default KitchenPhotoPage
