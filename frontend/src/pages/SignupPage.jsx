import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"


function SignupPage() {
  const [formData, setFormData] = useState({
    name: "",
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
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/signup",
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
        throw new Error(data.message || "회원가입에 실패했습니다.")
      }

      navigate(`/profile/${data.userId}`)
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
        <h2 className="auth-form-title">회원가입</h2>

         <form className="form" onSubmit={handleSubmit}>
        <label className="form-field" htmlFor="name">
          <span className="form-label">이름</span>
          <input
            className="input"
            id="name"
            name="name"
            type="text"
            placeholder="이름을 입력하세요"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </label>

        <label className="form-field" htmlFor="userId">
          <span className="form-label">아이디</span>
          <input
            className="input"
            id="userId"
            name="id"
            type="text"
            placeholder="3자 이상 입력하세요"
            value={formData.id}
            onChange={handleChange}
            minLength={3}
            required
          />
        </label>

        <label className="form-field" htmlFor="password">
          <span className="form-label">비밀번호</span>
          <input
            className="input"
            id="password"
            name="password"
            type="password"
            placeholder="4자 이상 입력하세요"
            value={formData.password}
            onChange={handleChange}
            minLength={4}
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
          {isSubmitting ? "처리 중..." : "프로필 등록으로 이동"}
        </button>
      </form>

        <p className="auth-switch">
          이미 계정이 있나요? <Link to="/login">로그인</Link>
        </p>
      </div>
    </section>
  </main>
   
    
  )
}

export default SignupPage
