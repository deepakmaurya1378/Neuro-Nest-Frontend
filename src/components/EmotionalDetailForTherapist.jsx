import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiBookOpen, FiSearch } from 'react-icons/fi';
import { fetchMySessions } from '../features/sessionSlice';
import { emotionMeta } from '../utils/emotions';
import { formatDateTime } from '../utils/format';
import { sharedEntries } from '../utils/insights';
import { Avatar, EmotionBadge, EmptyState, Intensity, LoadError, LoadingBlock } from './ui';

// Shared journal entries attached to one session (visible to its client and therapist).
export default function EmotionalDetailForTherapist() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { sessions, loading, error } = useSelector((state) => state.sessions);
  const user = useSelector((state) => state.auth.user);
  const session = sessions?.find((s) => s._id === sessionId);

  // Load sessions when this page is opened directly or refreshed.
  useEffect(() => {
    if (!session) dispatch(fetchMySessions());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, sessionId]);

  const notes = normalizeEntries(sharedEntries(session));
  const isClient = user?.role === 'Client';
  const other = isClient ? session?.therapistId : session?.clientId;

  return (
    <div className="page-narrow">
      <button type="button" onClick={() => navigate(-1)} className="btn-ghost -ml-3 mb-4">
        <FiArrowLeft className="h-4 w-4" /> Back
      </button>

      {!session ? (
        <div className="card">
          {loading ? (
            <LoadingBlock />
          ) : error ? (
            <div className="p-5"><LoadError onRetry={() => dispatch(fetchMySessions())}>We couldn&apos;t load this session.</LoadError></div>
          ) : (
            <EmptyState icon={FiSearch} title="Session not found">It may have been deleted.</EmptyState>
          )}
        </div>
      ) : (
        <>
          <div className="card mb-6 flex items-center gap-4 p-5">
            <Avatar name={other?.name || '?'} size="lg" />
            <div>
              <h1 className="font-display text-2xl font-normal tracking-normal">{other?.name || (isClient ? 'Your therapist' : 'Unknown client')}</h1>
              <p className="mt-1 text-sm text-stone-600">Session on {formatDateTime(session.appointmentDate)}</p>
            </div>
          </div>

          <h2 className="mb-3 px-1 text-lg font-semibold">
            Shared journal entries ({notes.length})
          </h2>
          {notes.length === 0 ? (
            <div className="card">
              <EmptyState icon={FiBookOpen} title="No shared entries">
                {isClient ? 'Use Share on a journal entry to add it here.' : "Your client hasn't shared any entries for this session."}
              </EmptyState>
            </div>
          ) : (
            <ul className="space-y-3">
              {notes.map((note, index) => {
                const meta = emotionMeta(note.emotion);
                return (
                  <li key={note._id || index} className="card p-5">
                    <div className="flex items-start gap-4">
                      <EmotionBadge meta={meta} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-lg font-semibold text-stone-900">{note.emotion}</p>
                          <p className="text-[13px] text-stone-500">{note.timestamp ? formatDateTime(note.timestamp) : 'Unknown date'}</p>
                        </div>
                        <div className="mt-2 max-w-xs"><Intensity value={note.intensity} /></div>
                        {note.notes && <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-stone-700">{note.notes}</p>}
                        {note.triggers.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {note.triggers.map((t) => (
                              <span key={t} className="badge bg-stone-100 text-stone-600">{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

// Fills in gaps left by older data; newest first.
function normalizeEntries(entries) {
  return entries
    .map((entry) => ({
      emotion: entry.emotion || 'Unknown',
      intensity: entry.intensity || 0,
      notes: entry.notes || '',
      triggers: Array.isArray(entry.triggers) ? entry.triggers : [],
      timestamp: entry.timestamp || null,
      _id: entry._id || null,
    }))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}
