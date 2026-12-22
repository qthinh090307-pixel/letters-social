import Avatar from "./Avatar";
import NewsFeed from "./NewsFeed";
import { getAvatarForName } from "../data/avatars";
import { CURRENT_USER_ID } from "../data/profiles";

function ProfilePage({ profile, posts, onBack, onLike, profileImage, onSelectProfile }) {
  const { id, name } = profile;
  const initials = name
    .split(" ")
    .slice(-2)
    .map(part => part[0])
    .join("");
  const avatar = id === CURRENT_USER_ID ? profileImage : getAvatarForName(name);

  return (
    <section className="profile-page" aria-label={`Trang cá nhân của ${name}`}>
      <button type="button" className="profile-back-button" onClick={onBack}>
        ← Quay lại bảng tin
      </button>
      <section className="profile-cover card">
        <div className="profile-cover-art" aria-hidden="true" />
        <div className="profile-summary">
          <Avatar initials={initials} src={avatar} className="profile-page-avatar" />
          <div className="profile-summary-copy">
            <h1>{name}</h1>
            <span>{posts.length} bài viết</span>
          </div>
        </div>
      </section>
      <section className="profile-intro card">
        <h2>Giới thiệu</h2>
        <p>Chào mừng đến trang cá nhân của {name}.</p>
        <span>🌐&nbsp; Sống và chia sẻ cùng Letters Social</span>
      </section>
      <NewsFeed
        posts={posts}
        onLike={onLike}
        profileImage={profileImage}
        onSelectProfile={onSelectProfile}
        title="Bài viết"
        emptyTitle="Chưa có bài viết"
        emptyMessage={`${name} chưa đăng bài viết nào.`}
      />
    </section>
  );
}

export default ProfilePage;
