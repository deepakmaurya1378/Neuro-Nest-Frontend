/* eslint-disable react/prop-types */
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiCalendar, FiChevronRight, FiMessageCircle, FiPlus } from 'react-icons/fi';
import { fetchEmotions } from '../features/emotionSlice';
import { fetchMySessions } from '../features/sessionSlice';
import MoodChart from '../components/MoodChart';
import Nest from '../components/Nest';
import { Avatar, DateTile, EmptyState, LoadError, LoadingBlock } from '../components/ui';
import { EMOTIONS, emotionFill } from '../utils/emotions';
import { formatDateTime, formatTime, greeting, isUpcoming, plural, relativeTime } from '../utils/format';
import { entriesWithin, sharedEntries, summarise } from '../utils/insights';

const CHECK_IN = ['Happy', 'Calm', 'Anxious', 'Stressed', 'Sad', 'Tired'].map((name) => EMOTIONS.find((e) => e.name === name));

function ClientHero({ firstName, emotions, loaded }) {
  const week = entriesWithin(emotions, 7).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  return (
    <section className="panel grid items-center gap-6 p-6 sm:p-9 md:grid-cols-[1fr_280px] lg:grid-cols-[1fr_320px]">
      <div>
        <p className="text-brand-100">{greeting()}, {firstName}</p>
        <h1 className="title mt-1 text-white">How are you feeling right now?</h1>
        <div className="mt-6 flex flex-wrap gap-2">
          {CHECK_IN.map(({ name, emoji }) => (
            <Link
              key={name}
              to={`/emotions?feeling=${name}`}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 py-2 pl-3 pr-4 text-sm font-medium text-white ring-1 ring-inset ring-white/20 transition hover:bg-white hover:text-brand-900"
            >
              <span className="text-lg leading-none" aria-hidden="true">{emoji}</span> {name}
            </Link>
          ))}
          <Link to="/emotions" className="inline-flex items-center px-1 py-2 text-sm font-medium text-brand-100 underline underline-offset-4 hover:text-white">
            Something else
          </Link>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[260px] text-center md:max-w-none">
        <Nest eggs={week.slice(-7).map((e) => emotionFill(e.emotion))} className="w-full text-brand-300" />
        {loaded && (
          <p className="text-sm text-brand-100">
            {week.length === 0 ? 'Your nest is empty this week' : `${plural(week.length, 'entry', 'entries')} in your nest this week`}
          </p>
        )}
      </div>
    </section>
  );
}

function TherapistHero({ firstName, next, weekCount }) {
  const name = next?.clientId?.name || 'your client';
  const shared = sharedEntries(next).length;
  return (
    <section className="panel p-6 sm:p-9">
      <Nest className="pointer-events-none absolute -bottom-16 -right-10 w-[420px] text-brand-300 opacity-40" />
      <div className="relative">
        <p className="text-brand-100">{greeting()}, {firstName}</p>
        {next ? (
          <>
            <h1 className="title mt-1 max-w-xl text-white">Your next session is with {name}</h1>
            <p className="mt-3 text-lg text-brand-50">{formatDateTime(next.appointmentDate)}, {relativeTime(next.appointmentDate)}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {next.clientId?._id && (
                <Link to={`/ChatSessions/${next.clientId._id}`} state={{ name }} className="btn bg-white text-brand-900 hover:bg-brand-50">
                  <FiMessageCircle className="h-4 w-4" aria-hidden="true" /> Message
                </Link>
              )}
              {shared > 0 && (
                <Link to={`/ClientNotes/${next._id}`} className="btn bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/20">
                  <FiBookOpen className="h-4 w-4" aria-hidden="true" /> Read {plural(shared, 'shared entry', 'shared entries')}
                </Link>
              )}
            </div>
          </>
        ) : (
          <h1 className="title mt-1 text-white">No upcoming sessions</h1>
        )}
        <p className="mt-6 text-sm text-brand-100">
          {weekCount === 0 ? 'Nothing booked in the next 7 days.' : `${plural(weekCount, 'session')} in the next 7 days.`}
        </p>
      </div>
    </section>
  );
}

