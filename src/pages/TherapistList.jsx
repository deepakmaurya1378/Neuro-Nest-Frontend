import { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiCalendar, FiMail, FiSearch } from 'react-icons/fi';
import { fetchMySessions } from '../features/sessionSlice';
import { fetchTherapists } from '../features/therapistsSlice';
import { Avatar, EmptyState, LoadError, LoadingBlock, PageHeader } from '../components/ui';
import { formatDateTime, isUpcoming, plural } from '../utils/format';

// What a client already has booked (or had) with one therapist.
const historyWith = (sessions, therapistId) => {
  const mine = sessions.filter((s) => s.therapistId?._id === therapistId);
  const next = mine.filter(isUpcoming).sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))[0];
  if (next) return `Next session: ${formatDateTime(next.appointmentDate)}`;
  return mine.length ? `${plural(mine.length, 'past session')} with you` : null;
};

const TherapistList = () => {
  const dispatch = useDispatch();
  const { therapists, loading, error } = useSelector((state) => state.therapists);
  const user = useSelector((state) => state.auth.user);
  const sessions = useSelector((state) => state.sessions.sessions);
  const isClient = user?.role === 'Client';
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchTherapists());
    if (isClient) dispatch(fetchMySessions());
  }, [dispatch, isClient]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return therapists;
    return therapists.filter((t) => t.name?.toLowerCase().includes(q) || t.email?.toLowerCase().includes(q));
  }, [therapists, searchQuery]);

  return (
    <div className="page">
      <PageHeader
        title="Therapists"
        subtitle={isClient ? 'Find someone you feel comfortable talking to.' : 'Therapists on Neuro Nest.'}
        actions={
          <div className="relative w-full sm:w-72">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" aria-hidden="true" />
            <label htmlFor="therapist-search" className="sr-only">Search therapists</label>
            <input
              id="therapist-search"
              type="search"
              placeholder="Search by name or email"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
        }
      />

      {error && <LoadError onRetry={() => dispatch(fetchTherapists())}>We couldn&apos;t load the therapist list.</LoadError>}

      {loading && therapists.length === 0 ? (
        <LoadingBlock label="Loading therapists…" />
      ) : error && therapists.length === 0 ? null : filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={FiSearch} title={searchQuery ? 'No matching therapists' : 'No therapists yet'}>
            {searchQuery ? 'Try a different name or email.' : 'Therapists will appear here once they join.'}
          </EmptyState>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((therapist) => {
            const history = isClient && historyWith(sessions, therapist._id);
            return (
              <li key={therapist._id} className="card flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
                <div className="h-16 bg-gradient-to-r from-brand-200 to-brand-100" aria-hidden="true" />
                <div className="flex flex-1 flex-col px-5 pb-5">
                  <span className="-mt-8 self-start rounded-full ring-4 ring-white"><Avatar name={therapist.name} size="lg" /></span>
                  <h2 className="mt-3 text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{therapist.name}</h2>
                  <a href={`mailto:${therapist.email}`} className="mt-1 flex items-center gap-2 text-sm text-stone-600 hover:text-brand-700 hover:underline">
                    <FiMail className="h-4 w-4 shrink-0 text-stone-400" aria-hidden="true" />
                    <span className="truncate">{therapist.email}</span>
                  </a>
                  {history && (
                    <p className="mt-2 flex items-center gap-2 text-sm font-medium text-brand-700">
                      <FiCalendar className="h-4 w-4 shrink-0" aria-hidden="true" /> {history}
                    </p>
                  )}
                  {isClient && (
                    <div className="mt-auto pt-5">
                      <Link to={`/sessions?therapist=${therapist._id}`} className="btn-primary w-full">Book a session</Link>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default TherapistList;
