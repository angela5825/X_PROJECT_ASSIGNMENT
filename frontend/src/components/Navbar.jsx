import { Link, useLocation, useNavigate } from "react-router-dom"
import UserAvatar from "./UserAvatar"

const navigationItems = [
  { to: "/board", icon: "▧", text: "게시판" },
  { to: "/my-profile", icon: "◇", text: "프로필" },
  { to: "/friends", icon: "◎", text: "친구" },
  { to: "/messages", icon: "◇", text: "메시지" },
]

function Navbar({ isOpen = false, onNavigate }) {
  const navigate = useNavigate()
  const location = useLocation()

  const name = localStorage.getItem("name") || "로그인 사용자"
  const userId = localStorage.getItem("userId") || "user"

  const handleLogout = () => {
    const shouldLogout = window.confirm("로그아웃하시겠습니까?")
    if (!shouldLogout) return

    localStorage.removeItem("token")
    localStorage.removeItem("userId")
    localStorage.removeItem("name")
    navigate("/login")
  }

  return (
    <aside className={`app-sidebar ${isOpen ? "is-open" : ""}`}>
      <Link className="brand" to="/friends" onClick={onNavigate}>
        <div className="brand-mark">X</div>
        <div className="brand-copy">
          <p className="brand-name">X Project</p>
        
        </div>
      </Link>

      <nav className="nav-group" aria-label="메인 메뉴">
       

        {navigationItems.map((item) => {
          const isActive = location.pathname === item.to

          return (
            <Link
              className={`nav-item ${isActive ? "is-active" : ""}`}
              to={item.to}
              key={item.to}
              onClick={onNavigate}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.text}</span>
            </Link>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-profile">
          <UserAvatar user={{ name }} size="avatar-sm" />
          <div className="sidebar-profile-copy">
            <p className="sidebar-profile-name">{name}</p>
            <p className="sidebar-profile-id">@{userId}</p>
          </div>
          <button
            className="icon-btn logout-button"
            type="button"
            title="로그아웃"
            aria-label="로그아웃"
            onClick={handleLogout}
          >
          로그아웃
          </button>
        </div>
      </div>
    </aside>
  )
}

export default Navbar
