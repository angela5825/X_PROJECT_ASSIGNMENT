import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"



function ProfilePage() {
  const { userId } = useParams()
  const navigate = useNavigate()

  const [birth, setBirth] = useState("")
  const [intro, setIntro] = useState("")
  const [profileImage, setProfileImage] = useState(null)

  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    setMessage("")
    setIsSubmitting(true)

    const formData = new FormData()

    formData.append("birth", birth)
    formData.append("intro", intro)

    if (profileImage) {
      formData.append("profileImage", profileImage)
    }

    try {
      const response = await fetch(
        `https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/profile/${userId}`,
        {
          method: "PUT",
          body: formData,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "프로필 저장에 실패했습니다.")
      }

      alert("프로필 등록이 완료되었습니다.")
      navigate("/login")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (

  <main className="auth-page auth-page-simple">
    <section className="auth-form-panel auth-form-panel-single profile-form-panel">
      <div className="auth-form-wrap profile-form-wrap">
        <header className="auth-form-header">
          <h2 className="auth-form-title">프로필 등록</h2>
          <p className="auth-form-subtitle">
            친구 목록에 표시될 정보를 완성하세요.
          </p>
        </header>

        <form className="form" onSubmit={handleSubmit}>
          <label className="form-field" htmlFor="birth">
            <span className="form-label">생일</span>
            <input
              className="input"
              id="birth"
              type="date"
              value={birth}
              onChange={(event) => setBirth(event.target.value)}
              required
            />
          </label>

          <label className="form-field" htmlFor="intro">
            <span className="form-label">한 줄 소개</span>
            <input
              className="input"
              id="intro"
              type="text"
              value={intro}
              onChange={(event) => setIntro(event.target.value)}
              placeholder="자신을 간단히 소개해주세요"
              required
            />
          </label>

          <div className="form-field">
            <span className="form-label">프로필 사진</span>

            <label className="avatar-upload" htmlFor="profileImage">
              <span className="avatar-upload-icon">＋</span>

              <strong>
                {profileImage ? profileImage.name : "이미지 선택"}
              </strong>

              <span>JPG, PNG 등의 이미지 파일을 선택하세요.</span>
            </label>

            <input
              className="sr-only"
              id="profileImage"
              type="file"
              accept="image/*"
              onChange={(event) => {
                setProfileImage(event.target.files?.[0] || null)
              }}
            />
          </div>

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
            {isSubmitting ? "저장 중..." : "프로필 저장"}
          </button>
        </form>
      </div>
    </section>
  </main>
)
      
    
  
}

export default ProfilePage
