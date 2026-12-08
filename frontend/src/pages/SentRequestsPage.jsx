import { useCallback, useEffect, useState } from "react"
import UserAvatar from "../components/UserAvatar"

function SentRequestsPage() {
  const [sentRequests, setSentRequests] = useState([])
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  const token = localStorage.getItem("token")

  const getSentRequests = useCallback(async () => {
    if (!token) {
      setMessage("로그인이 필요합니다.")
      setIsLoading(false)
      return
    }

    setMessage("")
    setIsLoading(true)

    try {
      const response = await fetch(
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/sent-requests",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "보낸 요청 목록을 불러오지 못했습니다."
        )
      }

      setSentRequests(data.sentRequests || [])
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    // 데이터 요청 함수 내부의 상태 변경은 비동기 API 응답을 화면에 반영하기 위한 처리입니다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getSentRequests()
  }, [getSentRequests])

  return (
    <section className="stack page-section">
      <header className="page-heading page-heading-spread">
        <div>
         
          <h2 className="section-title">보낸 친구 요청</h2>
         
        </div>
        <span className="badge badge-accent">{sentRequests.length}개</span>
      </header>

      {message && (
        <p className="feedback-message" role="status">
          {message}
        </p>
      )}

      {isLoading ? (
        <div className="loading-panel">
          <div className="spinner" />
          <p>보낸 요청 목록을 불러오는 중...</p>
        </div>
      ) : sentRequests.length === 0 ? (
        <div className="empty-state">
          <div>
            <div className="empty-state-icon">↑</div>
            <p className="empty-state-title">보낸 친구 요청이 없습니다.</p>
            <p>사용자 목록에서 새로운 친구 요청을 보내보세요.</p>
          </div>
        </div>
      ) : (
        <div className="user-grid">
          {sentRequests.map((user) => (
            <article className="user-card" key={user._id}>
              <UserAvatar user={user} />

              <div className="user-card-copy">
                <p className="user-card-name">{user.name}</p>
                <p className="user-card-id">@{user.id}</p>
                <p className="user-card-message">
                  {user.intro || "소개가 없습니다."}
                </p>
              </div>

              <div className="user-card-actions">
                <span className="status-chip">
                  <span className="status-dot away" />
                  수락 대기
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default SentRequestsPage
