import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiInfo, FiMessageCircle } from 'react-icons/fi';
import { fetchMySessions } from '../features/sessionSlice';
import axiosInstance from '../utils/axiosInstance';
import { formatDateTime, isUpcoming } from '../utils/format';
import { Alert, Avatar, EmptyState, LoadError, LoadingBlock, PageHeader } from '../components/ui';

const MessageCenter = () => {
  const dispatch = useDispatch();
  const sessions = useSelector((state) => state.sessions.sessions);
  const user = useSelector((state) => state.auth.user);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const isClient = user?.role === 'Client';

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    axiosInstance
      .get('/api/sessions/chatlist')
      .then(({ data }) => setContacts(data))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    dispatch(fetchMySessions());
  }, [load, dispatch]);

  // The soonest upcoming session with this person, if any.
  const nextWith = (id) =>
    sessions
      .filter((s) => isUpcoming(s) && (isClient ? s.therapistId : s.clientId)?._id === id)
      .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))[0];

  return (
    <div className="page-narrow">
      <PageHeader
        title="Messages"
        subtitle={isClient ? 'Talk with therapists you have booked.' : 'Talk with clients who have booked you.'}
      />

      <div className="mb-4">
        <Alert tone="info">
          <span className="flex items-start gap-2">
            <FiInfo className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            You can write at any time, but replies may not come until your appointment. Messages aren&apos;t monitored for emergencies.
          </span>
        </Alert>
      </div>

      {loading ? (
        <LoadingBlock label="Loading conversations…" />
      ) : failed ? (
        <LoadError onRetry={load}>We couldn&apos;t load your conversations.</LoadError>
      ) : contacts.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FiMessageCircle}
            title="No conversations yet"
            action={isClient && <Link to="/sessions" className="btn-primary">Book a session</Link>}
          >
            {isClient
              ? 'Once you book a session with a therapist, you can message them here.'
              : 'Conversations appear once a client books a session with you.'}
          </EmptyState>
        </div>
      ) : (
        <ul className="card divide-y divide-stone-100 overflow-hidden">
          {contacts.map((contact) => {
            const next = nextWith(contact._id);
            return (
            <li key={contact._id}>
              <Link
                to={`/ChatSessions/${contact._id}`}
                state={{ name: contact.name }}
                className="flex items-center gap-4 px-5 py-4 transition hover:bg-stone-50"
              >
                <Avatar name={contact.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold text-stone-900">{contact.name}</span>
                  <span className="block truncate text-sm text-stone-600">
                    {next ? `Next session: ${formatDateTime(next.appointmentDate)}` : 'No upcoming session'}
                  </span>
                </span>
                <FiChevronRight className="h-5 w-5 text-stone-400" aria-hidden="true" />
              </Link>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default MessageCenter;
