import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import UserAvatar from "../components/UserAvatar"
import ChatRoom from "./ChatRoomPage"

const API_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com/api/chat"

function MessagesPage() {
    const [rooms, setRooms] = useState([])
    const [message, setMessage] = useState("")
    const [isLoading, setIsLoading] = useState(true)

    const navigate = useNavigate()

    const token = localStorage.getItem("token")
    const myMongoId = localStorage.getItem("mongoId")

    const [activeTab, setActiveTab] = useState("direct")
    const [friends, setFriends] = useState([])
    const [selectedFriends, setSelectedFriends] = useState([])
    const [showGroupModal, setShowGroupModal] = useState(false)
    const [selectedRoomId, setSelectedRoomId] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")

    // 채팅방 목록 조회
    const loadRooms = useCallback(async () => {
        setIsLoading(true)
        setMessage("")

        try {
            const response = await fetch(
                `${API_URL}/rooms`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "채팅방을 불러오지 못했습니다."
                )
            }

            setRooms(
                data.chatRooms ||
                data.rooms ||
                []
            )
        } catch (error) {
            console.error(
                "채팅방 목록 조회 오류:",
                error
            )

            setMessage(error.message)
        } finally {
            setIsLoading(false)
        }
    }, [token])

    const loadFriends = async () => {
        try {
            const response = await fetch(
                "https://commit-meanwhile-hung-anything.trycloudflare.com/api/users/friends",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "친구 목록 조회 실패"
                )
            }

            setFriends(data.friends || [])
        }
        catch (error) {
            console.error("친구 목록 조회 오류:", error)
            setMessage(error.message)
        }
    }

    useEffect(() => {
        loadRooms()
        loadFriends()
    }, [loadRooms])

    // 1:1 채팅 상대방
    const getOtherMember = (room) => {
        if (room.type !== "direct") {
            return null
        }

        return room.members?.find(
            (member) =>
                String(member._id) !==
                String(myMongoId)
        )
    }

    // 채팅방 이름
    const getRoomName = (room) => {
        if (room.type === "group") {
            return room.members
                ?.filter(
                    (member) =>
                        String(member._id) !== String(myMongoId)
                )
                .map((member) => member.name)
                .join(", ") || "그룹 채팅"
        }

        const otherMember = getOtherMember(room)

        return otherMember?.name || "사용자"
    }

    // 사용자 아이디
    const getRoomUserId = (room) => {
        if (room.type === "group") {
            return `${room.members?.length || 0}명`
        }

        const otherMember =
            getOtherMember(room)

        return otherMember?.id
            ? `@${otherMember.id}`
            : ""
    }

    // 시간 표시
    const formatTime = (date) => {
        if (!date) return ""

        const target = new Date(date)
        const today = new Date()

        const isToday =
            target.getFullYear() ===
            today.getFullYear() &&
            target.getMonth() ===
            today.getMonth() &&
            target.getDate() ===
            today.getDate()

        if (isToday) {
            return target.toLocaleTimeString(
                "ko-KR",
                {
                    hour: "2-digit",
                    minute: "2-digit",
                }
            )
        }

        return target.toLocaleDateString(
            "ko-KR",
            {
                month: "2-digit",
                day: "2-digit",
            }
        )
    }

    const createGroupRoom = async () => {
        try {
            const token = localStorage.getItem("token")

            const response = await fetch(
                "https://commit-meanwhile-hung-anything.trycloudflare.com/api/chat/rooms/group",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        memberIds: selectedFriends,
                    }),
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "그룹 채팅방 생성 실패"
                )
            }

            setRooms(
                data.chatRooms ||
                data.rooms ||
                []
            )

            setSelectedFriends([])
            setShowGroupModal(false)

            setSelectedRoomId(data.chatRoom._id)
        }
        catch (error) {
            console.error(error)
            setMessage(error.message)
        }
    }

    const toggleFriend = (friendId) => {
        setSelectedFriends((prev) =>
            prev.includes(friendId)
                ? prev.filter((id) => id !== friendId)
                : [...prev, friendId]
        )
    }

    return (
        <section className="chat-page">
            <div className="chat-layout">

                {/* 왼쪽 채팅방 목록 */}
                <aside className="chat-room-sidebar">

                    <div className="chat-sidebar-header">
                        <div className="chat-sidebar-title-row">
                            <h2 className="chat-sidebar-title">
                                메시지
                            </h2>

                            <span className="badge badge-accent">
                                {rooms.length}
                            </span>
                        </div>

                        <div className="search-box w-full">
                            <span className="search-icon">⌕</span>
                            <input
                                className="input"
                                type="search"
                                placeholder="대화 검색"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="chat-tabs">
                            <button
                                type="button"
                                className={`chat-tab ${activeTab === "direct" ? "is-active" : ""
                                    }`}
                                onClick={() => setActiveTab("direct")}
                            >
                                DM
                            </button>

                            <button
                                type="button"
                                className={`chat-tab ${activeTab === "group" ? "is-active" : ""
                                    }`}
                                onClick={() => setActiveTab("group")}
                            >
                                그룹
                            </button>
                        </div>
                    </div>
                    {activeTab === "group" && (
                        <button
                            className="btn btn-primary btn-sm w-full"
                            type="button"
                            onClick={() => setShowGroupModal(true)}
                        >
                            + 그룹 채팅 만들기
                        </button>
                    )}

                    {message && (
                        <p
                            className="feedback-message is-error"
                            role="alert"
                        >
                            {message}
                        </p>
                    )}

                    {isLoading ? (
                        <div className="loading-panel">
                            <div className="spinner" />
                            <p>채팅방을 불러오는 중...</p>
                        </div>
                    ) : rooms.length === 0 ? (
                        <div className="empty-state">
                            <div>
                                <div className="empty-state-icon">
                                    ◯
                                </div>

                                <p className="empty-state-title">
                                    채팅방이 없습니다.
                                </p>

                                <button
                                    className="btn btn-primary btn-sm"
                                    type="button"
                                    onClick={() =>
                                        navigate("/friends")
                                    }
                                >
                                    친구 목록
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="room-list">
                            {rooms
                                .filter((room) => room.type === activeTab)
                                .filter((room) => {
                                    const keyword = searchTerm.trim().toLowerCase()

                                    if (!keyword) {
                                        return true
                                    }

                                    return room.members?.some((member) => {
                                        const name = member.name?.toLowerCase() || ""
                                        const id = member.id?.toLowerCase() || ""

                                        return (
                                            name.includes(keyword) ||
                                            id.includes(keyword)
                                        )
                                    })
                                })
                                .map((room) => {
                                    const otherMember =
                                        getOtherMember(room)

                                    return (
                                        <button
                                            key={room._id}
                                            type="button"
                                            className="room-item"
                                            onClick={() => setSelectedRoomId(room._id)}
                                        >
                                            <UserAvatar
                                                user={
                                                    otherMember || {
                                                        name:
                                                            getRoomName(
                                                                room
                                                            ),
                                                    }
                                                }
                                            />

                                            <div className="room-copy">
                                                <p className="room-name">
                                                    {getRoomName(room)}
                                                </p>

                                                <p className="room-preview">
                                                    {room.lastMessage?.content ||
                                                        getRoomUserId(room) ||
                                                        "아직 메시지가 없습니다."}
                                                </p>
                                            </div>

                                            <div className="room-side">
                                                <span className="room-time">
                                                    {formatTime(
                                                        room.lastMessageTime ||
                                                        room.updatedAt
                                                    )}
                                                </span>
                                            </div>
                                        </button>
                                    )
                                })}
                        </div>
                    )}
                </aside>

                {/* 오른쪽 영역 */}
                <section className="chat-panel">
                    {selectedRoomId ? (
                        <ChatRoom roomId={selectedRoomId} />
                    ) : (
                        <div className="empty-state">
                            <div>
                                <div className="empty-state-icon">
                                    ◇
                                </div>

                                <p className="empty-state-title">
                                    대화를 선택하세요.
                                </p>

                                <p>
                                    왼쪽에서 채팅방을 선택하면
                                    대화를 확인할 수 있습니다.
                                </p>
                            </div>
                        </div>
                    )}
                </section>

                {/* 오른쪽 정보 패널 */}
                <aside className="chat-info-panel">
                </aside>

            </div>
            {showGroupModal && (
                <div className="modal-overlay">
                    <div className="modal-card">

                        <div className="modal-header">
                            <h3>그룹 채팅 만들기</h3>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowGroupModal(false)
                                    setSelectedFriends([])
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <p>그룹에 초대할 친구를 선택하세요.</p>

                        {friends.length === 0 ? (
                            <p>초대할 수 있는 친구가 없습니다.</p>
                        ) : (
                            <div className="group-friend-list">
                                {friends.map((friend) => {
                                    const isSelected =
                                        selectedFriends.includes(friend._id)

                                    return (
                                        <label
                                            key={friend._id}
                                            className={`group-friend-item ${isSelected ? "is-selected" : ""
                                                }`}
                                        >
                                            <UserAvatar user={friend} />

                                            <div className="group-friend-info">
                                                <strong>{friend.name}</strong>
                                                <span>@{friend.id}</span>
                                            </div>

                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() =>
                                                    toggleFriend(friend._id)
                                                }
                                            />
                                        </label>
                                    )
                                })}
                            </div>
                        )}

                        <div className="group-modal-actions">
                            <button
                                className="btn btn-secondary"
                                type="button"
                                onClick={() => {
                                    setShowGroupModal(false)
                                    setSelectedFriends([])
                                }}
                            >
                                취소
                            </button>

                            <button
                                className="btn btn-primary"
                                type="button"
                                disabled={selectedFriends.length === 0}
                                onClick={createGroupRoom}
                            >
                                그룹 만들기
                                {selectedFriends.length > 0 &&
                                    ` (${selectedFriends.length})`}
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </section>
    )
}

export default MessagesPage