import { useId, useRef, useState } from 'react'
import { uploadImageFileToSupabase } from '../lib/imageUpload'
import { TEST_PRICE_MATERIALS } from '../lib/materialsConfig'

function MaterialBlock({ blockKey, blockTitle, value, onChange }) {
  const [isPriceListOpen, setIsPriceListOpen] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const galleryInputRef = useRef(null)
  const cameraInputRef = useRef(null)
  const galleryInputId = useId()
  const cameraInputId = useId()

  function setValue(nextValue) {
    onChange(blockKey, nextValue)
  }

  function handleSelectFromPrice(material) {
    setValue({
      sourceType: 'price',
      materialName: material.name,
      imageUrl: material.previewUrl,
    })
    setIsPriceListOpen(false)
    setUploadError('')
  }

  async function handleSelectFromFile(event, sourceType) {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) {
      return
    }

    try {
      setUploadError('')
      setIsUploading(true)
      const uploadedImage = await uploadImageFileToSupabase(selectedFile, `materials/${blockKey}`)
      setValue({
        sourceType,
        materialName: selectedFile.name,
        imageUrl: uploadedImage.imageUrl,
      })
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Не удалось загрузить изображение')
    } finally {
      setIsUploading(false)
      event.target.value = ''
    }
  }

  return (
    <article className="material-card">
      <h3>{blockTitle}</h3>

      <div className="material-actions">
        <button
          type="button"
          className="small-button"
          onClick={() => setIsPriceListOpen((previousValue) => !previousValue)}
        >
          Выбрать из прайса
        </button>

        <button
          type="button"
          className="small-button"
          onClick={() => galleryInputRef.current?.click()}
          disabled={isUploading}
        >
          Загрузить из галереи
        </button>

        <button
          type="button"
          className="small-button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={isUploading}
        >
          Сделать фото
        </button>
      </div>

      {uploadError ? <p className="generation-error">{uploadError}</p> : null}
      {isUploading ? <p className="material-meta">Загружаем в облако...</p> : null}

      {isPriceListOpen ? (
        <ul className="price-list">
          {TEST_PRICE_MATERIALS.map((material) => (
            <li key={material.id}>
              <button
                type="button"
                className="price-item"
                onClick={() => handleSelectFromPrice(material)}
              >
                {material.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <input
        id={galleryInputId}
        ref={galleryInputRef}
        className="hidden-input"
        type="file"
        accept="image/*"
        onChange={(event) => handleSelectFromFile(event, 'gallery')}
      />

      <input
        id={cameraInputId}
        ref={cameraInputRef}
        className="hidden-input"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(event) => handleSelectFromFile(event, 'camera')}
      />

      {value?.imageUrl ? (
        <div className="material-preview-wrap">
          <img src={value.imageUrl} alt={value.materialName || blockTitle} className="material-preview" />
          <p className="material-meta">
            Источник: {value.sourceType === 'price' ? 'Прайс' : value.sourceType === 'camera' ? 'Камера' : 'Галерея'}
          </p>
          <p className="material-meta">Выбрано: {value.materialName || 'без названия'}</p>
        </div>
      ) : (
        <p className="empty-material">Материал пока не выбран</p>
      )}
    </article>
  )
}

export default MaterialBlock
