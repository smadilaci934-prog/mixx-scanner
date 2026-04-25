import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MaterialBlock from '../MaterialBlock'

describe('MaterialBlock', () => {
  it('selects material from price list and calls onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <MaterialBlock
        blockKey="countertop"
        blockTitle="Столешница"
        value={null}
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Выбрать из прайса' }))
    await user.click(screen.getByRole('button', { name: 'Дуб светлый' }))

    expect(onChange).toHaveBeenCalledWith(
      'countertop',
      expect.objectContaining({
        sourceType: 'price',
        materialName: 'Дуб светлый',
      }),
    )
  })

  it('renders preview for selected value', () => {
    render(
      <MaterialBlock
        blockKey="sink"
        blockTitle="Мойка"
        value={{
          sourceType: 'gallery',
          materialName: 'sink.png',
          imageUrl: 'data:image/png;base64,abc',
        }}
        onChange={() => {}}
      />,
    )

    expect(screen.getByRole('img', { name: 'sink.png' })).toBeInTheDocument()
    expect(screen.getByText('Источник: Галерея')).toBeInTheDocument()
  })
})
