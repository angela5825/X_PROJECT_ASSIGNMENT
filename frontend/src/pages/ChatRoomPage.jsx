import { useEffect, useRef, useState } from "react"
import UserAvatar from "../components/UserAvatar"
import socket from "../socket"

const API_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com/api/chat"

function ChatRoom({ roomId }) {
    const [room, setRoom] = useState(null)
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState("")
    const [message, setMessage] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSending, setIsSending] = useState(false)

    const bottomRef = useRef(null)

    const token = localStorage.getItem("token")
    const myMongoId = localStorage.getItem("mongoId")

    // 채팅방 + 메시지 불러오기
    useEffect(() => {
        const loadChat = async () => {
            setIsLoading(true)
            setMessage("")

            try {
                // 채팅방 정보
                const roomResponse = await fetch(
                    `${API_URL}/rooms/${roomId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                )

                const roomData = await roomResponse.json()

                if (!roomResponse.ok) {
                    throw new Error(
                        roomData.message ||
                        "채팅방 정보를 불러오지 못했습니다."
                    )
                }

                // 기존 메시지
                const messagesResponse = await fetch(
                    `${API_URL}/rooms/${roomId}/messages`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                )

                const messagesData =
                    await messagesResponse.json()

                if (!messagesResponse.ok) {
                    throw new Error(
                        messagesData.message ||
                        "메시지를 불러오지 못했습니다."
                    )
                }

                setRoom(
                    roomData.chatRoom ||
                    roomData.room ||
                    roomData
                )

                setMessages(messagesData.messages || [])
            } catch (error) {
                console.error("채팅 로딩 오류:", error)
                setMessage(error.message)
            } finally {
                setIsLoading(false)
            }
        }

        if (token && roomId) {
            loadChat()
        } else {
            setIsLoading(false)
        }
    }, [roomId, token])

    // Socket.IO
    useEffect(() => {
        if (!roomId || !token) return

        // 로그인 토큰으로 Socket 인증
        socket.auth = {
            token,
        }

        // 채팅방 입장
        const joinRoom = () => {
            console.log("Socket 연결 성공:", socket.id)

            socket.emit(
                "room:join",
                { roomId },
                (response) => {
                    console.log("채팅방 입장:", response)
                }
            )
        }

        // 실시간 메시지 수신
        const handleNewMessage = (newMessage) => {
            console.log("message:new 수신:", newMessage)

            const receivedRoomId =
                typeof newMessage.roomId === "object"
                    ? newMessage.roomId?._id
                    : newMessage.roomId

            console.log("현재 roomId:", roomId)
            console.log("받은 roomId:", receivedRoomId)

            // 다른 채팅방 메시지는 무시
            if (
                String(receivedRoomId) !==
                String(roomId)
            ) {
                return
            }

            setMessages((previousMessages) => {
                // 중복 추가 방지
                const alreadyExists =
                    previousMessages.some(
                        (item) =>
                            String(item._id) ===
                            String(newMessage._id)
                    )

                if (alreadyExists) {
                    return previousMessages
                }

                return [
                    ...previousMessages,
                    newMessage,
                ]
            })
        }

        const handleConnectError = (error) => {
            console.error(
                "Socket 연결 오류:",
                error.message
            )
        }

        // 이벤트 등록
        socket.on("connect", joinRoom)

        socket.on(
            "message:new",
            handleNewMessage
        )

        socket.on(
            "connect_error",
            handleConnectError
        )

        // Socket 연결
        if (!socket.connected) {
            console.log("Socket 연결 시도...")
            socket.connect()
        } else {
            // 이미 연결되어 있으면 바로 방 입장
            joinRoom()
        }

        // 채팅방 나갈 때
        return () => {
            if (socket.connected) {
                socket.emit(
                    "room:leave",
                    { roomId },
                    (response) => {
                        console.log(
                            "채팅방 퇴장:",
                            response
                        )
                    }
                )
            }

            socket.off(
                "connect",
                joinRoom
            )

            socket.off(
                "message:new",
                handleNewMessage
            )

            socket.off(
                "connect_error",
                handleConnectError
            )
        }
    }, [roomId, token])

    // 메시지 아래로 스크롤
    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        })
    }, [messages])

    // 메시지 전송
    const sendMessage = async (event) => {
        event.preventDefault()

        const content = input.trim()

        if (!content || isSending) return

        setIsSending(true)
        setMessage("")

        try {
            const response = await fetch(
                `${API_URL}/rooms/${roomId}/messages`,
                {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        content,
                    }),
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "메시지 전송에 실패했습니다."
                )
            }

            setInput("")
        } catch (error) {
            console.error(
                "메시지 전송 오류:",
                error
            )

            setMessage(error.message)
        } finally {
            setIsSending(false)
        }
    }

    // 읽음 처리
    useEffect(() => {
        const markAsRead = async () => {
            try {
                await fetch(
                    `${API_URL}/rooms/${roomId}/read`,
                    {
                        method: "PATCH",

                        headers: {
                            Authorization:
                                `Bearer ${token}`,
                        },
                    }
                )
            } catch (error) {
                console.error(
                    "읽음 처리 실패:",
                    error
                )
            }
        }

        if (token && roomId) {
            markAsRead()
        }
    }, [roomId, token])

    // 상대방 찾기
    const otherMember =
        room?.members?.find(
            (member) =>
                String(member._id) !==
                String(myMongoId)
        )

    const roomName =
        room?.type === "group"
            ? room.name || "그룹 채팅"
            : otherMember?.name || "채팅"

    // 시간
    const formatTime = (date) => {
        if (!date) return ""

        return new Date(
            date
        ).toLocaleTimeString("ko-KR", {
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    // 로딩
    if (isLoading) {
        return (
            <div className="loading-panel">
                <div className="spinner" />
                <p>채팅을 불러오는 중...</p>
            </div>
        )
    }

    return (
        <>
            {/* 헤더 */}
            <header className="chat-header">
                <div className="chat-peer">
                    {otherMember && (
                        <UserAvatar user={otherMember} />
                    )}

                    <div className="chat-peer-copy">
                        <p className="chat-peer-name">
                            {roomName}
                        </p>

                        {otherMember?.id && (
                            <p className="chat-peer-status">
                                @{otherMember.id}
                            </p>
                        )}
                    </div>
                </div>
            </header>

            {/* 에러 메시지 */}
            {message && (
                <p
                    className="feedback-message is-error"
                    role="alert"
                >
                    {message}
                </p>
            )}

            {/* 메시지 목록 */}
            <div className="message-list">
                {messages.length === 0 ? (
                    <div className="empty-state">
                        <div>
                            <div className="empty-state-icon">
                                ◇
                            </div>
                            <p className="empty-state-title">
                                아직 메시지가 없습니다.
                            </p>
                            <p>
                                첫 메시지를 보내보세요.
                            </p>
                        </div>
                    </div>
                ) : (
                    messages.map(
                        (chatMessage) => {
                            const sender = chatMessage.senderId

                            const senderMongoId =
                                typeof sender ===
                                    "object"
                                    ? sender?._id : sender

                            const isMine =
                                String(senderMongoId) === String(myMongoId)

                            return (
                                <div
                                    className={`message-row ${isMine ? "is-me" : ""}`}
                                    key={chatMessage._id}
                                >
                                    {/* 상대방 프로필 */}
                                    {!isMine &&
                                        typeof sender ===
                                        "object" && (
                                            <UserAvatar
                                                user={sender}
                                                size="avatar-sm"
                                            />
                                        )}
                                    <div className="message-stack">
                                        {/* 상대방 이름 */}
                                        {!isMine &&
                                            typeof sender ===
                                            "object" && (
                                                <span className="message-author">
                                                    {sender.name}
                                                </span>
                                            )}
                                        {/* 메시지 */}
                                        <div className="message-bubble">
                                            {chatMessage.content}
                                        </div>
                                        {/* 시간 */}
                                        <span className="message-meta">
                                            {formatTime(chatMessage.createdAt)}
                                        </span>
                                    </div>
                                </div>
                            )
                        }
                    )
                )}
                <div ref={bottomRef} />
            </div>

            {/* 입력창 */}
            <form
                className="chat-composer"
                onSubmit={sendMessage}
            >
                <input
                    className="input"
                    type="text"
                    value={input}
                    onChange={(event) =>
                        setInput(event.target.value)
                    }
                    placeholder="메시지를 입력하세요"
                    autoComplete="off"
                />

                <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={!input.trim() || isSending}
                >
                    {isSending ? "전송 중..." : "전송"}
                </button>
            </form>
        </>
    )
}

export default ChatRoom