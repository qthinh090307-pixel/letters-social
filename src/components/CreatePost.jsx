import { useState } from "react";
import Avatar from "./Avatar";

function CreatePost({ profileImage, onCreatePost }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }
    setError("");
    onCreatePost(trimmedContent);
    setContent("");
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
        <div className="composer-footer">
          <div className="composer-options" aria-label="Tùy chọn bài viết">
            <span><span className="option-photo" aria-hidden="true">▧</span> Ảnh/video</span>
            <span><span className="option-feeling" aria-hidden="true">☺</span> Cảm xúc</span>
          </div>
          <button type="submit" className="publish-button" disabled={!content.trim()}>
            Đăng
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePost;
