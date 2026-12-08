import { useCallback, useEffect, useState } from "react"
import UserAvatar from "../components/UserAvatar"

function UserListPage() {
  const [users, setUsers] = useState([])
  const [friendIds, setFriendIds] = useState([])
  const [sentRequestIds, setSentRequestIds] = useState([])

  const [searchId, setSearchId] = useState("")
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [requestingId, setRequestingId] = useState(null)

  const loginId = localStorage.getItem("userId")
  const token = localStorage.getItem("token")

  const loadPageData = useCallback(async () => {
    if (!token) {
      setMessage("로그인이 필요합니다.")
      setIsLoading(false)
      return
    }

    setMessage("")
    setIsLoading(true)

    try {
      const [usersResponse, friendsResponse, sentRequestsResponse] =
        await Promise.all([
          fetch("https://commit-meanwhile-hung-anything.trycloudflare.com/api/users"),
          fetch("https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/friends", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch("https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/sent-requests", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ])

      const [usersData, friendsData, sentRequestsData] = await Promise.all([
        usersResponse.json(),
        friendsResponse.json(),
        sentRequestsResponse.json(),
      ])

      if (!usersResponse.ok) {
        throw new Error(usersData.message || "사용자 조회에 실패했습니다.")
      }

      if (!friendsResponse.ok) {
        throw new Error(
          friendsData.message || "친구 목록 조회에 실패했습니다."
        )
      }

      if (!sentRequestsResponse.ok) {
        throw new Error(
          sentRequestsData.message || "보낸 요청 목록 조회에 실패했습니다."
        )
      }

      const otherUsers = (usersData.users || []).filter(
        (user) => user.id !== loginId
      )

      const currentFriendIds = (friendsData.friends || []).map(
        (friend) => friend.id
      )

      const currentSentRequestIds = (
        sentRequestsData.sentRequests || []
      ).map((user) => user.id)

      setUsers(otherUsers)
      setFriendIds(currentFriendIds)
      setSentRequestIds(currentSentRequestIds)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }, [token, loginId])

  useEffect(() => {
    // 데이터 요청 함수 내부의 상태 변경은 비동기 API 응답을 화면에 반영하기 위한 처리입니다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPageData()
  }, [loadPageData])

  const handleSearch = async (event) => {
    event.preventDefault()

    if (!searchId.trim()) {
      loadPageData()
      return
    }

    setMessage("")
    setIsLoading(true)

    try {
      const response = await fetch(
        `https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/search?searchId=${encodeURIComponent(
          searchId
        )}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "사용자 검색에 실패했습니다.")
      }

      const otherUsers = (data.users || []).filter(
        (user) => user.id !== loginId
      )

      setUsers(otherUsers)

      if (otherUsers.length === 0) {
        setMessage("검색 결과가 없습니다.")
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const sendFriendRequest = async (receiverId) => {
    if (!token) {
      setMessage("친구 요청을 보내려면 로그인이 필요합니다.")
      return
    }

    setMessage("")
    setRequestingId(receiverId)

    try {
      const response = await fetch(
        "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/follow-request",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            receiverId,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "친구 요청에 실패했습니다.")
      }

      setSentRequestIds((previousIds) => [...previousIds, receiverId])
      setMessage(data.message || "친구 요청을 보냈습니다.")
    } catch (error) {
      setMessage(error.message)
    } finally {
      setRequestingId(null)
    }
  }

  const handleShowAll = () => {
    setSearchId("")
    loadPageData()
  }

  return (
    <section className="stack page-section">
      <header className="page-heading">
       
        <h2 className="section-title">새로운 사용자를 찾아보세요</h2>
     
      </header>

      <form className="panel search-toolbar" onSubmit={handleSearch}>
        <label className="search-box search-box-grow" htmlFor="searchId">
          <span className="search-icon">⌕</span>
          <input
            className="input"
            id="searchId"
            type="text"
            value={searchId}
            onChange={(event) => setSearchId(event.target.value)}
            placeholder="검색할 아이디를 입력하세요"
          />
        </label>

        <div className="inline search-toolbar-actions">
          <button className="btn btn-primary" type="submit">
            검색
          </button>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={handleShowAll}
          >
            전체 보기
          </button>
        </div>
      </form>



      {isLoading ? (
        <div className="loading-panel">
          <div className="spinner" />
          <p>사용자 목록을 불러오는 중...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="empty-state">
          <div>
            <div className="empty-state-icon">⌕</div>
            <p className="empty-state-title">표시할 사용자가 없습니다.</p>
            <p>검색어를 바꾸거나 전체 보기를 눌러보세요.</p>
          </div>
        </div>
      ) : (
        <div className="user-grid">
          {users.map((user) => {
            const isFriend = friendIds.includes(user.id)
            const isRequestSent = sentRequestIds.includes(user.id)
            const isRequesting = requestingId === user.id

            return (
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
                  <button
                    className={`btn btn-sm ${
                      isFriend || isRequestSent
                        ? "btn-secondary"
                        : "btn-primary"
                    }`}
                    type="button"
                    onClick={() => sendFriendRequest(user.id)}
                    disabled={isFriend || isRequestSent || isRequesting}
                  >
                    {isFriend
                      ? "친구"
                      : isRequestSent
                        ? "요청 보냄"
                        : isRequesting
                          ? "요청 중..."
                          : "친구 요청"}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default UserListPage
