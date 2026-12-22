import { useState } from "react";
import Avatar from "./Avatar";
import { getAvatarForName } from "../data/avatars";

const suggestions = [
  { id: 7, name: "Ngọc Trâm", initials: "NT", mutual: "12 bạn chung", tone: "suggestion-pink" },
  { id: 8, name: "Đức Thành", initials: "ĐT", mutual: "8 bạn chung", tone: "suggestion-blue" },
  { id: 9, name: "Bảo Ngọc", initials: "BN", mutual: "5 bạn chung", tone: "suggestion-purple" },
  { id: 10, name: "Hoàng Long", initials: "HL", mutual: "3 bạn chung", tone: "suggestion-green" },
];

function FriendSuggestions({ onSelectProfile }) {
  const [sentRequests, setSentRequests] = useState([]);

  function toggleRequest(profileId) {
    setSentRequests(prev =>
      prev.includes(profileId)
        ? prev.filter(request => request !== profileId)
        : [...prev, profileId]
    );
  }

  return (
    <section className="friend-suggestions card" id="friends" aria-label="Gợi ý kết bạn">
      <div className="suggestion-heading">
        <h2>Những người bạn có thể biết</h2>
        <button type="button" aria-label="Tùy chọn gợi ý">•••</button>
      </div>
      <p className="suggestion-subtitle">Gợi ý dành cho bạn</p>
      <div className="suggestion-list">
        {suggestions.map(friend => {
          const requestSent = sentRequests.includes(friend.id);
          return (
            <article className="suggestion-item" key={friend.id}>
              <button
                type="button"
                className="suggestion-avatar-button"
                onClick={() => onSelectProfile?.(friend.id)}
                aria-label={`Xem trang cá nhân của ${friend.name}`}
              >
                <Avatar
                  initials={friend.initials}
                  src={getAvatarForName(friend.name)}
                  className={`suggestion-avatar ${friend.tone}`}
                />
              </button>
              <div className="suggestion-info">
                <button
                  type="button"
                  className="suggestion-profile-name"
                  onClick={() => onSelectProfile?.(friend.id)}
                >
                  {friend.name}
                </button>
                <span>{friend.mutual}</span>
                <button
                  type="button"
                  className={`add-friend-button${requestSent ? " request-sent" : ""}`}
                  onClick={() => toggleRequest(friend.id)}
                  aria-pressed={requestSent}
                >
                  {requestSent ? "Đã gửi lời mời" : "Thêm bạn bè"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <button className="see-all-friends" type="button">Xem tất cả</button>
    </section>
  );
}

export default FriendSuggestions;
