'use client';

import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  AudioLines,
  Check,
  CheckCheck,
  ChevronDown,
  CirclePlus,
  Ellipsis,
  Flower2,
  Headphones,
  ImagePlus,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Phone,
  Plus,
  Search,
  Send,
  Smile,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';

type Message = {
  id: string;
  from: 'them' | 'me';
  text: string;
  time: string;
  read?: boolean;
  kind?: 'note';
};
type Conversation = {
  id: string;
  name: string;
  initials: string;
  color: string;
  image?: string;
  detail: string;
  online?: boolean;
  unread: number;
  time: string;
  preview: string;
  group?: boolean;
  messages: Message[];
};

const seed: Conversation[] = [
  {
    id: 'mara',
    name: 'Mara Ellison',
    initials: 'ME',
    color: 'plum',
    image: 'photo-1534528741775-53994a69daeb',
    detail: 'usually replies in a few minutes',
    online: true,
    unread: 2,
    time: '10:42',
    preview: 'That’s the one. See you there? ✨',
    messages: [
      {
        id: 'm1',
        from: 'them',
        text: 'Morning! I found that little bookshop we were talking about — tucked behind the old cinema on Mercer.',
        time: '10:34',
      },
      {
        id: 'm2',
        from: 'me',
        text: 'The one with the green door? I’ve walked past it a hundred times and never noticed.',
        time: '10:37',
        read: true,
      },
      {
        id: 'm3',
        from: 'them',
        text: 'Exactly. They have the loveliest tiny reading room upstairs, all afternoon light and creaky floors.',
        time: '10:39',
      },
      { id: 'm4', from: 'them', text: 'That’s the one. See you there? ✨', time: '10:42' },
    ],
  },
  {
    id: 'studio',
    name: 'The Sunday Studio',
    initials: 'SS',
    color: 'sage',
    detail: '6 members · 3 online',
    unread: 0,
    time: '09:18',
    preview: 'Noah: added a few more references',
    group: true,
    messages: [
      {
        id: 's1',
        from: 'them',
        text: 'Mina: I finally made a first pass at the moodboard.',
        time: '09:01',
      },
      {
        id: 's2',
        from: 'them',
        text: 'Noah: added a few more references — they’re all in the folder now.',
        time: '09:18',
      },
    ],
  },
  {
    id: 'leo',
    name: 'Leo Park',
    initials: 'LP',
    color: 'blue',
    image: 'photo-1500648767791-00dcc994a43e',
    detail: 'last seen 8 minutes ago',
    unread: 0,
    time: 'Yesterday',
    preview: 'Will send the playlist over later',
    messages: [
      {
        id: 'l1',
        from: 'them',
        text: 'Will send the playlist over later — it’s mostly old records and rainy-day songs.',
        time: '18:24',
      },
    ],
  },
  {
    id: 'nina',
    name: 'Nina & you',
    initials: 'N',
    color: 'peach',
    image: 'photo-1531123897727-8f129e1688ce',
    detail: 'a little corner of the internet',
    unread: 0,
    time: 'Tue',
    preview: 'You: this is so us honestly',
    group: true,
    messages: [
      {
        id: 'n1',
        from: 'them',
        text: 'This is our official place to share very important pastry news.',
        time: '13:12',
      },
    ],
  },
  {
    id: 'dad',
    name: 'Dad',
    initials: 'D',
    color: 'gold',
    detail: 'always here',
    unread: 0,
    time: 'Mon',
    preview: 'Call me when you get a chance',
    messages: [
      {
        id: 'd1',
        from: 'them',
        text: 'Call me when you get a chance — nothing urgent, just wanted to hear your voice.',
        time: '19:06',
      },
    ],
  },
];

const avatarUrl = (photo?: string) =>
  photo ? `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=112&h=112&q=82` : undefined;
const now = () =>
  new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date());

