import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { createProject, getProjects, saveProjects } from './lib/projectStorage'
import { fetchProjectsFromSupabase, syncProjectsToSupabase } from './lib/supabaseProjects'

const THEME_KEY = 'kitchen-theme'
const THEME_LABEL_EVENING = '\u0412\u0435\u0447\u0435\u0440\u043D\u044F\u044F \u0442\u0435\u043C\u0430'
const THEME_LABEL_LIGHT = '\u0423\u0442\u0440\u0435\u043D\u043D\u044F\u044F \u0442\u0435\u043C\u0430'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const CreateProjectPage = lazy(() => import('./pages/CreateProjectPage'))
const MaterialsPage = lazy(() => import('./pages/MaterialsPage'))
const KitchenPhotoPage = lazy(() => import('./pages/KitchenPhotoPage'))
const MoodboardPage = lazy(() => import('./pages/MoodboardPage'))
const PlanGenerationPage = lazy(() => import('./pages/PlanGenerationPage'))


function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY)

  if (savedTheme === 'light' || savedTheme === 'evening') {
    return savedTheme
  }

  return 'evening'
}

function App() {
  const [projects, setProjects] = useState(() => getProjects())
  const [screenName, setScreenName] = useState('dashboard')
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [materialsEntrySection, setMaterialsEntrySection] = useState('materials')
  const [themeName, setThemeName] = useState(getInitialTheme)
  const initialProjectsRef = useRef(projects)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeName)
    localStorage.setItem(THEME_KEY, themeName)
  }, [themeName])

  useEffect(() => {
    let isCancelled = false

    async function loadProjectsFromSupabase() {
      try {
        const cloudProjects = await fetchProjectsFromSupabase()
        if (isCancelled) {
          return
        }

        if (cloudProjects.length === 0) {
          if (initialProjectsRef.current.length > 0) {
            await syncProjectsToSupabase(initialProjectsRef.current)
          }
          return
        }

        const localProjectsById = new Map(initialProjectsRef.current.map((project) => [project.id, project]))
        const cloudProjectsWithLocalState = cloudProjects.map((cloudProject) => {
          const localProject = localProjectsById.get(cloudProject.id)
          if (!localProject) {
            return cloudProject
          }

          return {
            ...cloudProject,
            kitchenDesignStyle: localProject.kitchenDesignStyle || cloudProject.kitchenDesignStyle,
            equipmentItems: localProject.equipmentItems || cloudProject.equipmentItems,
            fittingsItems: localProject.fittingsItems || cloudProject.fittingsItems,
            generatedMoodboard: cloudProject.generatedMoodboard
              ? { ...(localProject.generatedMoodboard || {}), ...cloudProject.generatedMoodboard }
              : (localProject.generatedMoodboard || null),
            generatedPlanPack: cloudProject.generatedPlanPack
              ? { ...(localProject.generatedPlanPack || {}), ...cloudProject.generatedPlanPack }
              : (localProject.generatedPlanPack || null),
          }
        })

        const cloudProjectIds = new Set(cloudProjectsWithLocalState.map((project) => project.id))
        const localOnlyProjects = initialProjectsRef.current
          .filter((project) => !cloudProjectIds.has(project.id))
        const mergedProjects = [...cloudProjectsWithLocalState, ...localOnlyProjects]

        setProjects(mergedProjects)
        saveProjects(mergedProjects)

        if (localOnlyProjects.length > 0) {
          await syncProjectsToSupabase(localOnlyProjects)
        }
      } catch (error) {
        console.error('Supabase sync init failed:', error)
      }
    }

    loadProjectsFromSupabase()

    return () => {
      isCancelled = true
    }
  }, [])

  function persistProjects(nextProjects) {
    setProjects(nextProjects)
    saveProjects(nextProjects)
    syncProjectsToSupabase(nextProjects).catch((error) => {
      console.error('Supabase sync failed:', error)
    })
  }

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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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

    persistProjects(updatedProjects)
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
            key={activeProject.id}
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
      <Suspense fallback={null}>
        {screenContent}
      </Suspense>
    </>
  )
}

export default App

