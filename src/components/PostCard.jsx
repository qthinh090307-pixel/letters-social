import { useState } from "react";
import Avatar from "./Avatar";
import { fallbackAvatar, getAvatarForName } from "../data/avatars";
import { CURRENT_USER_ID } from "../data/profiles";

const postArtwork = [
  { icon: "✦", tone: "artwork-blue" },
  { icon: "☼", tone: "artwork-green" },
  { icon: "❋", tone: "artwork-sunrise" },
  { icon: "✿", tone: "artwork-lilac" },
  { icon: "⌁", tone: "artwork-teal" },
];

const reactions = [
  { id: "like", icon: "👍", label: "Thích" },
  { id: "love", icon: "❤️", label: "Yêu thích" },
  { id: "haha", icon: "😂", label: "Haha" },
  { id: "wow", icon: "😮", label: "Wow" },
  { id: "sad", icon: "😢", label: "Buồn" },
  { id: "angry", icon: "😡", label: "Phẫn nộ" },
];

function PostCard({ post, onLike, index, profileImage, onSelectProfile }) {
  const artwork = postArtwork[index % postArtwork.length];
  const [failedImage, setFailedImage] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const activeReaction = reactions.find(reaction => reaction.id === post.reaction);
  const isLongPost = post.content.length > 120;
  const initials = post.author
    .split(" ")
    .slice(-2)
    .map(part => part[0])
    .join("");

  return (
    <article className="post-card">
      <header className="post-header">
        <button
          type="button"
          className="post-profile-trigger"
          onClick={() => onSelectProfile?.(post.authorId)}
          aria-label={`Xem trang cá nhân của ${post.author}`}
        >
          <Avatar
            initials={initials}
            src={post.authorId === CURRENT_USER_ID
              ? profileImage
              : getAvatarForName(post.author) || fallbackAvatar}
            className="post-avatar"
          />
          <span className="post-author">
            <strong>{post.author}</strong>
            <span><time>{post.time}</time> · 🌐</span>
          </span>
        </button>
        <button type="button" className="post-menu" aria-label="Tùy chọn bài viết">•••</button>
      </header>
      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : `${post.content.slice(0, 120)}...`}
      </p>
      {post.location && <p className="post-location-note">Có vị trí đính kèm</p>}
      {isLongPost && (
        <button
          type="button"
          className="expand-post"
          onClick={() => setExpanded(value => !value)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}
      {post.image && failedImage !== post.image ? (
        <img
          className="post-image"
          src={post.image}
          alt={`Ảnh bài viết của ${post.author}`}
          loading="lazy"
          onError={() => setFailedImage(post.image)}
        />
      ) : (
        <div className={`post-artwork ${artwork.tone}`} role="img" aria-label={`Hình minh họa cho bài viết: ${post.content}`}>
          <span aria-hidden="true">{artwork.icon}</span>
        </div>
      )}
      <div className="post-summary">
        <span className="post-reactions"><span aria-hidden="true">👍</span> {post.likes}</span>
        <span>{post.comments ?? 2} bình luận</span>
      </div>
      <div className="post-actions">
        <div className="like-action-wrap">
          <div className="reaction-picker" role="group" aria-label="Chọn cảm xúc">
            {reactions.map(reaction => (
              <button
                key={reaction.id}
                type="button"
                className="reaction-option"
                onClick={() => onLike(post.id, reaction.id)}
                aria-label={reaction.label}
                title={reaction.label}
              >
                {reaction.icon}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`post-action${post.liked ? " is-liked" : ""}`}
            onClick={() => onLike(post.id)}
            aria-pressed={Boolean(post.liked)}
            aria-label={`${post.liked ? "Bỏ cảm xúc" : "Thích"} bài viết của ${post.author}`}
          >
            <span aria-hidden="true">{post.liked ? (activeReaction?.icon ?? "❤️") : "♡"}</span>
            {post.liked
              ? (activeReaction?.id === "like" ? "Đã thích" : activeReaction?.label ?? "Đã thích")
              : "Thích"}
          </button>
        </div>
        <button type="button" className="post-action" aria-label="Bình luận bài viết">
          <span aria-hidden="true">▱</span>
          Bình luận
        </button>
        <button type="button" className="post-action" aria-label="Chia sẻ bài viết">
          <span aria-hidden="true">↗</span>
          Chia sẻ
        </button>
      </div>
    </article>
  );
}

export default PostCard;
