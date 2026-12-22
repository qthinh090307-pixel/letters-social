import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import { getAvatarForName } from "../data/avatars";

const initialConversations = [
  {
    id: "bao",
    name: "Châu Gia Huy",
    initials: "GH",
    tone: "chat-blue",
    messages: [
      { id: 1, from: "them", text: "Nào điểm danh nhắn anh cái nha" },
      { id: 2, from: "me", text: "Ok anh!" },
    ],
  },
  {
    id: "nam",
    name: "Nguyễn Đức Khánh Phong",
    initials: "KP",
    tone: "chat-green",
    messages: [
      { id: 2, from: "them", text: "Bạn ơi gửi gái cho tui" },
    ],
  },
  {
    id: "ha",
    name: "Nguyễn Văn Nhơn",
    initials: "VN",
    tone: "chat-pink",
    messages: [
      { id: 2, from: "them", text: "Ký sinh trùng" },
      { id: 2, from: "them", text: "Bại não" },

    ],
  },
  {
    id: "huy",
    name: "Huỳnh Duy Khang",
    initials: "DK",
    tone: "chat-purple",
    messages: [
      { id: 2, from: "them", text: "ê" },
    ],
  },
];

function MessagesPanel({ open, onClose }) {
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef(null);
  const selectedConversation = conversations.find(item => item.id === selectedId);
  const visibleConversations = conversations.filter(conversation =>
    conversation.name.toLocaleLowerCase("vi").includes(search.toLocaleLowerCase("vi"))
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId, conversations]);

  function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId) return;

    setConversations(prev =>
      prev.map(conversation =>
        conversation.id === selectedId
          ? {
              ...conversation,
              messages: [
                ...conversation.messages,
                { id: Date.now(), from: "me", text },
              ],
            }
          : conversation
      )
    );
    setDraft("");
  }

  if (!open) return null;

  return (
    <section className="messages-panel card" id="messages-panel" aria-label="Tin nhắn">
      <header className="messages-header">
        {selectedConversation && (
          <button
            type="button"
            className="messages-back"
            onClick={() => setSelectedId(null)}
            aria-label="Quay lại danh sách hội thoại"
          >
            ‹
          </button>
        )}
        <h2>{selectedConversation ? selectedConversation.name : "Tin nhắn"}</h2>
        <button
          type="button"
          className="messages-close"
          onClick={onClose}
          aria-label="Đóng tin nhắn"
        >
          ×
        </button>
      </header>

      {selectedConversation ? (
        <>
          <div className="chat-contact-summary">
            <Avatar
              initials={selectedConversation.initials}
              src={getAvatarForName(selectedConversation.name)}
              className={`chat-avatar ${selectedConversation.tone}`}
            />
            <strong>{selectedConversation.name}</strong>
            <span>Letters Social</span>
          </div>
          <div className="chat-messages" aria-live="polite">
            {selectedConversation.messages.map(message => (
              <div
                className={`chat-message${message.from === "me" ? " outgoing" : ""}`}
                key={message.id}
              >
                {message.from === "them" && (
                  <Avatar
                    initials={selectedConversation.initials}
                    src={getAvatarForName(selectedConversation.name)}
                    className={`chat-message-avatar ${selectedConversation.tone}`}
                  />
                )}
                <p>{message.text}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form className="message-composer" onSubmit={sendMessage}>
            <input
              value={draft}
              onChange={event => setDraft(event.target.value)}
              placeholder="Nhập tin nhắn..."
              aria-label="Nhập tin nhắn"
              maxLength="500"
            />
            <button type="submit" disabled={!draft.trim()} aria-label="Gửi tin nhắn">
              Gửi
            </button>
          </form>
        </>
      ) : (
        <>
          <label className="conversation-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Tìm kiếm trong tin nhắn"
              aria-label="Tìm kiếm hội thoại"
            />
          </label>
          <div className="conversation-list">
            {visibleConversations.length > 0 ? (
              visibleConversations.map(conversation => {
                const latestMessage =
                  conversation.messages[conversation.messages.length - 1];
                return (
                  <button
                    type="button"
                    className="conversation-item"
                    key={conversation.id}
                    onClick={() => setSelectedId(conversation.id)}
                  >
                    <Avatar
                      initials={conversation.initials}
                      src={getAvatarForName(conversation.name)}
                      className={`conversation-avatar ${conversation.tone}`}
                    />
                    <span className="conversation-copy">
                      <strong>{conversation.name}</strong>
                      <span>
                        {latestMessage?.from === "me" ? "Bạn: " : ""}
                        {latestMessage?.text}
                      </span>
                    </span>
                    <span className="conversation-status" aria-label="Đang hoạt động" />
                  </button>
                );
              })
            ) : (
              <p className="conversation-empty">Không tìm thấy hội thoại.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default MessagesPanel;
