// 게시글 수정 

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"

const API_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com/api/posts"
const SERVER_URL = "https://commit-meanwhile-hung-anything.trycloudflare.com"

function PostEditPage() {
    const { postId } = useParams()
    const navigate = useNavigate()

    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [hashtags, setHashtags] = useState("")
    const [currentImage, setCurrentImage] = useState("")
    const [imageFile, setImageFile] = useState(null)

    const [message, setMessage] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // 기존 게시글 불러오기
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

                setTitle(data.title || "")
                setContent(data.content || "")
                setHashtags(data.hashtags || "")
                setCurrentImage(data.imageUrl || "")
            } catch (error) {
                setMessage(error.message)
            } finally {
                setIsLoading(false)
            }
        }

        getPost()
    }, [postId])

    // 수정 요청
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
        formData.append("hashtags", hashtags)

        if (imageFile) {
            formData.append("img", imageFile)
        }

        try {
            const response = await fetch(
                `${API_URL}/post/${postId}`,
                {
                    method: "PUT",
                    body: formData,
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "게시글 수정에 실패했습니다."
                )
            }

            navigate(`/board/${postId}`)
        } catch (error) {
            setMessage(error.message)
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isLoading) {
        return (
            <div className="loading-panel">
                <div className="spinner" />
                <p>게시글을 불러오는 중...</p>
            </div>
        )
    }

    return (
        <section className="stack page-section">
            <header className="page-heading">
                <h2 className="section-title">게시글 수정</h2>
                <p className="section-description">
                    게시글 내용을 수정할 수 있습니다.
                </p>
            </header>

            <form
                className="post-composer panel"
                onSubmit={handleSubmit}
            >
                <div className="composer-body">
                    <label className="form-field">
                        <span className="form-label">제목</span>

                        <input
                            className="input"
                            type="text"
                            value={title}
                            onChange={(event) =>
                                setTitle(event.target.value)
                            }
                            required
                        />
                    </label>

                    <label className="form-field">
                        <span className="form-label">내용</span>

                        <textarea
                            className="composer-input textarea"
                            value={content}
                            onChange={(event) =>
                                setContent(event.target.value)
                            }
                            required
                        />
                    </label>

                    <label className="form-field">
                        <span className="form-label">해시태그</span>

                        <input
                            className="input"
                            type="text"
                            value={hashtags}
                            onChange={(event) =>
                                setHashtags(event.target.value)
                            }
                            placeholder="#React #MongoDB"
                        />
                    </label>

                    {currentImage && !imageFile && (
                        <div>
                            <p className="form-label">현재 이미지</p>

                            <div className="post-media">
                                <img
                                    src={`${SERVER_URL}/uploads/${currentImage}`}
                                    alt="현재 게시글"
                                />
                            </div>
                        </div>
                    )}

                    {imageFile && (
                        <p className="text-muted">
                            새 이미지: {imageFile.name}
                        </p>
                    )}

                    <label
                        className="btn btn-secondary btn-sm"
                        htmlFor="editPostImage"
                    >
                        이미지 변경
                    </label>

                    <input
                        id="editPostImage"
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(event) =>
                            setImageFile(event.target.files[0] || null)
                        }
                    />

                    {message && (
                        <p
                            className="feedback-message is-error"
                            role="alert"
                        >
                            {message}
                        </p>
                    )}

                    <div className="composer-actions">
                        <button
                            className="btn btn-secondary"
                            type="button"
                            onClick={() =>
                                navigate(`/board/${postId}`)
                            }
                        >
                            취소
                        </button>

                        <button
                            className="btn btn-primary"
                            type="submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "수정 중..." : "수정 완료"}
                        </button>
                    </div>
                </div>
            </form>
        </section>
    )
}

export default PostEditPage