import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CreateProjectPage from '../CreateProjectPage'

describe('CreateProjectPage', () => {
  it('shows validation for required fields', async () => {
    const user = userEvent.setup()

    render(<CreateProjectPage onCancel={() => {}} onSaveProject={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Сохранить проект' }))

    expect(screen.getByText('Введите имя клиента')).toBeInTheDocument()
    expect(screen.getByText('Введите размер стены 1')).toBeInTheDocument()
  })

  it('submits form values when required fields are filled', async () => {
    const user = userEvent.setup()
    const onSaveProject = vi.fn()

    render(<CreateProjectPage onCancel={() => {}} onSaveProject={onSaveProject} />)

    await user.type(screen.getByLabelText('Имя клиента *'), 'Анна')
    await user.type(screen.getByLabelText('Размер стены 1 *'), '3200')
    await user.selectOptions(screen.getByLabelText(/Тип кухни/i), 'П-образная')
    await user.selectOptions(screen.getByLabelText(/Стиль дизайна кухни/i), 'Классика')

    await user.click(screen.getByRole('button', { name: 'Сохранить проект' }))

    expect(onSaveProject).toHaveBeenCalledTimes(1)
    expect(onSaveProject).toHaveBeenCalledWith(
      expect.objectContaining({
        clientName: 'Анна',
        wallSize1: '3200',
        kitchenType: 'П-образная',
        kitchenDesignStyle: 'Классика',
      }),
    )
  })
})
