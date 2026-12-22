import Avatar from "./Avatar";

const shortcuts = [
  { icon: "👥", label: "Bạn bè", id: "friends" },
  { icon: "🕘", label: "Kỷ niệm", id: "memories" },
  { icon: "💾", label: "Đã lưu", id: "saved" },
  { icon: "👨‍👩‍👧‍👦", label: "Nhóm", id: "groups" },
  { icon: "🎬", label: "Video", id: "videos" },
  { icon: "🛍️", label: "Marketplace", id: "marketplace" },
];

function HomeSidebar({ profileImage, onImageChange }) {
  function handleFileChange(event) {
    onImageChange(event.target.files?.[0]);
    event.target.value = "";
  }

  return (
    <div className="sidebar-content">
      <section className="sidebar-profile" id="profile">
        <label className="profile-photo-picker" htmlFor="profile-photo-input">
          <Avatar initials="MA" src={profileImage} className="sidebar-avatar" />
          <span className="photo-edit-hint">Đổi ảnh</span>
          <input
            id="profile-photo-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
        </label>
        <div className="sidebar-profile-copy">
          <strong>Quốc Thịnh</strong>
          <span>Trang cá nhân của bạn</span>
        </div>
      </section>

      <nav className="sidebar-nav" aria-label="Lối tắt">
        {shortcuts.map((shortcut, index) => (
          <a
            className="sidebar-link"
            href={shortcut.id === "friends" ? "#friends" : "#news-feed"}
            key={shortcut.id}
          >
            <span className={`sidebar-icon sidebar-icon-${index}`} aria-hidden="true">
              {shortcut.icon}
            </span>
            <span>{shortcut.label}</span>
          </a>
        ))}
      </nav>

      <div className="sidebar-divider" />
      <section className="sidebar-shortcuts">
        <h2>Lối tắt của bạn</h2>
        <a className="sidebar-link" href="#news-feed">
          <span className="shortcut-thumbnail">L</span>
          <span>Letters Social</span>
        </a>
        <a className="sidebar-link" href="#news-feed">
          <span className="shortcut-thumbnail shortcut-thumbnail-green">R</span>
          <span>Học React mỗi ngày</span>
        </a>
      </section>
    </div>
  );
}

export default HomeSidebar;