function NextSession({ sessions, loading }) {
  const [next, ...later] = sessions;
  if (!next) {
    return (
      <section className="card">
        {loading ? (
          <LoadingBlock label="Loading sessions…" />
        ) : (
          <EmptyState icon={FiCalendar} title="No upcoming sessions" action={<Link to="/sessions" className="btn-primary">Book a session</Link>}>
            When you book a session, it will show up here.
          </EmptyState>
        )}
      </section>
    );
  }
  const therapist = next.therapistId;
  return (
    <section className="card card-pad">
      <h2 className="text-lg font-semibold">Next session</h2>
      <div className="mt-4 flex items-center gap-4">
        <DateTile value={next.appointmentDate} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-stone-900">{therapist?.name || 'Your therapist'}</p>
          <p className="text-sm text-stone-600">{formatDateTime(next.appointmentDate)}</p>
          <p className="text-sm text-stone-600">{relativeTime(next.appointmentDate)}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {therapist?._id && (
          <Link to={`/ChatSessions/${therapist._id}`} state={{ name: therapist.name }} className="btn-primary flex-1">
            <FiMessageCircle className="h-4 w-4" aria-hidden="true" /> Message
          </Link>
        )}
        <Link to="/sessions" className="btn-secondary flex-1">All sessions</Link>
      </div>
      {later.length > 0 && (
        <p className="mt-4 text-sm text-stone-600">
          Then {later[0].therapistId?.name || 'another session'}, {formatDateTime(later[0].appointmentDate)}
        </p>
      )}
    </section>
  );
}

