// 게시글 목록 조회, 포스트 작성, 이미지 표시

import { useCallback, useEffect, useState } from "react"
import UserAvatar from "../components/UserAvatar"
import { useNavigate } from "react-router-dom"

const API_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com/api/posts"
const SERVER_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com"

function BoardPage() {
    const navigate = useNavigate()
    const [posts, setPosts] = useState([])
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [hashtags, setHashtags] = useState("")
    const [imageFile, setImageFile] = useState(null)

    const [message, setMessage] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const userId = localStorage.getItem("userId")
    const name = localStorage.getItem("name")

    // 게시글 전체 조회
    const getPosts = useCallback(async () => {
        setIsLoading(true)
        setMessage("")

        try {
            const response = await fetch(API_URL)
            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "게시글을 불러오지 못했습니다."
                )
            }
            setPosts(data)
        }
        catch (error) {
            setMessage(error.message)
        }
        finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        getPosts()
    }, [getPosts])

    // 게시글 작성
    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!title.trim() || !content.trim()) {
            setMessage("제목과 내용을 입력해주세요.")
            return
        }

        setIsSubmitting(true)
        setMessage("")

        const formData = new FormData()

        formData.append("title", title)
        formData.append("content", content)
        formData.append("uid", userId)
        formData.append("hashtags", hashtags)

        if (imageFile) {
            formData.append("img", imageFile)
        }

        try {
            const response = await fetch(`${API_URL}/post`, {
                method: "POST",
                body: formData,
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "게시글을 등록하지 못했습니다."
                )
            }

            // 서버에서 생성된 게시글을 목록 맨 앞에 추가
            setPosts((previousPosts) => [data, ...previousPosts])

            // 입력창 초기화
            setTitle("")
            setContent("")
            setHashtags("")
            setImageFile(null)

            // file input도 화면상 초기화
            const fileInput = document.getElementById("postImage")

            if (fileInput) {
                fileInput.value = ""
            }

            setMessage("게시글이 등록되었습니다.")
        }
        catch (error) {
            setMessage(error.message)
        }
        finally {
            setIsSubmitting(false)
        }
    }

    // 날짜 표시
    const formatDate = (date) => {
        if (!date) return ""

        return new Date(date).toLocaleString("ko-KR", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    // 좋아요
    const handleLike = async (event, postId) => {
        event.stopPropagation()

        try {
            const response = await fetch(
                `${API_URL}/post/${postId}/likes`,
                {
                    method: "POST",
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "좋아요에 실패했습니다."
                )
            }

            setPosts((previousPosts) =>
                previousPosts.map((post) =>
                    post._id === postId ? data : post
                )
            )
        }
        catch (error) {
            setMessage(error.message)
        }
    }

    // 싫어요
    const handleDislike = async (event, postId) => {
        event.stopPropagation()

        try {
            const response = await fetch(
                `${API_URL}/post/${postId}/dislikes`,
                {
                    method: "POST",
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "싫어요 처리에 실패했습니다."
                )
            }

            setPosts((previousPosts) =>
                previousPosts.map((post) =>
                    post._id === postId ? data : post
                )
            )
        }
        catch (error) {
            setMessage(error.message)
        }
    }


    return (
        <section className="stack page-section">
            {/* 상단 제목 */}
            <header className="page-heading page-heading-spread">
                <div>
                    <h2 className="section-title">게시판</h2>
                    <p className="section-description">
                        새로운 글을 작성하고 다른 사용자와 이야기를 나눠보세요.
                    </p>
                </div>

                <span className="badge badge-accent">
                    {posts.length}개
                </span>
            </header>

            {/* 글 작성 */}
            <form
                className="post-composer panel"
                onSubmit={handleSubmit}
            >
                <UserAvatar
                    user={{
                        name,
                        id: userId,
                    }}
                />

                <div className="composer-body">
                    <input
                        className="input"
                        type="text"
                        placeholder="제목을 입력하세요."
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                    />

                    <textarea
                        className="composer-input textarea"
                        placeholder="새로운 생각을 공유하세요."
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                    />

                    <input
                        className="input"
                        type="text"
                        placeholder="해시태그 예: #React #MongoDB"
                        value={hashtags}
                        onChange={(event) => setHashtags(event.target.value)}
                    />

                    <div className="composer-footer">
                        <div className="composer-tools">
                            <label
                                className="btn btn-secondary btn-sm"
                                htmlFor="postImage"
                            >
                                ▧ 이미지
                            </label>

                            <input
                                id="postImage"
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(event) =>
                                    setImageFile(event.target.files[0] || null)
                                }
                            />

                            {imageFile && (
                                <span className="text-muted">
                                    {imageFile.name}
                                </span>
                            )}
                        </div>

                        <div className="composer-actions">
                            <span className="text-muted">
                                {content.length}자
                            </span>

                            <button
                                className="btn btn-primary btn-sm"
                                type="submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "등록 중..." : "게시"}
                            </button>
                        </div>
                    </div>
                </div>
            </form>

            {/* 성공 / 에러 메시지 */}
            {message && (
                <p className="feedback-message" role="status">
                    {message}
                </p>
            )}

            {/* 게시글 목록 */}
            {isLoading ? (
                <div className="loading-panel">
                    <div className="spinner" />
                    <p>게시글을 불러오는 중...</p>
                </div>
            ) : posts.length === 0 ? (
                <div className="empty-state">
                    <div>
                        <div className="empty-state-icon">▧</div>
                        <p className="empty-state-title">
                            아직 게시글이 없습니다.
                        </p>
                        <p>첫 번째 게시글을 작성해보세요.</p>
                    </div>
                </div>
            ) : (
                <div className="post-list">
                    {posts.map((post) => (
                        <article
                            className="post-card"
                            key={post._id}
                            onClick={() => navigate(`/board/${post._id}`)}
                            style={{ cursor: "pointer" }}
                        >
                            <div className="post-head">
                                <UserAvatar
                                    user={{
                                        id: post.uid,
                                        name: post.uid,
                                    }}
                                />

                                <div className="post-author-block">
                                    <div className="post-author-line">
                                        <h3 className="post-author">
                                            @{post.uid}
                                        </h3>

                                        <span className="post-meta">
                                            {formatDate(post.createdAt)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="post-content">
                                <h3>{post.title}</h3>

                                <p className="post-text">
                                    {post.content}
                                </p>

                                {post.imageUrl && (
                                    <div className="post-media">
                                        <img
                                            src={`${SERVER_URL}/uploads/${post.imageUrl}`}
                                            alt={post.title}
                                        />
                                    </div>
                                )}

                                {post.hashtags && (
                                    <p className="text-accent">
                                        {post.hashtags}
                                    </p>
                                )}

                                <div className="post-stats">
                                    <div className="post-reaction-summary">
                                        <span>
                                            좋아요 {post.likes || 0}
                                        </span>

                                        <span>
                                            싫어요 {post.dislikes || 0}
                                        </span>
                                    </div>

                                    <div className="post-view-summary">
                                        <span>
                                            조회 {post.viewCnt || 0}
                                        </span>
                                    </div>
                                </div>

                                <div className="post-actions">
                                    <button
                                        className="reaction-btn"
                                        type="button"
                                        onClick={(event) => handleLike(event, post._id)}
                                    >
                                        👍 좋아요
                                    </button>

                                    <button
                                        className="reaction-btn"
                                        type="button"
                                        onClick={(event) => handleDislike(event, post._id)}
                                    >
                                        👎 싫어요
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    )
}

export default BoardPage
