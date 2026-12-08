import { useCallback, useEffect, useMemo, useState } from "react"
import UserAvatar from "../components/UserAvatar"
import { useNavigate } from "react-router-dom"

const API_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users"

function FriendsPage() {
  const [users, setUsers] = useState([])
  const [friends, setFriends] = useState([])
  const [sentRequests, setSentRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [searchId, setSearchId] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)

  const token = localStorage.getItem("token")
  const loginId = localStorage.getItem("userId")

  const authHeaders = useMemo(
    () => ({ Authorization: `Bearer ${token}` }),
    [token]
  )

  const navigate = useNavigate()

  const loadFriendData = useCallback(async () => {
    if (!token) {
      setMessage("로그인이 필요합니다.")
      setIsLoading(false)
      return
    }

    setMessage("")
    setIsLoading(true)

    try {
      const [usersResponse, friendsResponse, sentResponse, receivedResponse] =
        await Promise.all([
          fetch(API_URL),
          fetch(`${API_URL}/friends`, { headers: authHeaders }),
          fetch(`${API_URL}/sent-requests`, { headers: authHeaders }),
          fetch(`${API_URL}/follow-requests`, { headers: authHeaders }),
        ])

      const [usersData, friendsData, sentData, receivedData] =
        await Promise.all([
          usersResponse.json(),
          friendsResponse.json(),
          sentResponse.json(),
          receivedResponse.json(),
        ])

      if (!usersResponse.ok) throw new Error(usersData.message || "사용자 목록 조회에 실패했습니다.")
      if (!friendsResponse.ok) throw new Error(friendsData.message || "친구 목록 조회에 실패했습니다.")
      if (!sentResponse.ok) throw new Error(sentData.message || "보낸 요청 조회에 실패했습니다.")
      if (!receivedResponse.ok) throw new Error(receivedData.message || "받은 요청 조회에 실패했습니다.")

      setUsers((usersData.users || []).filter((user) => user.id !== loginId))
      setFriends(friendsData.friends || [])
      setSentRequests(sentData.sentRequests || [])
      setReceivedRequests(receivedData.receivedRequests || [])
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }, [authHeaders, loginId, token])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFriendData()
  }, [loadFriendData])

  const searchUsers = async (event) => {
    event.preventDefault()

    if (!searchId.trim()) {
      await loadFriendData()
      return
    }

    setIsLoading(true)
    setMessage("")

    try {
      const response = await fetch(
        `${API_URL}/search?searchId=${encodeURIComponent(searchId.trim())}`
      )
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "사용자 검색에 실패했습니다.")

      const results = (data.users || []).filter((user) => user.id !== loginId)
      setUsers(results)
      setActiveTab("all")
      if (results.length === 0) setMessage("검색 결과가 없습니다.")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const sendRequest = async (receiverId) => {
    setProcessingId(receiverId)
    setMessage("")
    try {
      const response = await fetch(`${API_URL}/follow-request`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "친구 요청에 실패했습니다.")

      const requestedUser = users.find((user) => user.id === receiverId)
      if (requestedUser) setSentRequests((previous) => [...previous, requestedUser])
      setMessage("친구 요청을 보냈습니다.")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setProcessingId(null)
    }
  }

  const cancelRequest = async (receiverId) => {
    setProcessingId(receiverId)
    setMessage("")
    try {
      const response = await fetch(`${API_URL}/follow-request`, {
        method: "DELETE",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "친구 요청 취소에 실패했습니다.")

      setSentRequests((previous) => previous.filter((user) => user.id !== receiverId))
      setMessage("친구 요청을 취소했습니다.")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setProcessingId(null)
    }
  }

  const deleteFriend = async (friendId) => {
    if (!window.confirm(`@${friendId}님을 친구 목록에서 삭제하시겠습니까?`)) return

    setProcessingId(friendId)
    setMessage("")
    try {
      const response = await fetch(`${API_URL}/friends`, {
        method: "DELETE",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ friendId }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "친구 삭제에 실패했습니다.")

      setFriends((previous) => previous.filter((user) => user.id !== friendId))
      setMessage("친구를 삭제했습니다.")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setProcessingId(null)
    }
  }

  const handleRequest = async (senderId, type) => {
    setProcessingId(senderId)
    setMessage("")
    try {
      const isAccept = type === "accept"
      const response = await fetch(
        `${API_URL}/${isAccept ? "follow-accept" : "follow-request"}`,
        {
          method: isAccept ? "POST" : "DELETE",
          headers: { ...authHeaders, "Content-Type": "application/json" },
          body: JSON.stringify({ senderId }),
        }
      )
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || `친구 요청 ${isAccept ? "수락" : "거절"}에 실패했습니다.`)

      const requestUser = receivedRequests.find((user) => user.id === senderId)
      setReceivedRequests((previous) => previous.filter((user) => user.id !== senderId))
      if (isAccept && requestUser) setFriends((previous) => [...previous, requestUser])
      setMessage(`친구 요청을 ${isAccept ? "수락" : "거절"}했습니다.`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setProcessingId(null)
    }
  }

  const friendIds = useMemo(() => new Set(friends.map((friend) => friend.id)), [friends])
  const sentIds = useMemo(() => new Set(sentRequests.map((user) => user.id)), [sentRequests])
  const displayedUsers = activeTab === "friends" ? friends : users

  // 디엠창 만들기
  const openChat = async (friend) => {
    const token = localStorage.getItem("token")

    try {
      const response = await fetch(
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/chat/rooms/direct",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            friendId: friend._id,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "채팅방을 열지 못했습니다."
        )
      }

      navigate(`/messages/${data.chatRoom._id}`)
    } catch (error) {
      console.error("채팅방 생성 오류:", error)
      alert(error.message)
    }
  }

  return (
    <section className="friend-management-page">
      <div className="friend-main-column">
        <form className="friend-search" onSubmit={searchUsers}>
          <span className="search-icon">⌕</span>
          <input
            className="input"
            value={searchId}
            onChange={(event) => setSearchId(event.target.value)}
            placeholder="아이디 검색"
          />
          <button className="btn btn-primary btn-sm" type="submit">검색</button>
        </form>

        <div className="friend-tabs">
          <button
            className={`friend-tab ${activeTab === "all" ? "is-active" : ""}`}
            type="button"
            onClick={() => setActiveTab("all")}
          >
            전체 친구
          </button>
          <button
            className={`friend-tab ${activeTab === "friends" ? "is-active" : ""}`}
            type="button"
            onClick={() => setActiveTab("friends")}
          >
            친구 목록
          </button>
        </div>

        {message && <p className="feedback-message" role="status">{message}</p>}

        {isLoading ? (
          <div className="loading-panel"><div className="spinner" /><p>친구 정보를 불러오는 중...</p></div>
        ) : displayedUsers.length === 0 ? (
          <div className="empty-state"><div><div className="empty-state-icon">◎</div><p className="empty-state-title">표시할 사용자가 없습니다.</p></div></div>
        ) : (
          <div className="friend-card-grid">
            {displayedUsers.map((user) => {
              const isFriend = friendIds.has(user.id)
              const isSent = sentIds.has(user.id)
              const isProcessing = processingId === user.id

              return (
                <article className="compact-friend-card" key={user._id || user.id}>
                  <UserAvatar user={user} />
                  <div className="compact-friend-copy">
                    <p className="user-card-name">{user.name}</p>
                    <p className="user-card-id">@{user.id}</p>
                  </div>

                  {activeTab === "friends" ? (
                    <div>
                      <button className="btn btn-primary btn-sm" type="button" onClick={() => openChat(user)}>
                        메시지
                      </button>
                      <button className="btn btn-secondary btn-sm" type="button" onClick={() => deleteFriend(user.id)} disabled={isProcessing}>
                        {isProcessing ? "처리 중" : "친구 삭제"}
                      </button>
                    </div>
                  ) : isFriend ? (
                    <span className="friend-state">친구</span>
                  ) : isSent ? (
                    <button className="btn btn-secondary btn-sm" type="button" onClick={() => cancelRequest(user.id)} disabled={isProcessing}>
                      {isProcessing ? "취소 중" : "취소"}
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" type="button" onClick={() => sendRequest(user.id)} disabled={isProcessing}>
                      {isProcessing ? "요청 중" : "친구 요청"}
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>

      <aside className="received-request-panel">
        <div className="received-request-heading">
          <div>
            <h2>받은 친구 요청</h2>
            <p>수락 시 친구 목록에 추가됩니다.</p>
          </div>
          <span className="badge badge-accent">{receivedRequests.length}</span>
        </div>

        {receivedRequests.length === 0 ? (
          <div className="request-empty">받은 친구 요청이 없습니다.</div>
        ) : (
          <div className="received-request-list">
            {receivedRequests.map((user) => (
              <article className="received-request-item" key={user._id || user.id}>
                <UserAvatar user={user} size="avatar-sm" />
                <div className="received-request-copy">
                  <p className="user-card-name">{user.name}</p>
                  <p className="user-card-id">@{user.id}</p>
                  <div className="request-actions">
                    <button className="btn btn-primary btn-sm" type="button" onClick={() => handleRequest(user.id, "accept")} disabled={processingId === user.id}>수락</button>
                    <button className="btn btn-secondary btn-sm" type="button" onClick={() => handleRequest(user.id, "reject")} disabled={processingId === user.id}>거절</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </aside>
    </section>
  )
}

export default FriendsPage
