/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiBookOpen, FiSearch, FiShare2, FiTrash2 } from 'react-icons/fi';
import { deleteExistingEmotion, fetchEmotions } from '../features/emotionSlice';
import { fetchClientSessions } from '../features/sessionSlice';
import axiosInstance, { getErrorMessage } from '../utils/axiosInstance';
import { emotionMeta } from '../utils/emotions';
import { formatDate, formatDateTime, formatTime, plural } from '../utils/format';
import { summarise } from '../utils/insights';
import { useConfirm } from './ConfirmDialog';
import { EmotionBadge, EmptyState, Intensity, LoadError, LoadingBlock, Modal, Spinner } from './ui';

function Summary({ emotions }) {
  const { count, emotion, trigger } = summarise(emotions, 30);
  if (!count) return null;
  return (
    <p className="text-stone-600">
      In the last 30 days you wrote <strong className="text-stone-900">{plural(count, 'entry', 'entries')}</strong>.
      {emotion?.count > 1 && <> Most common feeling: <strong className="text-stone-900">{emotion.label.toLowerCase()}</strong>.</>}
      {trigger?.count > 1 && <> Most common trigger: <strong className="text-stone-900">{trigger.label}</strong>.</>}
    </p>
  );
}

function EntryCard({ entry, onShare, onDelete }) {
  return (
    <li className="card p-4 transition-shadow hover:shadow-lift sm:p-5">
      <div className="flex items-start gap-4">
        <EmotionBadge meta={emotionMeta(entry.emotion)} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <Link to={`/emotion/${entry._id}`} className="truncate text-lg font-semibold text-stone-900 hover:text-brand-700 hover:underline">
              {entry.emotion}
            </Link>
            <span className="shrink-0 text-[13px] text-stone-500">{formatTime(entry.timestamp)}</span>
          </div>
          <div className="mt-2 max-w-xs"><Intensity value={entry.intensity} /></div>
          {entry.notes && <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-stone-700">{entry.notes}</p>}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {entry.triggers?.map((t) => (
                <span key={t} className="badge bg-stone-100 text-stone-700">{t}</span>
              ))}
            </div>
            <div className="-mr-2 ml-auto flex">
              <button type="button" className="btn-ghost btn-sm" onClick={() => onShare(entry)}>
                <FiShare2 className="h-3.5 w-3.5" aria-hidden="true" /> Share
              </button>
              <button type="button" className="btn-danger-ghost btn-sm" onClick={() => onDelete(entry)}>
                <FiTrash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

const EmotionList = () => {
  const { emotions, loading, error } = useSelector((state) => state.journal);
  const sessions = useSelector((state) => state.sessions.sessions);
  const dispatch = useDispatch();
  const confirm = useConfirm();

  const [query, setQuery] = useState('');
  const [sharing, setSharing] = useState(null); // entry being shared
  const [sessionId, setSessionId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    dispatch(fetchClientSessions());
    dispatch(fetchEmotions());
  }, [dispatch]);

  // Matching entries, newest first, grouped by day.
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = emotions
      .filter((e) => !q || [e.emotion, e.notes, ...(e.triggers || [])].some((text) => text?.toLowerCase().includes(q)))
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const map = new Map();
    for (const e of sorted) {
      const key = formatDate(e.timestamp);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(e);
    }
    return [...map.entries()];
  }, [emotions, query]);

  const handleDelete = async (entry) => {
    const ok = await confirm({
      title: 'Delete this entry?',
      message: `“${entry.emotion}” from ${formatDateTime(entry.timestamp)} will be permanently deleted from your journal.`,
      confirmLabel: 'Delete entry',
      danger: true,
    });
    if (!ok) return;
    try {
      await dispatch(deleteExistingEmotion(entry._id)).unwrap();
      toast.success('Entry deleted');
    } catch (err) {
      toast.error(err?.message || "We couldn't delete that entry. Please try again.");
    }
  };

  const handleShare = async () => {
    if (!sessionId) return;
    setBusy(true);
    try {
      await axiosInstance.patch('/api/sessions/update', { emotion: { _id: sharing._id }, sessionId });
      toast.success('Entry shared with your therapist');
      setSharing(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "We couldn't share that entry. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const openShare = (entry) => {
    setSharing(entry);
    setSessionId('');
  };

  if (emotions.length === 0) {
    if (loading) return <div className="card"><LoadingBlock label="Loading your journal…" /></div>;
    if (error) return <LoadError onRetry={() => dispatch(fetchEmotions())}>We couldn&apos;t load your journal.</LoadError>;
    return (
      <div className="card">
        <EmptyState icon={FiBookOpen} title="No entries yet">
          Start with how you feel right now. Only you can see your journal.
        </EmptyState>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 space-y-4">
        <Summary emotions={emotions} />
        <div className="relative">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" aria-hidden="true" />
          <label htmlFor="journal-search" className="sr-only">Search your journal</label>
          <input
            id="journal-search"
            type="search"
            className="input pl-10"
            placeholder="Search feelings, notes or triggers"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FiSearch}
            title="No matching entries"
            action={<button type="button" className="btn-secondary" onClick={() => setQuery('')}>Clear search</button>}
          >
            Try a different word.
          </EmptyState>
        </div>
      ) : (
        <div className="space-y-7">
          {groups.map(([day, entries]) => (
            <section key={day}>
              <h3 className="mb-3 flex items-center gap-3 text-sm font-semibold text-stone-600">
                {day} <span className="h-px flex-1 bg-stone-200" aria-hidden="true" />
              </h3>
              <ul className="space-y-3">
                {entries.map((entry) => (
                  <EntryCard key={entry._id} entry={entry} onShare={openShare} onDelete={handleDelete} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(sharing)}
        onClose={() => setSharing(null)}
        title="Share with your therapist"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setSharing(null)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={handleShare} disabled={!sessionId || busy}>
              {busy && <Spinner className="h-4 w-4" />} Share entry
            </button>
          </>
        }
      >
        {sessions.length === 0 ? (
          <p className="text-sm text-stone-600">
            You can share entries once you have a session booked.{' '}
            <Link to="/sessions" className="link">Book a session</Link>
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm text-stone-600">
              The therapist for this session will be able to read your <strong>{sharing?.emotion}</strong> entry, including its notes and triggers.
            </p>
            <label htmlFor="share-session" className="label">Session</label>
            <select id="share-session" className="input" value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
              <option value="">Choose a session</option>
              {sessions.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.therapistId?.name || 'Therapist'}, {formatDateTime(s.appointmentDate)}
                </option>
              ))}
            </select>
          </>
        )}
      </Modal>
    </>
  );
};

export default EmotionList;
