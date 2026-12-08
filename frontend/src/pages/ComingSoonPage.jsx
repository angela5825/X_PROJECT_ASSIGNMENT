function ComingSoonPage({ title }) {
  return (
    <section className="empty-state coming-soon-page">
      <div>
        <div className="empty-state-icon">◇</div>
        <p className="empty-state-title">{title}</p>
        <p>해당 기능은 팀원이 구현할 예정입니다.</p>
      </div>
    </section>
  )
}

export default ComingSoonPage
