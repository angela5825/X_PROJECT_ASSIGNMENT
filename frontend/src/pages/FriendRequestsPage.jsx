import { useCallback, useEffect, useState } from "react"
import UserAvatar from "../components/UserAvatar"

function FriendRequestsPage() {
  const [requests, setRequests] = useState([])
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)

  const token = localStorage.getItem("token")

  const getReceivedRequests = useCallback(async () => {
    if (!token) {
      setMessage("로그인이 필요합니다.")
      setIsLoading(false)
      return
    }

    setMessage("")
    setIsLoading(true)

    try {
      const response = await fetch(
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/follow-requests",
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
          data.message || "친구 요청 목록을 불러오지 못했습니다."
        )
      }

      setRequests(data.receivedRequests || [])
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    // 데이터 요청 함수 내부의 상태 변경은 비동기 API 응답을 화면에 반영하기 위한 처리입니다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getReceivedRequests()
  }, [getReceivedRequests])

  const acceptRequest = async (senderId) => {
    setMessage("")
    setProcessingId(senderId)

    try {
      const response = await fetch(
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/follow-accept",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            senderId,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "친구 요청을 수락하지 못했습니다."
        )
      }

      setRequests((previousRequests) =>
        previousRequests.filter((user) => user.id !== senderId)
      )

      setMessage(data.message || "친구 요청을 수락했습니다.")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setProcessingId(null)
    }
  }

  const rejectRequest = async (senderId) => {
    setMessage("")
    setProcessingId(senderId)

    try {
      const response = await fetch(
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/follow-request",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            senderId,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "친구 요청을 거절하지 못했습니다."
        )
      }

      setRequests((previousRequests) =>
        previousRequests.filter((user) => user.id !== senderId)
      )

      setMessage(data.message || "친구 요청을 거절했습니다.")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <section className="stack page-section">
      <header className="page-heading page-heading-spread">
        <div>
     
          <h2 className="section-title">받은 친구 요청</h2>
       
        </div>
        <span className="badge badge-accent">{requests.length}개</span>
      </header>

     

      {isLoading ? (
        <div className="loading-panel">
          <div className="spinner" />
          <p>친구 요청을 불러오는 중...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div>
            <div className="empty-state-icon">↓</div>
            <p className="empty-state-title">받은 친구 요청이 없습니다.</p>
            <p>새로운 요청이 오면 이곳에 표시됩니다.</p>
          </div>
        </div>
      ) : (
        <section className="card chrome-edge">
          <div className="request-list">
            {requests.map((user) => (
              <article className="request-item" key={user._id}>
                <UserAvatar user={user} size="avatar-lg" />

                <div className="request-content">
                  <div className="spread request-heading">
                    <div>
                      <p className="user-card-name">{user.name}</p>
                      <p className="user-card-id">@{user.id}</p>
                    </div>
                    <span className="badge">새 요청</span>
                  </div>

                  <p className="user-card-message request-message">
                    {user.intro || "소개가 없습니다."}
                  </p>

                  <div className="request-actions">
                    <button
                      className="btn btn-primary btn-sm"
                      type="button"
                      onClick={() => acceptRequest(user.id)}
                      disabled={processingId === user.id}
                    >
                      {processingId === user.id ? "처리 중..." : "수락"}
                    </button>

                    <button
                      className="btn btn-secondary btn-sm"
                      type="button"
                      onClick={() => rejectRequest(user.id)}
                      disabled={processingId === user.id}
                    >
                      거절
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  )
}

export default FriendRequestsPage
