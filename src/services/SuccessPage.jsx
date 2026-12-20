import { useEffect, useMemo, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiAlertTriangle, FiCalendar, FiCheck, FiUser } from 'react-icons/fi';
import { createSession } from '../features/sessionSlice';
import { fetchTherapists } from '../features/therapistsSlice';
import { Alert, Spinner } from '../components/ui';
import { formatDateTime } from '../utils/format';

const SuccessPage = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const therapists = useSelector((state) => state.therapists.therapists);
  const [status, setStatus] = useState('idle'); // idle | saving | done | error
  const [error, setError] = useState('');

  // URLSearchParams already decodes values, so no extra decodeURIComponent is needed.
  const appointmentData = useMemo(() => {
    const q = new URLSearchParams(location.search);
    return {
      appointmentDate: q.get('appointmentData') || '',
      therapistId: q.get('therapistId') || '',
      sharedNotes: q.get('sharedNotes') || '',
      stripeSessionId: q.get('session_id') || '',
    };
  }, [location.search]);

  useEffect(() => {
    if (therapists.length === 0) dispatch(fetchTherapists());
  }, [dispatch, therapists.length]);

  const isValid = appointmentData.appointmentDate && appointmentData.therapistId;
  const therapistName = therapists.find((t) => t._id === appointmentData.therapistId)?.name;

  const createSessionHandler = async () => {
    setStatus('saving');
    setError('');
    try {
      await dispatch(createSession(appointmentData)).unwrap();
      setStatus('done');
    } catch (message) {
      setError(typeof message === 'string' ? message : "We couldn't confirm your session. Please try again.");
      setStatus('error');
    }
  };

  const done = status === 'done';

  return (
    <div className="page-narrow flex justify-center pt-6">
      <div className="card w-full max-w-md overflow-hidden text-center">
        <div className="panel rounded-none px-6 py-9 shadow-none">
          <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${isValid ? 'bg-white text-brand-700' : 'bg-amber-300 text-amber-900'}`}>
            {isValid ? <FiCheck className="h-7 w-7" /> : <FiAlertTriangle className="h-7 w-7" />}
          </span>
          <h1 className="mt-4 font-display text-3xl font-normal tracking-normal text-white">
            {!isValid ? 'Booking details missing' : done ? 'Session booked' : 'Confirm your booking'}</h1>
          <p className="mt-2 text-brand-100">
            {!isValid
              ? "We can't tell which session this was for."
              : done
                ? 'You can message your therapist from now on.'
                : "Payment received. Your session isn't booked until you confirm it here."}
          </p>
        </div>

        <div className="space-y-4 p-6">
          {!isValid ? (
            <Alert tone="warning">If you were charged, please <Link to="/UserManual#contact" className="link">contact us</Link> and we&apos;ll look into it.</Alert>
          ) : (
            <>
              <dl className="space-y-3 well p-4 text-left">
                <div className="flex items-center gap-3">
                  <FiUser className="h-4 w-4 text-stone-400" aria-hidden="true" />
                  <dt className="sr-only">Therapist</dt>
                  <dd className="font-medium">{therapistName || 'Your therapist'}</dd>
                </div>
                <div className="flex items-center gap-3">
                  <FiCalendar className="h-4 w-4 text-stone-400" aria-hidden="true" />
                  <dt className="sr-only">Appointment</dt>
                  <dd className="font-medium">{formatDateTime(appointmentData.appointmentDate)}</dd>
                </div>
              </dl>
              {error && <Alert>{error}</Alert>}
              {done ? (
                <Link className="btn-primary btn-lg w-full" to="/sessions">Go to my sessions</Link>
              ) : (
                <button type="button" onClick={createSessionHandler} disabled={status === 'saving'} className="btn-primary btn-lg w-full">
                  {status === 'saving' && <Spinner className="h-4 w-4" />}
                  {status === 'saving' ? 'Confirming…' : 'Confirm booking'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;
