import { useState } from "react";
import Avatar from "./Avatar";
import { getAvatarForName } from "../data/avatars";

const stories = [
  { name: "Quốc Bảo", initials: "QB", text: "Một ngày mới, nhiều ý tưởng mới ✨", tone: "story-blue" },
  { name: "Hoài Nam", initials: "HN", text: "Nạp chút năng lượng rồi tiếp tục thôi ☕", tone: "story-green" },
  { name: "Thu Hà", initials: "TH", text: "Cuối tuần thật bình yên 🌷", tone: "story-pink" },
  { name: "Gia Huy", initials: "GH", text: "Đi đây đó để tìm cảm hứng 🌿", tone: "story-orange" },
  { name: "Lan Chi", initials: "LC", text: "Những điều nhỏ bé cũng đáng nhớ 💛", tone: "story-lilac" },
];

function StoriesBar({ profileImage }) {
  const [activeStory, setActiveStory] = useState(null);
  const storyAvatar = story => getAvatarForName(story.name);

  return (
    <>
      <section className="stories-section card" aria-label="Tin">
        <div className="stories-heading">
          <h2>Tin</h2>
          <span>Mới nhất</span>
        </div>
        <div className="stories-list">
          <a className="story-card create-story" href="#create-post">
            <div className="story-art">
              <Avatar initials="MA" src={profileImage} className="create-story-avatar" />
              <span className="create-story-plus" aria-hidden="true">+</span>
            </div>
            <span className="story-card-name">Tạo tin</span>
          </a>
          {stories.map(story => (
            <button
              type="button"
              className={`story-card ${story.tone}`}
              key={story.name}
              onClick={() => setActiveStory(story)}
              aria-label={`Xem tin của ${story.name}`}
            >
              <span className="story-card-avatar">
                <Avatar initials={story.initials} src={storyAvatar(story)} className="story-avatar" />
              </span>
              <span className="story-card-name">{story.name}</span>
            </button>
          ))}
        </div>
      </section>

      {activeStory && (
        <div className="story-backdrop" onClick={() => setActiveStory(null)}>
          <section
            className={`story-viewer ${activeStory.tone}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-viewer-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="story-viewer-top">
              <Avatar initials={activeStory.initials} src={storyAvatar(activeStory)} className="story-avatar" />
              <strong id="story-viewer-title">{activeStory.name}</strong>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Đóng tin"
              >
                ×
              </button>
            </div>
            <p>{activeStory.text}</p>
          </section>
        </div>
      )}
    </>
  );
}

export default StoriesBar;
