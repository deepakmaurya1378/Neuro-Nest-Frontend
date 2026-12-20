import { Fragment, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiSend } from 'react-icons/fi';
import { fetchMessages, sendMessage } from '../features/messageSlice';
import { fetchMySessions } from '../features/sessionSlice';
import { formatDate, formatDateTime, formatTime, isUpcoming } from '../utils/format';
import { Avatar, Spinner } from './ui';

const POLL_INTERVAL_MS = 5000;

const ChatPage = () => {
  const dispatch = useDispatch();
  const { receiverId } = useParams();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const { messages, status, error } = useSelector((state) => state.messages);
  const sessions = useSelector((state) => state.sessions.sessions);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const otherRole = user?.role === 'Therapist' ? 'Client' : 'Therapist';
  const withThem = sessions.filter((s) => (user?.role === 'Client' ? s.therapistId : s.clientId)?._id === receiverId);
  const next = withThem.filter(isUpcoming).sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))[0];
  // Name comes from the chat list link, or from already-loaded sessions.
  const otherName =
    location.state?.name ||
    (user?.role === 'Client' ? withThem[0]?.therapistId : withThem[0]?.clientId)?.name ||
    `Your ${otherRole.toLowerCase()}`;

  // For the name and next session in the header when this page is opened directly.
  useEffect(() => {
    dispatch(fetchMySessions());
  }, [dispatch]);

  // Load the conversation, then poll for new messages while the page is visible.
  useEffect(() => {
    if (!receiverId) return undefined;
    dispatch(fetchMessages({ receiverId }));
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') dispatch(fetchMessages({ receiverId }));
    }, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [receiverId, dispatch]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await dispatch(sendMessage({ receiverId, message: text })).unwrap();
      setNewMessage('');
      inputRef.current?.focus();
    } catch {
      // error is shown from the store
    } finally {
      setSending(false);
    }
  };

  // Enter sends, Shift+Enter adds a new line.
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) handleSendMessage(e);
  };

  let lastDay = null;

  return (
    <div className="page-narrow">
      <div className="card flex h-[calc(100dvh-9rem)] min-h-[420px] lg:h-[calc(100dvh-3rem)] flex-col overflow-hidden">
        <header className="flex items-center gap-3 relative z-10 px-3 py-3 shadow-soft">
          <Link to="/messages" className="icon-btn" aria-label="Back to all chats">
            <FiArrowLeft className="h-5 w-5" />
          </Link>
          <Avatar name={otherName} />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{otherName}</h1>
            <p className="truncate text-[13px] text-stone-600">{next ? `Next session: ${formatDateTime(next.appointmentDate)}` : otherRole}</p>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto bg-stone-50 px-4 py-5" aria-live="polite">
          {status === 'loading' && (
            <div className="flex justify-center py-10 text-brand-600"><Spinner /></div>
          )}
          {status !== 'loading' && messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center text-sm text-stone-600">
              <Avatar name={otherName} size="lg" />
              <p className="mt-3 font-medium text-stone-700">Start your conversation with {otherName}</p>
              <p className="mt-1">Only the two of you can see these messages.</p>
            </div>
          )}
          <div className="flex flex-col gap-2">
            {messages.map((msg) => {
              const mine = msg.senderId === user?.id;
              const day = formatDate(msg.createdAt);
              const showDay = day !== lastDay;
              lastDay = day;
              return (
                <Fragment key={msg._id}>
                  {showDay && (
                    <div className="my-3 flex justify-center">
                      <span className="badge bg-white text-stone-500 ring-1 ring-stone-200">{day}</span>
                    </div>
                  )}
                  <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed shadow-soft ${
                        mine ? 'rounded-br-md bg-brand-700 text-white' : 'rounded-bl-md bg-white text-stone-800'
                      }`}
                    >
                      {msg.message}
                      <span className={`ml-2 inline-block translate-y-0.5 text-xs ${mine ? 'text-brand-100' : 'text-stone-500'}`}>
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>
          </div>

        {error && <p className="border-t border-rose-100 bg-rose-50 px-4 py-2 text-sm text-rose-700" role="alert">{error}</p>}

        <form onSubmit={handleSendMessage} className="flex items-end gap-2 px-3 pt-3">
          <label htmlFor="chat-input" className="sr-only">Message</label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={1}
            placeholder="Write a message…"
            value={newMessage}
            maxLength={2000}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={onKeyDown}
            className="input max-h-32 resize-none"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="btn-primary h-10 w-11 shrink-0 p-0"
            aria-label="Send message"
          >
            {sending ? <Spinner className="h-4 w-4" /> : <FiSend className="h-4 w-4" />}
          </button>
        </form>
        <p className="px-4 pb-3 pt-2 text-[13px] text-stone-600">
          Not monitored for emergencies. In crisis, call <a href="tel:14416" className="link">Tele-MANAS 14416</a>.
        </p>
      </div>
    </div>
  );
};

export default ChatPage;
