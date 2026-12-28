import { useEffect } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'
import Sidebar from './Sidebar'
import Toast from './Toast'

export default function Layout() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  // On phones the whole page scrolls. Start new pages at the top, but leave the
  // browser to restore Back and Forward.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigationType])

  return (
    <div className="app">
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <Sidebar />
      <main id="content" tabIndex={-1}>
        <Outlet />
      </main>
      <Toast />
    </div>
  )
}
