import { useEffect, useState } from "react";
import Header from "./components/Header";
import HomeSidebar from "./components/HomeSidebar";
import CreatePost from "./components/CreatePost";
import StoriesBar from "./components/StoriesBar";
import NewsFeed from "./components/NewsFeed";
import FriendSuggestions from "./components/FriendSuggestions";
import MessagesPanel from "./components/MessagesPanel";
import Footer from "./components/Footer";
import ProfilePage from "./components/ProfilePage";
import { initialPosts } from "./data/posts";
import { fallbackAvatar } from "./data/avatars";
import { CURRENT_USER_ID, profiles } from "./data/profiles";
import { getPosts, sendPost } from "./services/postService";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [imageError, setImageError] = useState("");
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const selectedProfile = profiles.find(profile => profile.id === selectedProfileId) ?? null;
  const selectedProfileName = selectedProfile?.name;

  function handleLike(id, reaction = "like") {
    setPosts(prev =>
      prev.map(post =>
        post.id === id ? (() => {
          const removingReaction = post.reaction === reaction;
          return {
            ...post,
            liked: !removingReaction,
            reaction: removingReaction ? null : reaction,
            likes: Math.max(0, post.likes + (removingReaction ? -1 : post.liked ? 0 : 1)),
          };
        })() : post
      )
    );
  }

  function handleImageChange(file) {
    setImageError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Vui lòng chọn một tệp hình ảnh.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Ảnh đại diện cần có dung lượng nhỏ hơn 5 MB.");
      return;
    }
    setProfileImage(URL.createObjectURL(file));
  }

  async function handleCreatePost(content) {
    try {
      setSending(true);
      setSendError("");
      await sendPost({ topic: "Chia sẻ", content });

      const time = new Intl.DateTimeFormat("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
      setPosts(prev => [
        {
          id: `local-${Date.now()}`,
          authorId: CURRENT_USER_ID,
          author: "Nguyễn Minh Anh",
          time,
          content,
          likes: 0,
          liked: false,
          reaction: null,
          topic: "Chia sẻ",
          comments: 0,
        },
        ...prev,
      ]);
      setShowForm(false);
    } catch (err) {
      setSendError(err.message);
      throw err;
    } finally {
      setSending(false);
    }
  }

  async function reloadApiPosts() {
    const controller = new AbortController();
    try {
      setLoading(true);
      setError("");
      const apiPosts = await getPosts(controller.signal);
      setPosts(current => [
        ...current.filter(post => !String(post.id).startsWith("api-")),
        ...apiPosts,
      ]);
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSelectProfile(profileId) {
    setSelectedProfileId(profileId);
    setSearchTerm("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const normalizedSearch = normalizeSearch(searchTerm.trim());
  const searchSuggestions = normalizedSearch
    ? profiles
        .filter(profile => normalizeSearch(profile.name).includes(normalizedSearch))
        .slice(0, 6)
    : [];
  const visiblePosts = posts.filter(post =>
    normalizeSearch(`${post.author} ${post.content}`).includes(normalizedSearch)
    && (selectedTopic === "Tất cả" || post.topic === selectedTopic)
    && (!likedOnly || post.liked)
  );
  const hasActiveFilters = selectedTopic !== "Tất cả" || likedOnly;
  const apiPostCount = posts.filter(post => String(post.id).startsWith("api-")).length;
  const localPostCount = posts.filter(post => String(post.id).startsWith("local-")).length;

  useEffect(() => {
    if (!profileImage) return undefined;
    return () => URL.revokeObjectURL(profileImage);
  }, [profileImage]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts(current => [
          ...current.filter(post => !String(post.id).startsWith("api-")),
          ...apiPosts,
        ]);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadPosts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.title = selectedProfileName
      ? `${selectedProfileName} | Letters Social`
      : `Nguyễn Minh Anh | Letters Social - ${posts.length} bài viết`;
  }, [posts.length, selectedProfileName]);

  return (
    <div className={`app-shell${darkMode ? " dark-mode" : ""}`}>
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchSuggestions={searchSuggestions}
        onSelectProfile={handleSelectProfile}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(prev => !prev)}
        profileImage={profileImage || fallbackAvatar}
        onImageChange={handleImageChange}
        messagesOpen={messagesOpen}
        onToggleMessages={() => setMessagesOpen(prev => !prev)}
      />
      <MessagesPanel
        open={messagesOpen}
        onClose={() => setMessagesOpen(false)}
      />
      {imageError && <p className="upload-error" role="alert">{imageError}</p>}
      <main className="home-layout" id="top">
        <aside className="left-sidebar">
          <HomeSidebar
            profileImage={profileImage || fallbackAvatar}
            onImageChange={handleImageChange}
          />
        </aside>
        <section className="feed-column" aria-label={selectedProfile ? `Trang cá nhân của ${selectedProfile.name}` : "Bảng tin"}>
          {selectedProfile ? (
            <ProfilePage
              profile={selectedProfile}
              posts={posts.filter(post => post.authorId === selectedProfile.id)}
              onBack={() => setSelectedProfileId(null)}
              onLike={handleLike}
              profileImage={profileImage || fallbackAvatar}
              onSelectProfile={handleSelectProfile}
            />
          ) : (
            <>
              <StoriesBar profileImage={profileImage || fallbackAvatar} />
              <button
                type="button"
                className="composer-toggle"
                onClick={() => setShowForm(value => !value)}
              >
                {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
              </button>
              {showForm && (
                <CreatePost
                  profileImage={profileImage || fallbackAvatar}
                  onCreatePost={handleCreatePost}
                  sending={sending}
                  sendError={sendError}
                />
              )}
              <div className="feed-controls" aria-label="Bộ lọc bảng tin">
                <label htmlFor="topic-filter">
                  Chủ đề:
                  <select
                    id="topic-filter"
                    value={selectedTopic}
                    onChange={event => setSelectedTopic(event.target.value)}
                  >
                    <option>Tất cả</option>
                    <option>Học tập</option>
                    <option>Công nghệ</option>
                    <option>Chia sẻ</option>
                  </select>
                </label>
                <label className="liked-filter">
                  <input
                    type="checkbox"
                    checked={likedOnly}
                    onChange={event => setLikedOnly(event.target.checked)}
                  />
                  Chỉ xem bài đã thích
                </label>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="clear-filters"
                    onClick={() => {
                      setSelectedTopic("Tất cả");
                      setLikedOnly(false);
                    }}
                  >
                    Xóa bộ lọc
                  </button>
                )}
                <span className="feed-count">
                  Đang hiển thị {visiblePosts.length}/{posts.length} bài viết
                </span>
                <button
                  type="button"
                  className="clear-filters"
                  onClick={reloadApiPosts}
                  disabled={loading}
                >
                  {loading ? "Đang tải..." : "Tải lại từ API"}
                </button>
                {(apiPostCount > 0 || localPostCount > 0) && (
                  <span className="feed-count">
                    API: {apiPostCount} · Cục bộ: {localPostCount}
                  </span>
                )}
              </div>
              {loading && <p className="composer-error" role="status">Đang tải bài viết từ API...</p>}
              {error && <p className="composer-error" role="alert">{error}. Đang dùng dữ liệu mẫu.</p>}
              <NewsFeed
                posts={visiblePosts}
                onLike={handleLike}
                searchTerm={searchTerm}
                profileImage={profileImage || fallbackAvatar}
                onSelectProfile={handleSelectProfile}
              />
            </>
          )}
        </section>
        <aside className="right-sidebar">
          <FriendSuggestions onSelectProfile={handleSelectProfile} />
        </aside>
      </main>
      <Footer />
    </div>
  );
}

function normalizeSearch(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLocaleLowerCase("vi");
}

export default App;
