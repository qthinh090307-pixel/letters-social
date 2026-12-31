import { useState } from "react";
import Avatar from "./Avatar";

function CreatePost({ profileImage, onCreatePost, sending = false, sendError = "", location = null }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }
    setError("");
    try {
      await onCreatePost(trimmedContent, location);
      setContent("");
    } catch {
      // Giữ nội dung để người dùng thử gửi lại.
    }
  }

  return (
    <section className="create-post card" id="create-post" aria-label="Tạo bài viết">
      <form onSubmit={handleSubmit}>
        <div className="composer-row">
          <Avatar initials="MA" src={profileImage} className="composer-avatar" />
          <textarea
            value={content}
            onChange={event => setContent(event.target.value)}
            placeholder="Minh Anh ơi, bạn đang nghĩ gì?"
            aria-label="Nội dung bài viết"
            rows="2"
            maxLength="500"
          />
        </div>
        {error && <p className="composer-error" role="alert">{error}</p>}
        {sendError && <p className="composer-error" role="alert">{sendError}</p>}
        {location && (
          <p className="post-location-note">
            Có vị trí đính kèm: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
          </p>
        )}
        <div className="composer-footer">
          <div className="composer-options" aria-label="Tùy chọn bài viết">
            <span><span className="option-photo" aria-hidden="true">▧</span> Ảnh/video</span>
            <span><span className="option-feeling" aria-hidden="true">☺</span> Cảm xúc</span>
          </div>
          <button type="submit" className="publish-button" disabled={!content.trim() || sending}>
            {sending ? "Đang gửi..." : "Đăng"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePost;
