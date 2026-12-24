import { Suspense, useEffect } from 'react'
import { lazyPage } from './lib/lazy'
import { Navigate, Route, Routes } from 'react-router'
import { Loader } from '@cloudflare/kumo'
import { useSession } from './lib/session'
import { Login } from './pages/Login'
import { Shell } from './layout/Shell'
import { Overview } from './pages/Overview'
import { ContentList } from './pages/ContentList'

const pages = {
  eventEditor: () => import('./pages/EventEditor'),
  eventsSettings: () => import('./pages/EventsSettings'),
  roleEditor: () => import('./pages/RoleEditor'),
  careersSettings: () => import('./pages/CareersSettings'),
  materialEditor: () => import('./pages/MaterialEditor'),
  brandEditor: () => import('./pages/BrandEditor'),
  materialsSettings: () => import('./pages/MaterialsSettings'),
  projectEditor: () => import('./pages/ProjectEditor'),
  projectsSettings: () => import('./pages/ProjectsSettings'),
  homeSettings: () => import('./pages/HomeSettings'),
  aboutSettings: () => import('./pages/AboutSettings'),
  siteSettings: () => import('./pages/SiteSettings'),
  media: () => import('./pages/Media'),
  users: () => import('./pages/Users'),
  profile: () => import('./pages/Profile'),
}
const EventEditor = lazyPage(pages.eventEditor)
const EventsSettings = lazyPage(pages.eventsSettings)
const RoleEditor = lazyPage(pages.roleEditor)
const CareersSettings = lazyPage(pages.careersSettings)
const MaterialEditor = lazyPage(pages.materialEditor)
const BrandEditor = lazyPage(pages.brandEditor)
const MaterialsSettings = lazyPage(pages.materialsSettings)
const ProjectEditor = lazyPage(pages.projectEditor)
const ProjectsSettings = lazyPage(pages.projectsSettings)
const HomeSettings = lazyPage(pages.homeSettings)
const AboutSettings = lazyPage(pages.aboutSettings)
const SiteSettings = lazyPage(pages.siteSettings)
const Media = lazyPage(pages.media)
const Users = lazyPage(pages.users)
const Profile = lazyPage(pages.profile)

/** Once signed in, fetch the other pages while the browser has nothing else to do, so opening them is instant. */
function usePrefetchPages(on: boolean) {
  useEffect(() => {
    if (!on) return
    const run = () => Object.values(pages).forEach((load) => void load().catch(() => {}))
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1))
    const id = setTimeout(() => idle(run, { timeout: 4000 }), 800)
    return () => clearTimeout(id)
  }, [on])
}

export function App() {
  const { user } = useSession()
  usePrefetchPages(!!user)
  if (user === undefined) return <Splash />
  if (user === null) return <Login />
  return (
    <Shell>
      <Suspense fallback={<Splash inline />}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/materials" element={<ContentList key="material" kind="material" />} />
          <Route path="/materials/settings" element={<MaterialsSettings />} />
          <Route path="/materials/:id" element={<MaterialEditor />} />
          <Route path="/brands" element={<ContentList key="brand" kind="brand" />} />
          <Route path="/brands/:id" element={<BrandEditor />} />
          <Route path="/events" element={<ContentList key="event" kind="event" />} />
          <Route path="/events/settings" element={<EventsSettings />} />
          <Route path="/events/:id" element={<EventEditor />} />
          <Route path="/projects" element={<ContentList key="project" kind="project" />} />
          <Route path="/projects/settings" element={<ProjectsSettings />} />
          <Route path="/projects/:id" element={<ProjectEditor />} />
          <Route path="/careers" element={<ContentList key="role" kind="role" />} />
          <Route path="/careers/settings" element={<CareersSettings />} />
          <Route path="/careers/:id" element={<RoleEditor />} />
          <Route path="/home/settings" element={<HomeSettings />} />
          <Route path="/about/settings" element={<AboutSettings />} />
          <Route path="/site/settings" element={<SiteSettings />} />
          <Route path="/media" element={<Media />} />
          <Route path="/users" element={user.role === 'admin' ? <Users /> : <Navigate to="/" replace />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Shell>
  )
}

function Splash({ inline }: { inline?: boolean }) {
  return (
    <div className={`grid place-items-center ${inline ? 'py-32' : 'h-full'}`}>
      <Loader size="lg" />
    </div>
  )
}
