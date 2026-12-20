/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiBookOpen, FiCalendar, FiEdit2, FiMessageCircle, FiTrash2 } from 'react-icons/fi';
import { deleteSession, fetchMySessions, updateSession } from '../features/sessionSlice';
import { formatDateTime, isUpcoming, plural, relativeTime, toLocalInput } from '../utils/format';
import { sharedEntries } from '../utils/insights';
import { minDateTimeLocal } from '../utils/paymentgateway';
import { useConfirm } from './ConfirmDialog';
import { DateTile, EmptyState, LoadError, LoadingBlock, Modal, Spinner } from './ui';

function EditSessionModal({ session, onClose }) {
  const dispatch = useDispatch();
  const [sharedNotes, setSharedNotes] = useState(session?.sessionNotes?.sharedNotes || '');
  const [appointmentDate, setAppointmentDate] = useState(toLocalInput(session?.appointmentDate));
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dispatch(
        updateSession({
          sessionId: session._id,
          updatedData: {
            sessionNotes: { sharedNotes },
            appointmentDate: appointmentDate ? new Date(appointmentDate).toISOString() : undefined,
          },
        })
      ).unwrap();
      toast.success('Session updated');
      onClose();
    } catch (message) {
      toast.error(typeof message === 'string' ? message : "We couldn't update that session. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit session"
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="edit-session-form" className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />} Save changes
          </button>
        </>
      }
    >
      <form id="edit-session-form" onSubmit={save} className="space-y-4">
        <div>
          <label htmlFor="edit-date" className="label">Date &amp; time</label>
          <input
            id="edit-date"
            type="datetime-local"
            className="input"
            min={minDateTimeLocal()}
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="edit-notes" className="label">Shared notes</label>
          <textarea
            id="edit-notes"
            className="input resize-none"
            rows={4}
            maxLength={500}
            value={sharedNotes}
            onChange={(e) => setSharedNotes(e.target.value)}
            
          />
          <p className="hint flex justify-between gap-4"><span>You can both see and edit these.</span> {sharedNotes.length}/500</p>
        </div>
      </form>
    </Modal>
  );
}

function SessionCard({ session, role, onEdit, onDelete }) {
  const other = role === 'Client' ? session.therapistId : session.clientId;
  const upcoming = isUpcoming(session);
  const shared = sharedEntries(session).length;

  return (
    <li className="card overflow-hidden">
      <div className="flex items-start gap-4 p-4 sm:p-5">
        <DateTile value={session.appointmentDate} muted={!upcoming} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold text-stone-900">{other?.name || 'Unknown'}</p>
          <p className="text-sm text-stone-600">{formatDateTime(session.appointmentDate)}</p>
          <p className="text-sm text-stone-600">{relativeTime(session.appointmentDate)}</p>
        </div>
      </div>
      {session.sessionNotes?.sharedNotes && (
        <div className="well mx-4 mb-4 whitespace-pre-wrap break-words px-4 py-3 text-sm text-stone-700 sm:mx-5">
          <span className="mb-0.5 block text-[13px] font-semibold text-stone-600">Shared notes</span>
          {session.sessionNotes.sharedNotes}
        </div>
      )}
      <div className="flex flex-wrap gap-1 border-t border-stone-100 px-2 py-2 sm:px-3">
        {other?._id && (
          <Link to={`/ChatSessions/${other._id}`} state={{ name: other.name }} className="btn-ghost btn-sm">
            <FiMessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Message
          </Link>
        )}
        {shared > 0 && (
          <Link to={`/ClientNotes/${session._id}`} className="btn-ghost btn-sm">
            <FiBookOpen className="h-3.5 w-3.5" aria-hidden="true" /> {plural(shared, 'shared entry', 'shared entries')}
          </Link>
        )}
        <button type="button" className="btn-ghost btn-sm" onClick={() => onEdit(session)}>
          <FiEdit2 className="h-3.5 w-3.5" aria-hidden="true" /> Edit
        </button>
        <button type="button" className="btn-danger-ghost btn-sm ml-auto" onClick={() => onDelete(session)}>
          <FiTrash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
        </button>
      </div>
    </li>
  );
}

// Session list for the logged-in user (client or therapist), with Upcoming / Past tabs.
const SessionsList = () => {
  const dispatch = useDispatch();
  const role = useSelector((state) => state.auth.user?.role);
  const { sessions, loading, error } = useSelector((state) => state.sessions);
  const confirm = useConfirm();
  const [tab, setTab] = useState('upcoming');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(fetchMySessions());
  }, [dispatch]);

  const { upcoming, past } = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate));
    return { upcoming: sorted.filter(isUpcoming), past: sorted.filter((s) => !isUpcoming(s)).reverse() };
  }, [sessions]);

  const handleDelete = async (session) => {
    const ok = await confirm({
      title: 'Delete this session?',
      message: `The session on ${formatDateTime(session.appointmentDate)} will be removed for both of you. This can't be undone.`,
      confirmLabel: 'Delete session',
      danger: true,
    });
    if (!ok) return;
    try {
      await dispatch(deleteSession(session._id)).unwrap();
      toast.success('Session deleted');
    } catch (message) {
      toast.error(typeof message === 'string' ? message : "We couldn't delete that session. Please try again.");
    }
  };

  const list = tab === 'upcoming' ? upcoming : past;
  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
    { id: 'past', label: 'Past', count: past.length },
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{role === 'Therapist' ? 'Sessions with clients' : 'Your sessions'}</h2>
        <div className="flex rounded-xl bg-stone-200/70 p-1 shadow-well" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                tab === t.id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t.label} <span className="text-stone-500">{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      {loading && sessions.length === 0 ? (
        <LoadingBlock label="Loading sessions…" />
      ) : error && sessions.length === 0 ? (
        <LoadError onRetry={() => dispatch(fetchMySessions())}>We couldn&apos;t load your sessions.</LoadError>
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState icon={FiCalendar} title={tab === 'upcoming' ? 'No upcoming sessions' : 'No past sessions'}>
            {tab === 'past'
              ? 'Sessions move here once their start time has passed.'
              : role === 'Client'
                ? 'Use the form on this page to book one.'
                : 'New bookings from clients will appear here.'}
          </EmptyState>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((session) => (
            <SessionCard key={session._id} session={session} role={role} onEdit={setEditing} onDelete={handleDelete} />
          ))}
        </ul>
      )}

      {editing && <EditSessionModal session={editing} onClose={() => setEditing(null)} />}
    </div>
  );
};

export default SessionsList;
