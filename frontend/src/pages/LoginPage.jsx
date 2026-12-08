import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"


function LoginPage() {
  const [formData, setFormData] = useState({
    id: "",
    password: "",
  })

  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setMessage("")
    setIsSubmitting(true)

    try {
      const response = await fetch(
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "로그인에 실패했습니다.")
      }

      localStorage.setItem("token", data.token)
      localStorage.setItem("userId", data.userId)
      localStorage.setItem("name", data.name)
      // userId  → 회원가입 ID (@abc123)
      // mongoId → MongoDB _id (채팅에서 사용)
      localStorage.setItem("mongoId", data.mongoId)


      navigate("/users")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }


  return (
    <main className="auth-page auth-page-simple">
      <section className="auth-form-panel auth-form-panel-single">
        <div className="auth-form-wrap">
          <h2 className="auth-form-title">로그인</h2>

          <form className="form" onSubmit={handleSubmit}>
            <label className="form-field" htmlFor="loginId">
              <span className="form-label">아이디</span>
              <input
                className="input"
                id="loginId"
                name="id"
                type="text"
                value={formData.id}
                onChange={handleChange}
                placeholder="아이디를 입력하세요"
                required
              />
            </label>

            <label className="form-field" htmlFor="loginPassword">
              <span className="form-label">비밀번호</span>
              <input
                className="input"
                id="loginPassword"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="비밀번호를 입력하세요"
                required
              />
            </label>

            {message && (
              <p className="feedback-message is-error" role="alert">
                {message}
              </p>
            )}

            <button
              className="btn btn-primary btn-lg btn-block"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "로그인 중..." : "로그인"}
            </button>
          </form>

          <p className="auth-switch">
            아직 회원이 아닌가요? <Link to="/signup">회원가입</Link>
          </p>
        </div>
      </section>
    </main>
  )







}

export default LoginPage
