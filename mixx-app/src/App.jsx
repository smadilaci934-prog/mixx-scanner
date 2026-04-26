import { useEffect, useState } from 'react'
import DashboardPage from './pages/DashboardPage'
import CreateProjectPage from './pages/CreateProjectPage'
import MaterialsPage from './pages/MaterialsPage'
import KitchenPhotoPage from './pages/KitchenPhotoPage'
import MoodboardPage from './pages/MoodboardPage'
import PlanGenerationPage from './pages/PlanGenerationPage'
import { createProject, getProjects, saveProjects } from './lib/projectStorage'

const THEME_KEY = 'kitchen-theme'
const THEME_LABEL_EVENING = '\u0412\u0435\u0447\u0435\u0440\u043D\u044F\u044F \u0442\u0435\u043C\u0430'
const THEME_LABEL_LIGHT = '\u0423\u0442\u0440\u0435\u043D\u043D\u044F\u044F \u0442\u0435\u043C\u0430'

function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY)

  if (savedTheme === 'light' || savedTheme === 'evening') {
    return savedTheme
  }

  return 'evening'
}

function App() {
  const [projects, setProjects] = useState(getProjects())
  const [screenName, setScreenName] = useState('dashboard')
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [materialsEntrySection, setMaterialsEntrySection] = useState('materials')
  const [themeName, setThemeName] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeName)
    localStorage.setItem(THEME_KEY, themeName)
  }, [themeName])

  function handleToggleTheme() {
    setThemeName((previousThemeName) => (
      previousThemeName === 'evening' ? 'light' : 'evening'
    ))
  }

  function handleOpenCreateProject() {
    setScreenName('create-project')
  }

  function handleCancelCreateProject() {
    setScreenName('dashboard')
  }

  function handleSaveProject(projectFormValues) {
    const newProject = createProject(projectFormValues)
    const updatedProjects = [newProject, ...projects]

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
    setScreenName('dashboard')
  }

  function handleUpdateProjectDetails(nextProjectDetails) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      return {
        ...project,
        ...nextProjectDetails,
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function handleOpenMaterials(projectId, entrySection = 'materials') {
    setActiveProjectId(projectId)
    setMaterialsEntrySection(entrySection)
    setScreenName('materials')
  }

  function handleOpenKitchenPhoto(projectId) {
    setActiveProjectId(projectId)
    setScreenName('kitchen-photo')
  }

  function handleOpenMoodboard(projectId) {
    setActiveProjectId(projectId)
    setScreenName('moodboard')
  }

  function handleOpenPlanGeneration(projectId) {
    setActiveProjectId(projectId)
    setScreenName('plan-generation')
  }

  function handleBackToDashboard() {
    setScreenName('dashboard')
  }

  function handleUpdateMaterial(blockKey, nextMaterialData) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      return {
        ...project,
        materials: {
          ...(project.materials || {}),
          [blockKey]: nextMaterialData,
        },
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function handleToggleChecklistItem(sectionKey, itemName) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      const currentSection = project[sectionKey] || {}
      const nextValue = !currentSection[itemName]

      return {
        ...project,
        [sectionKey]: {
          ...currentSection,
          [itemName]: nextValue,
        },
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function handleSaveKitchenPhoto(kitchenPhotoData) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      return {
        ...project,
        kitchenPhoto: kitchenPhotoData,
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function handleSaveGeneratedMoodboard(generatedMoodboardData) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      return {
        ...project,
        generatedMoodboard: generatedMoodboardData,
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function handleSavePlanSourceImage(planSourceImageData) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      const previousImages = Array.isArray(project.planSourceImages)
        ? project.planSourceImages
        : (project.planSourceImage ? [project.planSourceImage] : [])
      const nextImages = [
        ...previousImages,
        ...(Array.isArray(planSourceImageData) ? planSourceImageData : [planSourceImageData]),
      ].filter((image) => Boolean(image?.imageUrl))

      return {
        ...project,
        planSourceImage: nextImages[0] || null,
        planSourceImages: nextImages,
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function handleSetPlanSourceImages(planSourceImages) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      const nextImages = (Array.isArray(planSourceImages) ? planSourceImages : [])
        .filter((image) => Boolean(image?.imageUrl))

      return {
        ...project,
        planSourceImage: nextImages[0] || null,
        planSourceImages: nextImages,
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function handleSaveGeneratedPlanPack(generatedPlanPackData) {
    const updatedProjects = projects.map((project) => {
      if (project.id !== activeProjectId) {
        return project
      }

      return {
        ...project,
        generatedPlanPack: generatedPlanPackData,
      }
    })

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
  }

  function renderDashboard() {
    return (
      <DashboardPage
        projects={projects}
        onCreateProjectClick={handleOpenCreateProject}
        onOpenMaterialsClick={handleOpenMaterials}
        onOpenKitchenPhotoClick={handleOpenKitchenPhoto}
        onOpenMoodboardClick={handleOpenMoodboard}
        onOpenPlanGenerationClick={handleOpenPlanGeneration}
      />
    )
  }

  let screenContent = renderDashboard()

  if (screenName === 'create-project') {
    screenContent = (
      <CreateProjectPage
        onCancel={handleCancelCreateProject}
        onSaveProject={handleSaveProject}
      />
    )
  } else if (screenName === 'materials') {
    const activeProject = projects.find((project) => project.id === activeProjectId)

    if (!activeProject) {
      screenContent = renderDashboard()
    } else {
      screenContent = (
        <MaterialsPage
          project={activeProject}
          initialSection={materialsEntrySection}
          onBack={handleBackToDashboard}
          onUpdateProjectDetails={handleUpdateProjectDetails}
          onUpdateMaterial={handleUpdateMaterial}
          onToggleChecklistItem={handleToggleChecklistItem}
          onSaveKitchenPhoto={handleSaveKitchenPhoto}
        />
      )
    }
  } else if (screenName === 'kitchen-photo') {
    const activeProject = projects.find((project) => project.id === activeProjectId)

    if (!activeProject) {
      screenContent = renderDashboard()
    } else {
      screenContent = (
        <KitchenPhotoPage
          project={activeProject}
          onBack={handleBackToDashboard}
          onSaveKitchenPhoto={handleSaveKitchenPhoto}
        />
      )
    }
  } else if (screenName === 'moodboard') {
    const activeProject = projects.find((project) => project.id === activeProjectId)

    if (!activeProject) {
      screenContent = renderDashboard()
    } else {
      screenContent = (
        <MoodboardPage
          project={activeProject}
          onBack={handleBackToDashboard}
          onSaveGeneratedMoodboard={handleSaveGeneratedMoodboard}
        />
      )
    }
  } else if (screenName === 'plan-generation') {
    const activeProject = projects.find((project) => project.id === activeProjectId)

    if (!activeProject) {
      screenContent = renderDashboard()
    } else {
      screenContent = (
        <PlanGenerationPage
          project={activeProject}
          onBack={handleBackToDashboard}
          onSavePlanSourceImage={handleSavePlanSourceImage}
          onSetPlanSourceImages={handleSetPlanSourceImages}
          onSaveGeneratedPlanPack={handleSaveGeneratedPlanPack}
        />
      )
    }
  }

  return (
    <>
      <button type="button" className="theme-switch" onClick={handleToggleTheme}>
        {themeName === 'evening' ? THEME_LABEL_EVENING : THEME_LABEL_LIGHT}
      </button>
      {screenContent}
    </>
  )
}

export default App
