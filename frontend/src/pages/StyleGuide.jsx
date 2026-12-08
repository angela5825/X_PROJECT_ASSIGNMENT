import { useState } from "react"
import "../styles/style.css"

const Avatar = ({ size = "", label = "AI" }) => (
  <div className={`avatar ${size}`} aria-label={`${label} 프로필 이미지`}>
    <div className="center" style={{ width: "100%", height: "100%", fontWeight: 900 }}>
      {label.slice(0, 2)}
    </div>
  </div>
)

const IconButton = ({ children, active = false, title }) => (
  <button className={`icon-btn ${active ? "is-active" : ""}`} type="button" title={title}>
    {children}
  </button>
)

function AuthPreview() {
  return (
    <main className="auth-page">
      <section className="auth-shell">
        <div className="auth-visual">
          <div className="auth-visual-content">
            <div className="auth-kicker">Steel Social Network</div>
            <h1 className="auth-title">Enter<br /><span>Next Layer</span></h1>
            <p className="auth-description">
              게시글, 친구, DM과 그룹 채팅을 하나의 미니멀한 AI 커뮤니티 경험으로 연결합니다.
            </p>
          </div>

          <div className="auth-metric-row">
            <div className="auth-metric"><strong>24/7</strong><span>Connected</span></div>
            <div className="auth-metric"><strong>1:1</strong><span>Direct Message</span></div>
            <div className="auth-metric"><strong>∞</strong><span>Group Room</span></div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrap">
            <header className="auth-form-header">
              <div className="eyebrow">Account Access</div>
              <h2 className="auth-form-title">로그인</h2>
              <p className="auth-form-subtitle">계정에 접속해 커뮤니티를 시작하세요.</p>
            </header>

            <form className="form" onSubmit={(e) => e.preventDefault()}>
              <label className="form-field">
                <span className="form-label">아이디</span>
                <input className="input" placeholder="아이디를 입력하세요" />
              </label>
              <label className="form-field">
                <span className="form-label">비밀번호</span>
                <input className="input" type="password" placeholder="비밀번호를 입력하세요" />
              </label>
              <label className="checkbox-row">
                <input type="checkbox" /> 로그인 상태 유지
              </label>
              <button className="btn btn-primary btn-lg btn-block" type="submit">로그인</button>
            </form>

            <p className="auth-switch">처음 방문했나요? <a href="#signup">회원가입</a></p>
          </div>
        </div>
      </section>
    </main>
  )
}

const PostCard = ({ author = "이다원", handle = "@dawon", text, liked = false }) => (
  <article className="post-card">
    <div className="post-head">
      <Avatar label={author} />
      <div className="post-author-block">
        <div className="post-author-line">
          <h3 className="post-author">{author}</h3>
          <span className="badge badge-accent">AI MEMBER</span>
          <span className="post-meta">{handle} · 8분 전</span>
        </div>
      </div>
      <IconButton title="게시글 메뉴">···</IconButton>
    </div>

    <div className="post-content">
      <p className="post-text">{text}</p>
      <div className="post-media">MEDIA / IMAGE PREVIEW</div>
      <div className="post-stats">
        <div className="post-reaction-summary"><span>좋아요 128</span><span>싫어요 3</span></div>
        <div className="post-view-summary"><span>댓글 24</span><span>조회 1,402</span></div>
      </div>
      <div className="post-actions">
        <button className={`reaction-btn ${liked ? "is-liked" : ""}`}>△ 좋아요</button>
        <button className="reaction-btn">▽ 싫어요</button>
        <button className="reaction-btn">◯ 댓글</button>
        <button className="reaction-btn">↗ 공유</button>
      </div>

      <div className="comment-section">
        <form className="comment-form" onSubmit={(e) => e.preventDefault()}>
          <Avatar size="avatar-sm" label="ME" />
          <input className="input" placeholder="댓글을 입력하세요" />
          <button className="btn btn-secondary btn-sm" type="submit">등록</button>
        </form>
        <div className="comment-list">
          <div className="comment-item">
            <Avatar size="avatar-sm" label="JN" />
            <div>
              <div className="comment-bubble">
                <div className="comment-topline">
                  <strong className="comment-author">정준홍</strong>
                  <span className="comment-time">3분 전</span>
                </div>
                <p className="comment-text">공통 CSS로 맞추니까 페이지 간 연결감이 확실히 좋아졌어요.</p>
              </div>
              <div className="comment-actions">
                <button className="comment-action">답글</button>
                <button className="comment-action">좋아요 4</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </article>
)

