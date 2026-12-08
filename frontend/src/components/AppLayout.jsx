import { useState } from "react"
import { useLocation } from "react-router-dom"
import Navbar from "./Navbar"

const pageTitles = {
  "/board": "게시판",
  "/my-profile": "프로필",
  "/friends": "친구",
  "/messages": "메시지",
}

function AppLayout({ children }) {
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const pageTitle = pageTitles[location.pathname] 

  return (
    <div className="app-shell">
      <Navbar isOpen={isMenuOpen} onNavigate={() => setIsMenuOpen(false)} />

      {isMenuOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="메뉴 닫기"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <main className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-menu-btn"
              type="button"
              aria-label="메뉴 열기"
              onClick={() => setIsMenuOpen(true)}
            >
              ☰
            </button>
            <h1 className="topbar-title">{pageTitle}</h1>
          </div>

       
        </header>

        <div className="app-content">{children}</div>
      </main>
    </div>
  )
}

export default AppLayout
