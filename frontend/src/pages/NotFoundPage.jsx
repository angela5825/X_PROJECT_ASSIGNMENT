import { Link } from "react-router-dom"

function NotFoundPage() {
  const token = localStorage.getItem("token")

  return (
    <main className="auth-page">
      <section className="not-found-card card chrome-edge">
        <div className="empty-state-icon">404</div>
        <div className="eyebrow">Page Not Found</div>
        <h1 className="not-found-title">페이지를 찾을 수 없습니다.</h1>
        <p className="section-description">
          요청한 주소가 잘못됐거나 페이지가 이동되었습니다.
        </p>
        <Link
          className="btn btn-primary"
          to={token ? "/users" : "/login"}
        >
          {token ? "사용자 목록으로 이동" : "로그인으로 이동"}
        </Link>
      </section>
    </main>
  )
}

export default NotFoundPage
