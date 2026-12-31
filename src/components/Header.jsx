import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { getAvatarForName } from "../data/avatars";
import { CURRENT_USER_ID } from "../data/profiles";

function Header({
  searchTerm,
  onSearchChange,
  searchSuggestions,
  onSelectProfile,
  darkMode,
  onToggleDarkMode,
  profileImage,
  onImageChange,
  messagesOpen,
  onToggleMessages,
}) {
  const [searchFocused, setSearchFocused] = useState(false);
  const showSuggestions = searchFocused && Boolean(searchTerm.trim());

  return (
    <header className="fb-topbar">
      <div className="fb-brand-tools">
        <Link className="fb-brand" to="/" aria-label="Letters Social - Trang chủ">
          <span>L</span>
        </Link>
        <div
          className="fb-search-container"
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setSearchFocused(false);
            }
          }}
        >
          <label className="fb-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
            <input
              type="search"
              role="combobox"
              aria-label="Tìm kiếm bài viết hoặc mọi người"
              aria-autocomplete="list"
              aria-expanded={showSuggestions}
              aria-controls="search-suggestions"
              placeholder="Tìm kiếm"
              value={searchTerm}
              onFocus={() => setSearchFocused(true)}
              onKeyDown={event => {
                if (event.key === "Escape") setSearchFocused(false);
              }}
              onChange={event => onSearchChange(event.target.value)}
            />
          </label>
          {showSuggestions && (
            <div className="search-suggestions" id="search-suggestions" role="listbox" aria-label="Gợi ý mọi người">
              {searchSuggestions.length ? (
                searchSuggestions.map(profile => {
                  const initials = profile.name
                    .split(" ")
                    .slice(-2)
                    .map(part => part[0])
                    .join("");
                  return (
                    <button
                      type="button"
                      className="search-suggestion"
                      key={profile.id}
                      role="option"
                      aria-selected="false"
                      onMouseDown={event => event.preventDefault()}
                      onClick={() => {
                        onSelectProfile(profile.id);
                        setSearchFocused(false);
                      }}
                    >
                      <Avatar
                        initials={initials}
                        src={profile.id === CURRENT_USER_ID ? profileImage : getAvatarForName(profile.name)}
                        className="search-suggestion-avatar"
                      />
                      <span>{profile.name}</span>
                    </button>
                  );
                })
              ) : (
                <p className="search-suggestions-empty" role="status">Không tìm thấy người phù hợp</p>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="fb-account-tools">
        <button
          className={`messages-toggle${messagesOpen ? " is-active" : ""}`}
          type="button"
          onClick={onToggleMessages}
          aria-label={messagesOpen ? "Đóng tin nhắn" : "Mở tin nhắn"}
          aria-expanded={messagesOpen}
          aria-controls="messages-panel"
          title="Tin nhắn"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
          </svg>
        </button>
        <button
          className="theme-toggle"
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? "Chuyển sang nền sáng" : "Chuyển sang nền tối"}
          aria-pressed={darkMode}
          title={darkMode ? "Nền sáng" : "Nền tối"}
        >
          {darkMode ? "☀" : "☾"}
        </button>
        <label className="header-account" htmlFor="header-profile-photo-input" aria-label="Đổi ảnh đại diện">
          {profileImage ? (
            <img src={profileImage} alt="" />
          ) : (
            <span>MA</span>
          )}
          <input
            id="header-profile-photo-input"
            className="visually-hidden-input"
            type="file"
            accept="image/*"
            onChange={event => {
              onImageChange(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
      </div>
    </header>
  );
}

export default Header;