function BoardPreview() {
  return (
    <div className="content-grid">
      <section className="content-main">
        <div className="board-toolbar">
          <div className="board-filters">
            <button className="filter-chip is-active">전체</button>
            <button className="filter-chip">친구</button>
            <button className="filter-chip">인기</button>
            <button className="filter-chip">최신</button>
          </div>
          <button className="btn btn-primary">＋ 새 글 작성</button>
        </div>

        <section className="post-composer panel">
          <Avatar label="ME" />
          <div className="composer-body">
            <textarea className="composer-input w-full" placeholder="새로운 생각을 공유하세요." />
            <div className="composer-footer">
              <div className="composer-tools">
                <IconButton title="이미지">▧</IconButton>
                <IconButton title="파일">＋</IconButton>
                <IconButton title="이모지">◇</IconButton>
              </div>
              <div className="composer-actions">
                <span className="text-muted">0 / 500</span>
                <button className="btn btn-primary btn-sm">게시</button>
              </div>
            </div>
          </div>
        </section>

        <div className="post-list">
          <PostCard liked text="우리 팀의 user / post / chat 기능을 같은 디자인 시스템으로 통합하는 중입니다. 금속성 질감은 선과 반사광으로만 넣고, 정보 영역은 최대한 단순하게 정리했어요." />
          <PostCard author="이승연" handle="@seungyeon" text="프로필 이미지 변경과 친구 요청 화면도 이 공용 컴포넌트로 바로 확장할 수 있습니다." />
        </div>
      </section>

      <aside className="content-aside">
        <section className="card chrome-edge">
          <div className="card-header">
            <div>
              <h3 className="card-title">실시간 트렌드</h3>
              <p className="card-subtitle">현재 커뮤니티에서 주목받는 주제</p>
            </div>
          </div>
          <div className="stack-sm">
            {["#NODE_JS", "#REACT", "#MONGODB", "#GROUP_CHAT"].map((tag, index) => (
              <div className="spread" key={tag}>
                <span>{String(index + 1).padStart(2, "0")} · {tag}</span>
                <span className="text-muted">{320 - index * 47}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">친구 요청</h3>
              <p className="card-subtitle">새로운 연결 3개</p>
            </div>
          </div>
          <div className="request-list">
            {["양나영", "고진서", "최성우"].map((name) => (
              <div className="request-item" key={name}>
                <Avatar size="avatar-sm" label={name} />
                <div>
                  <strong>{name}</strong>
                  <div className="request-actions">
                    <button className="btn btn-primary btn-sm">수락</button>
                    <button className="btn btn-ghost btn-sm">거절</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  )
}

function ProfilePreview() {
  return (
    <>
      <section className="profile-hero">
        <div className="profile-main-row">
          <div className="profile-avatar-wrap">
            <Avatar size="avatar-xl" label="DW" />
            <button className="profile-avatar-edit" title="프로필 이미지 변경">＋</button>
          </div>
          <div className="profile-copy">
            <h2 className="profile-name">이다원</h2>
            <p className="profile-handle">@dawon · PRODUCT BUILDER</p>
            <p className="profile-bio">AI와 웹 서비스를 연결하는 기획과 개발을 공부하고 있습니다. 팀 프로젝트의 사용자 경험과 공통 구조를 설계합니다.</p>
          </div>
          <div className="profile-actions">
            <button className="btn btn-primary">프로필 수정</button>
            <button className="btn btn-secondary">DM 보내기</button>
          </div>
        </div>

        <div className="profile-stats">
          <div className="profile-stat"><strong>128</strong><span>게시글</span></div>
          <div className="profile-stat"><strong>342</strong><span>친구</span></div>
          <div className="profile-stat"><strong>2.8K</strong><span>받은 좋아요</span></div>
          <div className="profile-stat"><strong>18.4K</strong><span>총 조회수</span></div>
        </div>
      </section>

      <div className="profile-grid">
        <section className="card">
          <div className="card-header">
            <div><h3 className="card-title">프로필 정보</h3><p className="card-subtitle">사용자 DB와 연결되는 기본 정보 영역</p></div>
          </div>
          <div className="profile-info-list">
            <div className="profile-info-row"><span className="profile-info-label">아이디</span><span className="profile-info-value">dawon</span></div>
            <div className="profile-info-row"><span className="profile-info-label">이메일</span><span className="profile-info-value">dawon@example.com</span></div>
            <div className="profile-info-row"><span className="profile-info-label">가입일</span><span className="profile-info-value">2026.07.21</span></div>
            <div className="profile-info-row"><span className="profile-info-label">상태</span><span className="profile-info-value"><span className="status-chip"><span className="status-dot online" />온라인</span></span></div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div><h3 className="card-title">프로필 이미지</h3><p className="card-subtitle">JPG, PNG · 최대 5MB</p></div>
          </div>
          <label className="avatar-upload">
            <input className="sr-only" type="file" accept="image/*" />
            <span><strong className="text-accent">이미지 선택</strong><br />또는 파일을 이곳에 드래그</span>
          </label>
        </section>
      </div>
    </>
  )
}

function FriendsPreview() {
  const users = ["정준홍", "이승연", "양나영", "고진서", "최성우", "김에이아이"]
  return (
    <div className="friends-layout">
      <section className="stack">
        <div className="board-toolbar">
          <div className="search-box">
            <span className="search-icon">⌕</span>
            <input className="input" placeholder="아이디 또는 이름 검색" />
          </div>
          <div className="board-filters">
            <button className="filter-chip is-active">전체 친구</button>
            <button className="filter-chip">온라인</button>
            <button className="filter-chip">최근 대화</button>
          </div>
        </div>

        <div className="user-grid">
          {users.map((name, index) => (
            <article className="user-card" key={name}>
              <Avatar label={name} />
              <div className="user-card-copy">
                <p className="user-card-name">{name}</p>
                <p className="user-card-id">@user{index + 1}</p>
                <p className="user-card-message">{index % 2 ? "지금은 오프라인입니다." : "프로젝트 작업 중"}</p>
              </div>
              <div className="user-card-actions">
                <IconButton title="DM 보내기">DM</IconButton>
                <IconButton title="더보기">···</IconButton>
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="card">
        <div className="card-header">
          <div><h3 className="card-title">받은 친구 요청</h3><p className="card-subtitle">수락 시 친구 목록에 추가됩니다.</p></div>
          <span className="badge badge-accent">3</span>
        </div>
        <div className="request-list">
          {["박백엔드", "최프론트", "정디자이너"].map((name) => (
            <div className="request-item" key={name}>
              <Avatar size="avatar-sm" label={name} />
              <div>
                <strong>{name}</strong>
                <p className="text-muted" style={{ margin: 0, fontSize: ".75rem" }}>함께 연결하고 싶어 합니다.</p>
                <div className="request-actions">
                  <button className="btn btn-primary btn-sm">수락</button>
                  <button className="btn btn-secondary btn-sm">거절</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

function ChatPreview() {
  const rooms = [
    ["정준홍", "API 연결 확인했어요.", "2"],
    ["프론트엔드 팀", "고진서: CSS 반영했습니다.", "5"],
    ["이승연", "프로필 페이지 볼까요?", ""],
    ["전체 프로젝트방", "오늘 회의는 6시입니다.", "12"],
  ]

  return (
    <section className="chat-page">
      <div className="chat-layout">
        <aside className="chat-room-sidebar">
          <div className="chat-sidebar-header">
            <div className="chat-sidebar-title-row">
              <h2 className="chat-sidebar-title">Messages</h2>
              <IconButton title="새 채팅">＋</IconButton>
            </div>
            <div className="search-box w-full">
              <span className="search-icon">⌕</span>
              <input className="input" placeholder="대화 검색" />
            </div>
            <div className="chat-tabs">
              <button className="chat-tab is-active">DM</button>
              <button className="chat-tab">그룹</button>
            </div>
          </div>

          <div className="room-list">
            {rooms.map(([name, preview, unread], index) => (
              <div className={`room-item ${index === 0 ? "is-active" : ""}`} key={name}>
                <Avatar label={name} />
                <div className="room-copy">
                  <p className="room-name">{name}</p>
                  <p className="room-preview">{preview}</p>
                </div>
                <div className="room-side">
                  <span className="room-time">17:2{index}</span>
                  {unread && <span className="room-unread">{unread}</span>}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="chat-panel">
          <header className="chat-header">
            <div className="chat-peer">
              <Avatar label="정준홍" />
              <div className="chat-peer-copy">
                <p className="chat-peer-name">정준홍</p>
                <p className="chat-peer-status">온라인 · 지금 활동 중</p>
              </div>
            </div>
            <div className="chat-header-actions">
              <IconButton title="검색">⌕</IconButton>
              <IconButton title="멤버">◎</IconButton>
              <IconButton title="설정">···</IconButton>
            </div>
          </header>

          <div className="message-list">
            <div className="message-date">2026년 7월 21일</div>
            <div className="message-row">
              <Avatar size="avatar-sm" label="정준홍" />
              <div className="message-stack">
                <span className="message-author">정준홍</span>
                <div className="message-bubble">백엔드의 auth와 post 라우트 확인했어요.</div>
                <span className="message-meta">17:18</span>
              </div>
            </div>
            <div className="message-row is-me">
              <div className="message-stack">
                <div className="message-bubble">좋아요. 프론트에서는 공통 CSS 클래스로 페이지를 먼저 구성할게요.</div>
                <span className="message-meta">읽음 · 17:19</span>
              </div>
            </div>
            <div className="message-row">
              <Avatar size="avatar-sm" label="정준홍" />
              <div className="message-stack">
                <span className="message-author">정준홍</span>
                <div className="message-bubble">친구 요청, 댓글, 좋아요 API는 다음 확장 범위로 잡으면 되겠네요.</div>
                <span className="message-meta">17:20</span>
              </div>
            </div>
            <div className="typing-indicator"><span /><span /><span /></div>
          </div>

          <form className="chat-composer" onSubmit={(e) => e.preventDefault()}>
            <IconButton title="첨부">＋</IconButton>
            <input className="input" placeholder="메시지를 입력하세요" />
            <button className="btn btn-primary" type="submit">전송</button>
          </form>
        </section>

        <aside className="chat-info-panel">
          <div className="chat-info-profile">
            <Avatar size="avatar-lg" label="정준홍" />
            <h3 className="chat-info-name">정준홍</h3>
            <p className="chat-info-id">@junhong</p>
          </div>
          <hr className="divider" />
          <div className="card-header">
            <div><h3 className="card-title">대화 정보</h3><p className="card-subtitle">공유된 미디어와 설정</p></div>
          </div>
          <div className="stack-sm">
            <button className="btn btn-secondary btn-block">프로필 보기</button>
            <button className="btn btn-secondary btn-block">알림 끄기</button>
            <button className="btn btn-danger btn-block">대화 나가기</button>
          </div>
        </aside>
      </div>
    </section>
  )
}

function AppShell({ page, setPage, children }) {
  const nav = [
    ["board", "▧", "게시판"],
    ["profile", "◈", "프로필"],
    ["friends", "◎", "친구"],
    ["chat", "◇", "메시지"],
  ]

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div className="brand-copy">
            <p className="brand-name">Nova Link</p>
            <p className="brand-caption">Social System</p>
          </div>
        </div>

        <nav className="nav-group">
          <div className="nav-label">Main Network</div>
          {nav.map(([id, icon, label]) => (
            <button
              className={`nav-item ${page === id ? "is-active" : ""}`}
              key={id}
              type="button"
              onClick={() => setPage(id)}
              style={{ width: "100%", cursor: "pointer" }}
            >
              <span className="nav-icon">{icon}</span>
              <span>{label}</span>
              {id === "chat" && <span className="nav-count">7</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <Avatar size="avatar-sm" label="DW" />
            <div className="sidebar-profile-copy">
              <p className="sidebar-profile-name">이다원</p>
              <p className="sidebar-profile-id">@dawon</p>
            </div>
            <IconButton title="설정">···</IconButton>
          </div>
        </div>
      </aside>

      <main className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <IconButton title="모바일 메뉴">☰</IconButton>
            <h1 className="page-title">{nav.find(([id]) => id === page)?.[2] ?? "페이지"}</h1>
          </div>
          <div className="topbar-actions">
            <div className="search-box">
              <span className="search-icon">⌕</span>
              <input className="input" placeholder="통합 검색" />
            </div>
            <IconButton title="알림">♢</IconButton>
          </div>
        </header>
        <div className="app-content">{children}</div>
      </main>
    </div>
  )
}

export default function StyleGuide() {
  const [page, setPage] = useState("board")
  const [showAuth, setShowAuth] = useState(false)

  if (showAuth) {
    return (
      <>
        <button
          className="btn btn-secondary"
          style={{ position: "fixed", zIndex: 500, top: 18, right: 18 }}
          onClick={() => setShowAuth(false)}
        >
          앱 화면 보기
        </button>
        <AuthPreview />
      </>
    )
  }

  const content = {
    board: <BoardPreview />,
    profile: <ProfilePreview />,
    friends: <FriendsPreview />,
    chat: <ChatPreview />,
  }[page]

  return (
    <>
      <button
        className="btn btn-primary btn-sm"
        style={{ position: "fixed", zIndex: 500, right: 20, bottom: 20 }}
        onClick={() => setShowAuth(true)}
      >
        로그인 화면 보기
      </button>
      <AppShell page={page} setPage={setPage}>{content}</AppShell>
    </>
  )
}