function Patterns({ entries }) {
  const { count, emotion, trigger, averageIntensity } = summarise(entries, 30);
  const rows = [
    ['Entries', count],
    ['Most common feeling', emotion?.count > 1 && emotion.label],
    ['Average intensity', averageIntensity && `${averageIntensity} out of 10`],
    ['Most common trigger', trigger?.count > 1 && trigger.label],
  ].filter(([, value]) => value);
  return (
    <section className="card card-pad">
      <h2 className="text-lg font-semibold">Your last 30 days</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-stone-600">No entries in this period. Add one and your patterns will start to show here.</p>
      ) : (
        <dl className="mt-3 divide-y divide-stone-100">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
              <dt className="text-stone-600">{label}</dt>
              <dd className="text-right font-semibold text-stone-900 first-letter:uppercase">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function ClientHome({ emotions, upcoming, sessionsLoading, sessionsFailed }) {
  const { loading, error } = useSelector((state) => state.journal);
  const dispatch = useDispatch();
  return (
    <div className="grid items-start gap-6 xl:grid-cols-5">
      <section className="card card-pad xl:col-span-3">
        <div className="mb-1 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Recent feelings</h2>
          <Link to="/emotions" className="link text-sm">Open journal</Link>
        </div>
        {emotions.length > 0 ? (
          <MoodChart entries={emotions} />
        ) : loading ? (
          <LoadingBlock label="Loading your journal…" />
        ) : error ? (
          <div className="mt-4"><LoadError onRetry={() => dispatch(fetchEmotions())}>We couldn&apos;t load your journal.</LoadError></div>
        ) : (
          <EmptyState
            icon={FiBookOpen}
            title="Your journal is empty"
            action={<Link to="/emotions" className="btn-primary"><FiPlus className="h-4 w-4" aria-hidden="true" /> Add your first entry</Link>}
          >
            Even a short note about how you feel can help you and your therapist spot patterns.
          </EmptyState>
        )}
      </section>
      <div className="grid gap-6 md:grid-cols-2 xl:col-span-2 xl:grid-cols-1">
        {!sessionsFailed && <NextSession sessions={upcoming} loading={sessionsLoading} />}
        {emotions.length > 0 && <Patterns entries={emotions} />}
      </div>
    </div>
  );
}

// One row per client, alphabetical, with how many sessions and shared entries they have.
const clientsFrom = (sessions) => {
  const map = new Map();
  for (const s of sessions) {
    if (!s.clientId?._id) continue;
    const row = map.get(s.clientId._id) || { ...s.clientId, sessions: 0, shared: 0 };
    row.sessions += 1;
    row.shared += sharedEntries(s).length;
    map.set(s.clientId._id, row);
  }
  return [...map.values()].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
};

function TherapistHome({ sessions, upcoming, loading }) {
  const clients = useMemo(() => clientsFrom(sessions), [sessions]);
  return (
    <div className="grid items-start gap-6 xl:grid-cols-5">
      <section className="card xl:col-span-3">
        <div className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <h2 className="text-lg font-semibold">Coming up</h2>
          <Link to="/sessions" className="link text-sm">All sessions</Link>
        </div>
        {upcoming.length === 0 ? (
          loading ? <LoadingBlock label="Loading sessions…" /> : (
            <EmptyState icon={FiCalendar} title="No upcoming sessions">New bookings from clients will appear here.</EmptyState>
          )
        ) : (
          <ul className="divide-y divide-stone-100 px-5 pb-2 sm:px-6">
            {upcoming.slice(0, 5).map((s) => (
              <li key={s._id} className="flex items-center gap-4 py-4">
                <DateTile value={s.appointmentDate} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-stone-900">{s.clientId?.name || 'Unknown client'}</p>
                  <p className="text-sm text-stone-600">{formatTime(s.appointmentDate)}, {relativeTime(s.appointmentDate)}</p>
                  {s.sessionNotes?.sharedNotes && <p className="mt-1 line-clamp-1 text-sm text-stone-600">{s.sessionNotes.sharedNotes}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="card xl:col-span-2">
        <h2 className="px-5 pt-5 text-lg font-semibold sm:px-6 sm:pt-6">Your clients</h2>
        {clients.length === 0 ? (
          <p className="px-5 pb-6 pt-2 text-sm text-stone-600 sm:px-6">Clients appear here once they book with you.</p>
        ) : (
          <ul className="p-2 sm:p-3">
            {clients.map((c) => (
              <li key={c._id}>
                <Link to={`/ChatSessions/${c._id}`} state={{ name: c.name }} className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-stone-50">
                  <Avatar name={c.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-stone-900">{c.name}</span>
                    <span className="block text-sm text-stone-600">
                      {plural(c.sessions, 'session')}{c.shared > 0 && `, ${plural(c.shared, 'shared entry', 'shared entries')}`}
                    </span>
                  </span>
                  <FiChevronRight className="h-5 w-5 text-stone-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const Dashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const journal = useSelector((state) => state.journal);
  const { sessions, loading, error } = useSelector((state) => state.sessions);
  const dispatch = useDispatch();
  const isClient = user?.role === 'Client';

  useEffect(() => {
    if (user) {
      if (user.role === 'Client') dispatch(fetchEmotions());
      dispatch(fetchMySessions());
    }
  }, [dispatch, user]);

  const upcoming = useMemo(
    () => sessions.filter(isUpcoming).sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate)),
    [sessions]
  );
  const weekCount = upcoming.filter((s) => new Date(s.appointmentDate) - Date.now() < 7 * 86400000).length;
  const firstName = user?.name?.split(' ')[0];
  const sessionsFailed = Boolean(error) && sessions.length === 0;

  return (
    <div className="page space-y-6">
      {isClient ? (
        <ClientHero firstName={firstName} emotions={journal.emotions} loaded={!journal.loading && !journal.error} />
      ) : sessions.length === 0 && (loading || error) ? (
        <h1 className="title">{greeting()}, {firstName}</h1>
      ) : (
        <TherapistHero firstName={firstName} next={upcoming[0]} weekCount={weekCount} />
      )}
      {sessionsFailed && <LoadError onRetry={() => dispatch(fetchMySessions())}>We couldn&apos;t load your sessions.</LoadError>}
      {isClient ? (
        <ClientHome emotions={journal.emotions} upcoming={upcoming} sessionsLoading={loading} sessionsFailed={sessionsFailed} />
      ) : (
        !sessionsFailed && <TherapistHome sessions={sessions} upcoming={upcoming} loading={loading} />
      )}
    </div>
  );
};

export default Dashboard;