export function ChatApp() {
  const [conversations, setConversations] = useState(seed);
  const [activeId, setActiveId] = useState('mara');
  const [filter, setFilter] = useState('');
  const [draft, setDraft] = useState('');
  const [mobileThread, setMobileThread] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const [toast, setToast] = useState('');
  const [api, setApi] = useState(false);
  const composer = useRef<HTMLTextAreaElement>(null);
  const active = conversations.find((item) => item.id === activeId) ?? conversations[0];

  useEffect(() => {
    const token = localStorage.getItem('chatapp_access_token');
    if (!token) return;
    setApi(true);
    void fetch('/api/conversations', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((payload) => {
        if (!Array.isArray(payload.data) || payload.data.length === 0) return;
        setConversations((current) =>
          payload.data.map(
            (item: {
              id: string;
              title?: string | null;
              participantIds: string[];
              lastMessagePreview?: string | null;
              updatedAt?: string;
            }) => {
              const existing = current.find((conversation) => conversation.id === item.id);
              return (
                existing ?? {
                  id: item.id,
                  name: item.title || 'Conversation',
                  initials: 'C',
                  color: 'sage',
                  detail: `${item.participantIds.length} people`,
                  unread: 0,
                  time: item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '',
                  preview: item.lastMessagePreview || 'Start a conversation',
                  messages: [],
                }
              );
            },
          ),
        );
      })
      .catch(() => setApi(false));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('chatapp_access_token');
    if (!token || !active || active.messages.length === 0) return;
    const after = active.messages.at(-1)?.time;
    void fetch(`/api/conversations/${active.id}/messages?limit=80`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((payload) => {
        if (!Array.isArray(payload.data)) return;
        const loaded = payload.data.map(
          (message: { id: string; senderId: string; body: string; createdAt: string }) => ({
            id: message.id,
            from: 'them' as const,
            text: message.body,
            time: new Date(message.createdAt).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
            }),
          }),
        );
        if (loaded.length)
          setConversations((list) =>
            list.map((item) => (item.id === active.id ? { ...item, messages: loaded } : item)),
          );
      })
      .catch(() => undefined);
    void after;
  }, [activeId]);

  const visible = useMemo(
    () =>
      conversations.filter((item) => {
        const matches = `${item.name} ${item.preview}`.toLowerCase().includes(filter.toLowerCase());
        return matches && (activeTab === 'all' || item.unread > 0);
      }),
    [conversations, filter, activeTab],
  );

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2200);
  };

  const chooseConversation = (id: string) => {
    setActiveId(id);
    setMobileThread(true);
    setConversations((current) =>
      current.map((item) => (item.id === id ? { ...item, unread: 0 } : item)),
    );
  };

  const sendMessage = async (event?: FormEvent) => {
    event?.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const message: Message = {
      id: crypto.randomUUID(),
      from: 'me',
      text,
      time: now(),
      read: false,
    };
    setConversations((current) =>
      current.map((item) =>
        item.id === activeId
          ? { ...item, preview: `You: ${text}`, time: 'now', messages: [...item.messages, message] }
          : item,
      ),
    );
    setDraft('');
    if (composer.current) composer.current.style.height = 'auto';
    const token = localStorage.getItem('chatapp_access_token');
    if (token) {
      try {
        await fetch(`/api/conversations/${activeId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ body: text }),
        });
      } catch {
        notify('Message saved here — reconnect to sync it.');
      }
    }
  };

  const onComposerKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  const createChat = () => {
    const conversation: Conversation = {
      id: crypto.randomUUID(),
      name: 'New conversation',
      initials: 'N',
      color: 'sage',
      detail: 'just you, for now',
      unread: 0,
      time: 'now',
      preview: 'A fresh start',
      messages: [],
    };
    setConversations((current) => [conversation, ...current]);
    chooseConversation(conversation.id);
    setShowNewChat(false);
    notify('Your new conversation is ready');
  };

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileThread ? 'sidebar-hidden' : ''}`}>
        <div className="brand-row">
          <a className="brand" href="#home" aria-label="ChatApp home">
            <span className="brand-mark">
              <Flower2 size={20} strokeWidth={1.8} />
            </span>
            <span>
              chat<span className="brand-light">app</span>
              <sup>®</sup>
            </span>
          </a>
          <button
            className="icon-button compact"
            aria-label="More options"
            onClick={() => notify('You’re all caught up')}
          >
            <Ellipsis size={21} />
          </button>
        </div>
        <div className="profile-card">
          <div className="avatar avatar-profile">
            A<span className="presence" />
          </div>
          <div className="profile-copy">
            <strong>Alex Morgan</strong>
            <span>
              <i /> Here for a chat
            </span>
          </div>
          <button
            className="icon-button compact"
            aria-label="Profile options"
            onClick={() => notify('Profile settings coming soon')}
          >
            <ChevronDown size={16} />
          </button>
        </div>
        <div className="inbox-heading">
          <div>
            <span className="eyebrow">YOUR SPACE</span>
            <h1>
              Messages <span>05</span>
            </h1>
          </div>
          <button
            className="new-chat"
            aria-label="New conversation"
            onClick={() => setShowNewChat(true)}
          >
            <Plus size={19} />
          </button>
        </div>
        <label className="search-box">
          <Search size={16} />
          <input
            placeholder="Find a conversation"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>
        <div className="filter-tabs">
          <button
            className={activeTab === 'all' ? 'selected' : ''}
            onClick={() => setActiveTab('all')}
          >
            All messages
          </button>
          <button
            className={activeTab === 'unread' ? 'selected' : ''}
            onClick={() => setActiveTab('unread')}
          >
            Unread <span>2</span>
          </button>
        </div>
        <div className="conversation-list">
          <div className="list-label">
            RECENT <span>{visible.length}</span>
          </div>
          {visible.map((item) => (
            <button
              key={item.id}
              className={`conversation ${activeId === item.id ? 'conversation-active' : ''}`}
              onClick={() => chooseConversation(item.id)}
            >
              <Avatar conversation={item} size="medium" />
              <div className="conversation-copy">
                <div className="conversation-top">
                  <strong>{item.name}</strong>
                  <time>{item.time}</time>
                </div>
                <div className="conversation-bottom">
                  <span>{item.preview}</span>
                  {item.unread > 0 && <b className="unread-count">{item.unread}</b>}
                </div>
              </div>
            </button>
          ))}
          {visible.length === 0 && (
            <div className="empty-search">
              No conversations found.
              <br />
              <span>Try a different name.</span>
            </div>
          )}
        </div>
        <div className="sidebar-footer">
          <div className="footer-note">
            <span className="footer-spark">
              <Sparkles size={16} />
            </span>
            <div>
              <strong>A little less noise.</strong>
              <p>More room for the good stuff.</p>
            </div>
            <ArrowUpRight size={15} />
          </div>
          <div className="footer-bottom">
            <span>© 2025 CHATAPP</span>
            <button onClick={() => notify('Settings are on their way')}>SETTINGS</button>
            <button
              onClick={() => {
                localStorage.removeItem('chatapp_access_token');
                setApi(false);
                notify('Signed out from sync');
              }}
            >
              SIGN OUT
            </button>
          </div>
        </div>
      </aside>

      <section className={`thread-panel ${mobileThread ? 'thread-visible' : ''}`}>
        <header className="thread-header">
          <button
            className="mobile-back icon-button"
            aria-label="Back to conversations"
            onClick={() => setMobileThread(false)}
          >
            <ArrowLeft size={20} />
          </button>
          <div className="thread-person">
            <Avatar conversation={active} size="medium" />
            <div>
              <h2>{active.name}</h2>
              <span className="thread-status">
                {active.online ? (
                  <>
                    <i /> online now
                  </>
                ) : (
                  active.detail
                )}
              </span>
            </div>
          </div>
          <div className="header-actions">
            <span className="sync-status">
              <i className={api ? 'sync-on' : ''} />
              {api ? 'SYNCED' : 'PRIVATE'}
            </span>
            <button
              className="icon-button"
              aria-label="Voice call"
              onClick={() => notify('Voice calling is coming soon')}
            >
              <Phone size={18} />
            </button>
            <button
              className="icon-button"
              aria-label="Video call"
              onClick={() => notify('Video calling is coming soon')}
            >
              <Video size={19} />
            </button>
            <span className="action-rule" />
            <button
              className={`icon-button ${showDetails ? 'toggled' : ''}`}
              aria-label="Conversation details"
              onClick={() => setShowDetails(!showDetails)}
            >
              <MoreHorizontal size={21} />
            </button>
          </div>
        </header>

        <div className="thread-scroll">
          <div className="thread-date">
            <span /> <small>TODAY, OCTOBER 24</small> <span />
          </div>
          <div className="thread-intro">
            <span className="intro-flower">
              <Flower2 size={14} />
            </span>{' '}
            This is the beginning of your conversation with <strong>{active.name}</strong>.
          </div>
          <div className="message-stack">
            {active.messages.map((message, index) => {
              const prior = active.messages[index - 1];
              const showAvatar = message.from === 'them' && (!prior || prior.from !== message.from);
              return (
                <div
                  key={message.id}
                  className={`message-row ${message.from === 'me' ? 'message-mine' : ''}`}
                >
                  {showAvatar ? (
                    <Avatar conversation={active} size="tiny" />
                  ) : message.from === 'them' ? (
                    <span className="avatar-spacer" />
                  ) : null}
                  <div className="message-content">
                    <div className={`bubble ${message.from === 'me' ? 'bubble-mine' : ''}`}>
                      {message.text}
                    </div>
                    <div className={`message-meta ${message.from === 'me' ? 'meta-mine' : ''}`}>
                      <time>{message.time}</time>
                      {message.from === 'me' && (
                        <span className="read-mark">
                          {message.read ? <CheckCheck size={13} /> : <Check size={13} />}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {active.online && active.id === 'mara' && (
            <div className="typing-row">
              <Avatar conversation={active} size="tiny" />
              <div className="typing-bubble">
                <i />
                <i />
                <i />
              </div>
              <span>Mara is typing</span>
            </div>
          )}
          <div className="quiet-card">
            <div className="quiet-icon">
              <AudioLines size={18} />
            </div>
            <div>
              <strong>Good conversations take their time.</strong>
              <p>There’s no rush to say the perfect thing.</p>
            </div>
            <span className="quiet-asterisk">✳</span>
          </div>
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={(event) => void sendMessage(event)}>
            <div className="composer-tools">
              <button
                type="button"
                className="composer-icon"
                aria-label="Attach file"
                onClick={() => notify('Attachments are coming soon')}
              >
                <Paperclip size={18} />
              </button>
              <button
                type="button"
                className="composer-icon desktop-tool"
                aria-label="Add image"
                onClick={() => notify('Image sharing is coming soon')}
              >
                <ImagePlus size={18} />
              </button>
            </div>
            <textarea
              ref={composer}
              rows={1}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                event.target.style.height = 'auto';
                event.target.style.height = `${Math.min(event.target.scrollHeight, 116)}px`;
              }}
              onKeyDown={onComposerKey}
              placeholder={`Write to ${active.name.split(' ')[0]}…`}
              aria-label="Write a message"
            />
            <button
              type="button"
              className="composer-icon emoji-button"
              aria-label="Add a smile"
              onClick={() => setDraft((text) => `${text}☺`)}
            >
              <Smile size={18} />
            </button>
            <button
              className={`send-button ${draft.trim() ? 'send-ready' : ''}`}
              type="submit"
              aria-label="Send message"
            >
              <Send size={17} />
              <span>Send</span>
            </button>
          </form>
          <div className="composer-hint">
            <span>RETURN TO SEND</span>
            <span>·</span>
            <span>SHIFT + RETURN FOR A NEW LINE</span>
            <span className="encryption">
              <span className="tiny-lock">◈</span> YOUR SPACE IS PRIVATE
            </span>
          </div>
        </div>
      </section>

      {showDetails && (
        <aside className="details-panel">
          <div className="details-top">
            <span className="eyebrow">CONVERSATION</span>
            <button
              className="icon-button compact"
              aria-label="Close details"
              onClick={() => setShowDetails(false)}
            >
              <X size={18} />
            </button>
          </div>
          <div className="details-person">
            <Avatar conversation={active} size="large" />
            <h3>{active.name}</h3>
            <p>{active.detail}</p>
            <div className="detail-buttons">
              <button onClick={() => notify('Voice calling is coming soon')}>
                <Phone size={15} /> Call
              </button>
              <button onClick={() => notify('Video calling is coming soon')}>
                <Video size={15} /> Video
              </button>
            </div>
          </div>
          <div className="details-divider" />
          <div className="detail-row">
            <span>ABOUT</span>
            <p>Good people, good conversations.</p>
          </div>
          <div className="detail-row">
            <span>SHARED MEDIA</span>
            <p className="media-placeholder">
              <ImagePlus size={17} /> Nothing shared just yet
            </p>
          </div>
          <div className="details-foot">
            <Headphones size={15} /> The best things are said here.
          </div>
        </aside>
      )}
      {showNewChat && (
        <div className="modal-backdrop" onClick={() => setShowNewChat(false)}>
          <div className="new-chat-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">A FRESH PAGE</span>
                <h2>Start a conversation</h2>
              </div>
              <button
                className="icon-button"
                onClick={() => setShowNewChat(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>
            <label className="modal-search">
              <Search size={16} />
              <input autoFocus placeholder="Search people you know" />
            </label>
            <div className="suggest-label">A FEW PEOPLE YOU KNOW</div>
            {seed
              .filter((item) => !item.group)
              .slice(0, 3)
              .map((item) => (
                <button
                  className="suggest-person"
                  key={item.id}
                  onClick={() => chooseConversation(item.id)}
                >
                  <Avatar conversation={item} size="small" />
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.detail}</small>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
              ))}
            <button className="start-empty" onClick={createChat}>
              <CirclePlus size={17} /> Start a new space
            </button>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast">
          <span className="toast-dot" />
          {toast}
        </div>
      )}
    </main>
  );
}

function Avatar({
  conversation,
  size,
}: {
  conversation: Conversation;
  size: 'tiny' | 'small' | 'medium' | 'large';
}) {
  const image = avatarUrl(conversation.image);
  return (
    <span className={`avatar avatar-${size} avatar-${conversation.color}`}>
      {image ? <img src={image} alt="" /> : conversation.initials}
      {conversation.online && size !== 'tiny' && <i className="presence" />}
    </span>
  );
}
