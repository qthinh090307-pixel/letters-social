import CreatePost from "../components/CreatePost";

function CreatePostPage({ profileImage, onCreatePost, sending, sendError, location }) {
  return (
    <main className="route-page feed-column">
      <h1>Đăng bài mới</h1>
      <CreatePost
        profileImage={profileImage}
        onCreatePost={onCreatePost}
        sending={sending}
        sendError={sendError}
        location={location}
      />
    </main>
  );
}

export default CreatePostPage;
