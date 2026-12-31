import { useEffect, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Header from "./components/Header";
import HomeSidebar from "./components/HomeSidebar";
import CreatePost from "./components/CreatePost";
import StoriesBar from "./components/StoriesBar";
import NewsFeed from "./components/NewsFeed";
import FriendSuggestions from "./components/FriendSuggestions";
import MessagesPanel from "./components/MessagesPanel";
import Footer from "./components/Footer";
import Navigation from "./components/Navigation";
import MapView from "./components/MapView";
import ProfilePage from "./components/ProfilePage";
import CreatePostPage from "./pages/CreatePostPage";
import MapPage from "./pages/MapPage";
import AboutPage from "./pages/AboutPage";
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
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postLocation, setPostLocation] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;
  const selectedProfile = profiles.find(profile => profile.id === location.state?.profileId) ?? null;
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

  async function handleCreatePost(content, location) {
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
          ...(location ? { location } : {}),
        },
        ...prev,
      ]);
      setPostLocation(null);
      setShowForm(false);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      navigate("/");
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
    setSearchTerm("");
    navigate("/profile", { state: { profileId } });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleChooseLocation(location) {
    setSelectedLocation(location);
    setPostLocation(location);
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
    document.title = pathname === "/profile"
      ? `${selectedProfileName || "Nguyễn Minh Anh"} | Letters Social`
      : `Nguyễn Minh Anh | Letters Social - ${posts.length} bài viết`;
  }, [pathname, posts.length, selectedProfileName]);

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
      <Navigation />
      <MessagesPanel
        open={messagesOpen}
        onClose={() => setMessagesOpen(false)}
      />
      {imageError && <p className="upload-error" role="alert">{imageError}</p>}
      <Routes>
        <Route path="/" element={
          <main className="home-layout" id="top">
            <aside className="left-sidebar">
              <HomeSidebar
                profileImage={profileImage || fallbackAvatar}
                onImageChange={handleImageChange}
              />
            </aside>
            <section className="feed-column" aria-label="Bảng tin">
              <StoriesBar profileImage={profileImage || fallbackAvatar} />
              <div className="feed-toolbar">
                <button
                  type="button"
                  className="composer-toggle"
                  onClick={() => setShowForm(value => !value)}
                >
                  {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
                </button>
                <button
                  type="button"
                  className="composer-toggle map-toggle"
                  onClick={() => setShowMap(value => !value)}
                  aria-expanded={showMap}
                >
                  {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
                </button>
              </div>
              {showMap && (
                <section className="map-panel" aria-labelledby="map-heading">
                  <h2 id="map-heading">Bản đồ cộng đồng Letters Social Mini</h2>
                  <MapView
                    onLocationChange={setSelectedLocation}
                    initialLocation={selectedLocation}
                  />
                  {selectedLocation ? (
                    <div className="map-selection">
                      <p>
                        Đã chọn: {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
                      </p>
                      <button
                        type="button"
                        className="clear-filters"
                        onClick={() => {
                          setPostLocation(selectedLocation);
                          setShowForm(true);
                        }}
                      >
                        Sử dụng vị trí này cho bài đăng
                      </button>
                    </div>
                  ) : import.meta.env.VITE_GOONG_API_KEY ? (
                    <p>Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí.</p>
                  ) : null}
                </section>
              )}
              {showForm && (
                <CreatePost
                  profileImage={profileImage || fallbackAvatar}
                  onCreatePost={handleCreatePost}
                  sending={sending}
                  sendError={sendError}
                  location={postLocation}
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
            </section>
            <aside className="right-sidebar">
              <FriendSuggestions onSelectProfile={handleSelectProfile} />
            </aside>
          </main>
        } />
        <Route path="/create" element={
          <CreatePostPage
            profileImage={profileImage || fallbackAvatar}
            onCreatePost={handleCreatePost}
            sending={sending}
            sendError={sendError}
            location={postLocation}
          />
        } />
        <Route path="/map" element={
          <MapPage
            initialLocation={selectedLocation}
            onChooseLocation={handleChooseLocation}
          />
        } />
        <Route path="/profile" element={
          <main className="route-page feed-column">
            <ProfilePage
              profile={selectedProfile || profiles.find(profile => profile.id === CURRENT_USER_ID)}
              posts={posts.filter(post => post.authorId === (selectedProfile?.id ?? CURRENT_USER_ID))}
              onBack={() => {
                navigate("/");
              }}
              onLike={handleLike}
              profileImage={profileImage || fallbackAvatar}
              onSelectProfile={handleSelectProfile}
            />
          </main>
        } />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={
          <main className="route-page card info-page">
            <h1>Không tìm thấy trang</h1>
            <p>Địa chỉ bạn vừa mở không tồn tại.</p>
          </main>
        } />
      </Routes>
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
