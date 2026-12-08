import { Link } from "react-router-dom"

function AuthShell({
  kicker,
  title,
  outlineTitle,
  description,
  children,
}) {
  return (
    <main className="auth-page">
      <section className="auth-shell">
        <div className="auth-visual">
          <div className="auth-visual-content">
            <Link className="auth-brand-link" to="/login">
              X Network
            </Link>
            <div className="auth-kicker">{kicker}</div>
            <h1 className="auth-title">
              {title}
              <br />
              <span>{outlineTitle}</span>
            </h1>
            <p className="auth-description">{description}</p>
          </div>

          <div className="auth-metric-row">
            <div className="auth-metric">
              <strong>1:1</strong>
              <span>Friend Network</span>
            </div>
            <div className="auth-metric">
              <strong>LIVE</strong>
              <span>Community</span>
            </div>
            <div className="auth-metric">
              <strong>∞</strong>
              <span>Connection</span>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrap">{children}</div>
        </div>
      </section>
    </main>
  )
}

export default AuthShell
