import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"


const SERVER_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com"


// DB에 저장된 이미지 경로를 브라우저에서 사용할 전체 주소로 변환
const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return ""
  }

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("blob:")
  ) {
    return imagePath
  }

  return `${SERVER_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`
}


function MyProfilePage() {
  const navigate = useNavigate()

  const [birth, setBirth] = useState("")
  const [intro, setIntro] = useState("")
  const [profileImage, setProfileImage] = useState(null)
  const [preview, setPreview] = useState("")

  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const token = localStorage.getItem("token")


  // 로그인한 사용자의 현재 프로필 조회
  useEffect(() => {
    const fetchMyProfile = async () => {
      if (!token) {
        alert("로그인이 필요합니다.")
        navigate("/login")
        return
      }

      try {
        const response = await fetch(
          `${SERVER_URL}/api/users/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const data = await response.json()

        if (response.status === 401) {
          localStorage.removeItem("token")
          alert(data.message || "로그인이 만료되었습니다.")
          navigate("/login")
          return
        }

        if (!response.ok) {
          throw new Error(
            data.message || "프로필 정보를 불러오지 못했습니다."
          )
        }

        setBirth(data.user.birth?.slice(0, 10) || "")
        setIntro(data.user.intro || "")
        setPreview(getImageUrl(data.user.profileImage))
      } catch (error) {
        setMessage(error.message)
        setMessageType("error")
      } finally {
        setIsLoading(false)
      }
    }

    fetchMyProfile()
  }, [navigate, token])


  // 미리보기용 임시 이미지 주소 정리
  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview)
      }
    }
  }, [preview])


  // 사용자가 새로 선택한 프로필 이미지 미리보기
  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    if (!file.type.startsWith("image/")) {
      setMessage("이미지 파일만 선택할 수 있습니다.")
      setMessageType("error")
      event.target.value = ""
      return
    }

    setMessage("")
    setMessageType("")
    setProfileImage(file)
    setPreview(URL.createObjectURL(file))
  }


  // 로그인한 사용자의 프로필 수정
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!token) {
      alert("로그인이 필요합니다.")
      navigate("/login")
      return
    }

    setMessage("")
    setMessageType("")
    setIsSubmitting(true)

    const formData = new FormData()

    formData.append("birth", birth)
    formData.append("intro", intro)

    if (profileImage) {
      formData.append("profileImage", profileImage)
    }

    try {
      const response = await fetch(
        `${SERVER_URL}/api/users/me/profile`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        localStorage.removeItem("token")
        alert(data.message || "로그인이 만료되었습니다.")
        navigate("/login")
        return
      }

      if (!response.ok) {
        throw new Error(
          data.message || "프로필 저장에 실패했습니다."
        )
      }

      setBirth(data.user.birth?.slice(0, 10) || "")
      setIntro(data.user.intro || "")
      setProfileImage(null)
      setPreview(getImageUrl(data.user.profileImage))

      setMessage("프로필이 수정되었습니다.")
      setMessageType("success")
    } catch (error) {
      setMessage(error.message)
      setMessageType("error")
    } finally {
      setIsSubmitting(false)
    }
  }


  if (isLoading) {
    return (
      <main className="auth-page auth-page-simple">
        <section className="auth-form-panel auth-form-panel-single profile-form-panel">
          <div className="auth-form-wrap profile-form-wrap">
            <p>프로필 정보를 불러오는 중입니다.</p>
          </div>
        </section>
      </main>
    )
  }


  return (
    <main className="auth-page auth-page-simple">
      <section className="auth-form-panel auth-form-panel-single profile-form-panel">
        <div className="auth-form-wrap profile-form-wrap">
          <header className="auth-form-header">
            <h2 className="auth-form-title">프로필 수정</h2>

            <p className="auth-form-subtitle">
              친구 목록에 표시될 정보를 수정하세요.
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

              {preview && (
                <img
                  className="profile-image-preview"
                  src={preview}
                  alt="프로필 이미지 미리보기"
                  width="120"
                  height="120"
                />
              )}

              <label className="avatar-upload" htmlFor="profileImage">
                <span className="avatar-upload-icon">＋</span>

                <strong>
                  {profileImage
                    ? profileImage.name
                    : "새 이미지 선택"}
                </strong>

                <span>
                  변경하지 않으면 현재 프로필 사진이 유지됩니다.
                </span>
              </label>

              <input
                className="sr-only"
                id="profileImage"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>

            {message && (
              <p
                className={
                  messageType === "error"
                    ? "feedback-message is-error"
                    : "feedback-message is-success"
                }
                role={messageType === "error" ? "alert" : "status"}
              >
                {message}
              </p>
            )}

            <button
              className="btn btn-primary btn-lg btn-block"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "저장 중..." : "프로필 수정"}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}

export default MyProfilePage