import { useState } from 'react'

const UI_TEXT = {
  emptyState: '\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u0432. \u041D\u0430\u0436\u043C\u0438\u0442\u0435 "\u041D\u043E\u0432\u044B\u0439 \u043F\u0440\u043E\u0435\u043A\u0442".',
  projectFallback: '\u041F\u0440\u043E\u0435\u043A\u0442 \u0431\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F',
  phoneLabel: '\u0422\u0435\u043B\u0435\u0444\u043E\u043D',
  notSpecified: '\u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D',
  kitchenTypeLabel: '\u0422\u0438\u043F \u043A\u0443\u0445\u043D\u0438',
  kitchenStyleLabel: '\u0421\u0442\u0438\u043B\u044C \u043A\u0443\u0445\u043D\u0438',
  wallSize1Label: '\u0420\u0430\u0437\u043C\u0435\u0440 \u0441\u0442\u0435\u043D\u044B 1',
  wallSize2Label: '\u0420\u0430\u0437\u043C\u0435\u0440 \u0441\u0442\u0435\u043D\u044B 2',
  commentLabel: '\u041A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439',
  commentFallback: '\u043D\u0435\u0442 \u043A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0435\u0432',
  createdLabel: '\u0421\u043E\u0437\u0434\u0430\u043D',
  openProject: '\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0440\u043E\u0435\u043A\u0442',
  actions: '\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044F',
  materials: '\u041C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B',
  equipment: '\u041E\u0431\u043E\u0440\u0443\u0434\u043E\u0432\u0430\u043D\u0438\u0435',
  fittings: '\u0424\u0443\u0440\u043D\u0438\u0442\u0443\u0440\u0430',
  photos: '\u0424\u043E\u0442\u043E \u043A\u0443\u0445\u043E\u043D\u044C',
  moodboard: '\u041C\u0443\u0434\u0431\u043E\u0440\u0434',
  plan: '\u041F\u043B\u0430\u043D',
}

function ProjectList({
  projects,
  onOpenMaterialsClick,
  onOpenKitchenPhotoClick,
  onOpenMoodboardClick,
  onOpenPlanGenerationClick,
}) {
  const [openMenuProjectId, setOpenMenuProjectId] = useState(null)

  if (projects.length === 0) {
    return <p className="empty-state">{UI_TEXT.emptyState}</p>
  }

  function toggleMenu(projectId) {
    setOpenMenuProjectId((previousId) => (previousId === projectId ? null : projectId))
  }

  function openMaterials(projectId, section) {
    setOpenMenuProjectId(null)
    onOpenMaterialsClick(projectId, section)
  }

  function openKitchenPhoto(projectId) {
    setOpenMenuProjectId(null)
    onOpenKitchenPhotoClick(projectId)
  }

  function openMoodboard(projectId) {
    setOpenMenuProjectId(null)
    onOpenMoodboardClick(projectId)
  }

  function openPlanGeneration(projectId) {
    setOpenMenuProjectId(null)
    onOpenPlanGenerationClick(projectId)
  }

  return (
    <ul className="projects-list">
      {projects.map((project) => (
        <li key={project.id} className="project-card">
          <h3>{project.clientName || project.name || UI_TEXT.projectFallback}</h3>
          <p>{UI_TEXT.phoneLabel}: {project.clientPhone || UI_TEXT.notSpecified}</p>
          <p>{UI_TEXT.kitchenTypeLabel}: {project.kitchenType || UI_TEXT.notSpecified}</p>
          <p>{UI_TEXT.kitchenStyleLabel}: {project.kitchenDesignStyle || UI_TEXT.notSpecified}</p>
          <p>{UI_TEXT.wallSize1Label}: {project.wallSize1 || UI_TEXT.notSpecified}</p>
          <p>{UI_TEXT.wallSize2Label}: {project.wallSize2 || UI_TEXT.notSpecified}</p>
          <p>{UI_TEXT.commentLabel}: {project.managerComment || UI_TEXT.commentFallback}</p>
          <p>
            {UI_TEXT.createdLabel}: {new Date(project.createdAt).toLocaleString('ru-RU', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>

          <div className="project-actions-row">
            <button
              type="button"
              className="small-button project-open-button"
              onClick={() => onOpenMaterialsClick(project.id, 'all')}
            >
              {UI_TEXT.openProject}
            </button>

            <div className="project-actions-menu">
              <button
                type="button"
                className="small-button project-menu-trigger"
                onClick={() => toggleMenu(project.id)}
                aria-expanded={openMenuProjectId === project.id}
              >
                {UI_TEXT.actions}
              </button>

              {openMenuProjectId === project.id ? (
                <div className="project-menu-list">
                  <button type="button" className="small-button" onClick={() => openMaterials(project.id, 'materials')}>
                    {UI_TEXT.materials}
                  </button>
                  <button type="button" className="small-button" onClick={() => openMaterials(project.id, 'equipment')}>
                    {UI_TEXT.equipment}
                  </button>
                  <button type="button" className="small-button" onClick={() => openMaterials(project.id, 'fittings')}>
                    {UI_TEXT.fittings}
                  </button>
                  <button type="button" className="small-button" onClick={() => openKitchenPhoto(project.id)}>
                    {UI_TEXT.photos}
                  </button>
                  <button type="button" className="small-button" onClick={() => openMoodboard(project.id)}>
                    {UI_TEXT.moodboard}
                  </button>
                  <button type="button" className="small-button" onClick={() => openPlanGeneration(project.id)}>
                    {UI_TEXT.plan}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default ProjectList

