// 게시글 상세 보기

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"

const API_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com/api/posts"
const SERVER_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com"

function PostDetailPage() {
    const { postId } = useParams()
    const navigate = useNavigate()

    const [post, setPost] = useState(null)
    const [message, setMessage] = useState("")
    const [isLoading, setIsLoading] = useState(true)

    const loginId = localStorage.getItem("userId")

    useEffect(() => {
        const getPost = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/post/${postId}`
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(
                        data.message || "게시글을 불러오지 못했습니다."
                    )
                }

                setPost(data)
            } catch (error) {
                setMessage(error.message)
            } finally {
                setIsLoading(false)
            }
        }

        getPost()
    }, [postId])

    // 좋아요
    const handleLike = async () => {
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

            setPost(data)
        }
        catch (error) {
            setMessage(error.message)
        }
    }

    // 싫어요
    const handleDislike = async () => {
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
                    data.message || "싫어요에 실패했습니다."
                )
            }

            setPost(data)
        }
        catch (error) {
            setMessage(error.message)
        }
    }

    const handleDelete = async () => {
        const confirmed = window.confirm(
            "게시글을 삭제하시겠습니까?"
        )

        if (!confirmed) return

        try {
            const response = await fetch(
                `${API_URL}/post/${postId}`,
                {
                    method: "DELETE",
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "게시글 삭제에 실패했습니다."
                )
            }

            navigate("/board")
        } catch (error) {
            setMessage(error.message)
        }
    }

    const formatDate = (date) => {
        if (!date) return ""

        return new Date(date).toLocaleString("ko-KR")
    }

    if (isLoading) {
        return (
            <div className="loading-panel">
                <div className="spinner" />
                <p>게시글을 불러오는 중...</p>
            </div>
        )
    }

    if (!post) {
        return (
            <section className="stack page-section">
                <p className="feedback-message is-error">
                    {message || "게시글을 찾을 수 없습니다."}
                </p>

                <button
                    className="btn btn-secondary"
                    onClick={() => navigate("/board")}
                >
                    게시판으로 돌아가기
                </button>
            </section>
        )
    }

    const isMine = post.uid === loginId

    return (
        <section className="stack page-section">
            <header className="page-heading page-heading-spread">
                <div>
                    <button
                        className="btn btn-secondary btn-sm"
                        type="button"
                        onClick={() => navigate("/board")}
                    >
                        ← 게시판
                    </button>
                </div>

                {isMine && (
                    <div className="row">
                        <button
                            className="btn btn-secondary btn-sm"
                            type="button"
                            onClick={() =>
                                navigate(`/board/${postId}/edit`)
                            }
                        >
                            수정
                        </button>

                        <button
                            className="btn btn-danger btn-sm"
                            type="button"
                            onClick={handleDelete}
                        >
                            삭제
                        </button>
                    </div>
                )}
            </header>

            {message && (
                <p className="feedback-message is-error">
                    {message}
                </p>
            )}

            <article className="post-card">
                <div className="post-head">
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
                    <h2>{post.title}</h2>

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
                            <span>좋아요 {post.likes || 0}</span>
                            <span>싫어요 {post.dislikes || 0}</span>
                        </div>

                        <div className="post-view-summary">
                            <span>조회 {post.viewCnt || 0}</span>
                        </div>
                    </div>
                    <div className="post-actions">
                        <button
                            className="reaction-btn"
                            type="button"
                            onClick={handleLike}
                        >
                            👍 좋아요
                        </button>

                        <button
                            className="reaction-btn"
                            type="button"
                            onClick={handleDislike}
                        >
                            👎 싫어요
                        </button>
                    </div>
                </div>
            </article>
        </section>
    )
}

export default PostDetailPage