import ProjectList from '../components/ProjectList'

function DashboardPage({
  projects,
  onCreateProjectClick,
  onOpenMaterialsClick,
  onOpenKitchenPhotoClick,
  onOpenMoodboardClick,
  onOpenPlanGenerationClick,
}) {
  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Kitchen Manager</h1>
          <p>Список проектов кухонь</p>
        </div>

        <button type="button" className="create-button" onClick={onCreateProjectClick}>
          Новый проект
        </button>
      </header>

      <section>
        <ProjectList
          projects={projects}
          onOpenMaterialsClick={onOpenMaterialsClick}
          onOpenKitchenPhotoClick={onOpenKitchenPhotoClick}
          onOpenMoodboardClick={onOpenMoodboardClick}
          onOpenPlanGenerationClick={onOpenPlanGenerationClick}
        />
      </section>
    </main>
  )
}

export default DashboardPage
