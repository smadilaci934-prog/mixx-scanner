import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProjectList from '../ProjectList'

describe('ProjectList', () => {
  it('shows empty state when there are no projects', () => {
    render(
      <ProjectList
        projects={[]}
        onOpenMaterialsClick={() => {}}
        onOpenKitchenPhotoClick={() => {}}
        onOpenMoodboardClick={() => {}}
      />,
    )

    expect(screen.getByText('Пока нет проектов. Нажмите "Новый проект".')).toBeInTheDocument()
  })

  it('opens primary and dropdown actions for project', async () => {
    const user = userEvent.setup()
    const onOpenMaterialsClick = vi.fn()
    const onOpenKitchenPhotoClick = vi.fn()
    const onOpenMoodboardClick = vi.fn()

    render(
      <ProjectList
        projects={[
          {
            id: 7,
            clientName: 'Тест',
            createdAt: new Date().toISOString(),
            kitchenType: 'Линейная (прямая)',
            kitchenDesignStyle: 'Классика',
          },
        ]}
        onOpenMaterialsClick={onOpenMaterialsClick}
        onOpenKitchenPhotoClick={onOpenKitchenPhotoClick}
        onOpenMoodboardClick={onOpenMoodboardClick}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Открыть проект' }))
    expect(onOpenMaterialsClick).toHaveBeenCalledWith(7, 'all')

    await user.click(screen.getByRole('button', { name: 'Действия' }))

    await user.click(screen.getByRole('button', { name: 'Материалы' }))
    expect(onOpenMaterialsClick).toHaveBeenCalledWith(7, 'materials')

    await user.click(screen.getByRole('button', { name: 'Действия' }))
    await user.click(screen.getByRole('button', { name: 'Оборудование' }))
    expect(onOpenMaterialsClick).toHaveBeenCalledWith(7, 'equipment')

    await user.click(screen.getByRole('button', { name: 'Действия' }))
    await user.click(screen.getByRole('button', { name: 'Фурнитура' }))
    expect(onOpenMaterialsClick).toHaveBeenCalledWith(7, 'fittings')

    await user.click(screen.getByRole('button', { name: 'Действия' }))
    await user.click(screen.getByRole('button', { name: 'Фото кухонь' }))
    expect(onOpenKitchenPhotoClick).toHaveBeenCalledWith(7)

    await user.click(screen.getByRole('button', { name: 'Действия' }))
    await user.click(screen.getByRole('button', { name: 'Мудборд' }))
    expect(onOpenMoodboardClick).toHaveBeenCalledWith(7)
  })
})

