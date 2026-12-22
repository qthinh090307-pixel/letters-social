import PostCard from "./PostCard";

function NewsFeed({
  posts,
  onLike,
  searchTerm,
  profileImage,
  onSelectProfile,
  title = "Bảng tin",
  emptyTitle = "Không tìm thấy bài viết",
  emptyMessage,
}) {
  return (
    <section className="feed" id="news-feed" aria-label="Bảng tin mới nhất">
      <div className="section-title-row">
        <h2>{title}</h2>
        <button type="button" className="section-menu" aria-label="Tùy chọn bảng tin">•••</button>
      </div>
      {posts.length > 0 ? (
        posts.map((post, index) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={onLike}
            index={index}
            profileImage={profileImage}
            onSelectProfile={onSelectProfile}
          />
        ))
      ) : (
        <div className="empty-feed">
          <span className="empty-feed-icon" aria-hidden="true">⌕</span>
          <h2>{emptyTitle}</h2>
          <p>
            {emptyMessage ?? (searchTerm
              ? `Không có bài viết phù hợp với “${searchTerm}”.`
              : "Bảng tin hiện chưa có bài viết.")}
          </p>
        </div>
      )}
    </section>
  );
}

export default NewsFeed;
