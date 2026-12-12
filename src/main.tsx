import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import './styles/global.css'
import { getUser, logEvent, resetAll, verifyUser } from './store'
import { registerSW, syncPush } from './lib/push'
import Splash from './pages/Splash'
import Login from './pages/Login'
import Home from './pages/Home'
import Feed from './pages/Feed'
import Write from './pages/Write'
import Camera from './pages/Camera'
import Upload from './pages/Upload'
import PostDetail from './pages/PostDetail'
import My from './pages/My'
import Points from './pages/Points'
import Settings from './pages/Settings'
import NotReadyModal from './components/NotReady'

function RequireUser({ children }: { children: React.ReactElement }) {
  return getUser() ? children : <Navigate to="/login" replace />
}

function Reset() {
  const nav = useNavigate()
  useEffect(() => {
    resetAll()
    nav('/login', { replace: true })
  }, [nav])
  return null
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    logEvent('screen_view', { path: pathname })
  }, [pathname])
  return null
}

registerSW()
verifyUser().then((ok) => {
  if (ok) syncPush()
  else if (getUser() === null && !/#\/(login|reset)?$/.test(location.hash) && location.hash !== '') location.hash = '#/login'
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ScrollTop />
      <div className="app">
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset" element={<Reset />} />
          <Route path="/home" element={<RequireUser><Home /></RequireUser>} />
          <Route path="/feed" element={<RequireUser><Feed /></RequireUser>} />
          <Route path="/write" element={<RequireUser><Write /></RequireUser>} />
          <Route path="/camera" element={<RequireUser><Camera /></RequireUser>} />
          <Route path="/upload" element={<RequireUser><Upload /></RequireUser>} />
          <Route path="/post/:id" element={<RequireUser><PostDetail /></RequireUser>} />
          <Route path="/my" element={<RequireUser><My /></RequireUser>} />
          <Route path="/points" element={<RequireUser><Points /></RequireUser>} />
          <Route path="/routine-points" element={<RequireUser><Points mode="routine" /></RequireUser>} />
          <Route path="/settings" element={<RequireUser><Settings /></RequireUser>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <NotReadyModal />
      </div>
    </HashRouter>
  </StrictMode>,
)
