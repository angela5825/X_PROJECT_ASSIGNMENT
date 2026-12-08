function UserAvatar({ user = {}, size = "", className = "" }) {
  const label = (user.name || user.id || "?")
    .trim()
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className={`avatar ${size} ${className}`.trim()}>
      {user.profileImage ? (
        <img
          src={`https://commit-meanwhile-hung-anything.trycloudflare.com${user.profileImage}`}
          alt={`${user.name || user.id} 프로필`}
        />
      ) : (
        <span className="avatar-fallback">{label}</span>
      )}
    </div>
  )
}

export default UserAvatar
