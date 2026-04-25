import { useState } from 'react'

const KITCHEN_LAYOUT_OPTIONS = [
  {
    value: 'Линейная (прямая)',
    description: 'Мебель вдоль одной стены, подходит для небольших помещений.',
  },
  {
    value: 'Угловая (Г-образная)',
    description: 'Самый популярный вариант, хорошо зонирует пространство.',
  },
  {
    value: 'П-образная',
    description: 'Гарнитур по трем стенам, обеспечивает максимум рабочих поверхностей.',
  },
  {
    value: 'Островная',
    description: 'Кухня с дополнительным рабочим столом по центру (для больших помещений).',
  },
  {
    value: 'Полуостровная',
    description: 'Вариант с барной стойкой, выступающей из основной зоны.',
  },
]

const KITCHEN_STYLE_OPTIONS = [
  {
    value: 'Классика',
    description: 'Натуральные материалы, элегантность.',
  },
  {
    value: 'Современные',
    description: 'Минимализм, хай-тек (глянец, металл), скандинавский, джапанди.',
  },
  {
    value: 'Деревенские',
    description: 'Прованс, кантри.',
  },
]

function CreateProjectPage({ onCancel, onSaveProject }) {
  const [formValues, setFormValues] = useState({
    clientName: '',
    clientPhone: '',
    kitchenType: KITCHEN_LAYOUT_OPTIONS[0].value,
    kitchenDesignStyle: KITCHEN_STYLE_OPTIONS[0].value,
    wallSize1: '',
    wallSize2: '',
    managerComment: '',
  })
  const [formErrors, setFormErrors] = useState({})

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}

    if (!formValues.clientName.trim()) {
      nextErrors.clientName = 'Введите имя клиента'
    }

    if (!formValues.wallSize1.trim()) {
      nextErrors.wallSize1 = 'Введите размер стены 1'
    }

    setFormErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    onSaveProject(formValues)
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Новый проект кухни</h1>
          <p>Заполните данные клиента и параметры кухни</p>
        </div>
      </header>

      <form className="project-form" onSubmit={handleSubmit}>
        <label className="form-field" htmlFor="clientName">
          Имя клиента *
          <input
            id="clientName"
            name="clientName"
            value={formValues.clientName}
            onChange={handleInputChange}
            placeholder="Например: Анна Иванова"
          />
          {formErrors.clientName ? <span className="field-error">{formErrors.clientName}</span> : null}
        </label>

        <label className="form-field" htmlFor="clientPhone">
          Номер телефона клиента
          <input
            id="clientPhone"
            name="clientPhone"
            value={formValues.clientPhone}
            onChange={handleInputChange}
            placeholder="Например: +7 900 000-00-00"
          />
        </label>

        <label className="form-field" htmlFor="kitchenType">
          Тип кухни
          <select
            id="kitchenType"
            name="kitchenType"
            value={formValues.kitchenType}
            onChange={handleInputChange}
          >
            {KITCHEN_LAYOUT_OPTIONS.map((layoutOption) => (
              <option key={layoutOption.value} value={layoutOption.value}>
                {layoutOption.value}
              </option>
            ))}
          </select>

          <p className="layout-title">Основные виды планировки кухонного гарнитура:</p>
          <ul className="layout-list">
            {KITCHEN_LAYOUT_OPTIONS.map((layoutOption) => (
              <li key={layoutOption.value}>
                <strong>{layoutOption.value}:</strong> {layoutOption.description}
              </li>
            ))}
          </ul>
        </label>

        <label className="form-field" htmlFor="kitchenDesignStyle">
          Стиль дизайна кухни
          <select
            id="kitchenDesignStyle"
            name="kitchenDesignStyle"
            value={formValues.kitchenDesignStyle}
            onChange={handleInputChange}
          >
            {KITCHEN_STYLE_OPTIONS.map((styleOption) => (
              <option key={styleOption.value} value={styleOption.value}>
                {styleOption.value}
              </option>
            ))}
          </select>

          <p className="layout-title">Стили дизайна кухни:</p>
          <ul className="layout-list">
            {KITCHEN_STYLE_OPTIONS.map((styleOption) => (
              <li key={styleOption.value}>
                <strong>{styleOption.value}:</strong> {styleOption.description}
              </li>
            ))}
          </ul>
        </label>

        <label className="form-field" htmlFor="wallSize1">
          Размер стены 1 *
          <input
            id="wallSize1"
            name="wallSize1"
            value={formValues.wallSize1}
            onChange={handleInputChange}
            placeholder="Например: 3200 мм"
          />
          {formErrors.wallSize1 ? <span className="field-error">{formErrors.wallSize1}</span> : null}
        </label>

        <label className="form-field" htmlFor="wallSize2">
          Размер стены 2
          <input
            id="wallSize2"
            name="wallSize2"
            value={formValues.wallSize2}
            onChange={handleInputChange}
            placeholder="Например: 1800 мм"
          />
        </label>

        <label className="form-field" htmlFor="managerComment">
          Комментарий менеджера
          <textarea
            id="managerComment"
            name="managerComment"
            rows="4"
            value={formValues.managerComment}
            onChange={handleInputChange}
            placeholder="Особые пожелания клиента, сроки, детали..."
          />
        </label>

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>
            Отмена
          </button>
          <button type="submit" className="create-button">
            Сохранить проект
          </button>
        </div>
      </form>
    </main>
  )
}

export default CreateProjectPage
