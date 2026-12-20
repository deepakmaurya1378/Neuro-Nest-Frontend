import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiChevronRight } from 'react-icons/fi';
import { fetchTherapistSessions } from '../features/sessionSlice';
import { formatDateTime } from '../utils/format';
import { sharedEntries } from '../utils/insights';
import { Avatar, EmptyState, LoadError, LoadingBlock, PageHeader } from './ui';

// Therapist view: sessions where the client has shared journal entries.
const EmotionListForTherapist = () => {
  const dispatch = useDispatch();
  const { sessions, loading, error } = useSelector((state) => state.sessions);

  useEffect(() => {
    dispatch(fetchTherapistSessions());
  }, [dispatch]);

  const shared = useMemo(
    () =>
      sessions
        .map((s) => ({ session: s, count: sharedEntries(s).length }))
        .filter((x) => x.count > 0)
        .sort((a, b) => new Date(b.session.appointmentDate) - new Date(a.session.appointmentDate)),
    [sessions]
  );

  return (
    <div className="page-narrow">
      <PageHeader title="Client journals" subtitle="Only entries your clients chose to share with you." />
      {loading && sessions.length === 0 ? (
        <LoadingBlock />
      ) : error && sessions.length === 0 ? (
        <LoadError onRetry={() => dispatch(fetchTherapistSessions())}>We couldn&apos;t load your client journals.</LoadError>
      ) : shared.length === 0 ? (
        <div className="card">
          <EmptyState icon={FiBookOpen} title="Nothing shared yet">
            When a client shares a journal entry for a session with you, it will appear here.
          </EmptyState>
        </div>
      ) : (
        <ul className="card divide-y divide-stone-100 overflow-hidden">
          {shared.map(({ session, count }) => (
            <li key={session._id}>
              <Link to={`/ClientNotes/${session._id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-stone-50">
                <Avatar name={session.clientId?.name || '?'} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{session.clientId?.name || 'Unknown client'}</span>
                  <span className="block text-sm text-stone-600">Session on {formatDateTime(session.appointmentDate)}</span>
                </span>
                <span className="badge bg-brand-50 text-brand-700">
                  {count} {count === 1 ? 'entry' : 'entries'}
                </span>
                <FiChevronRight className="h-5 w-5 text-stone-400" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default EmotionListForTherapist;
