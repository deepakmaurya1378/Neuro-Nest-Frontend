import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';
import { fetchTherapists } from '../features/therapistsSlice';
import SessionsList from '../components/SessionList';
import { Alert, PageHeader, Spinner } from '../components/ui';
import axiosInstance from '../utils/axiosInstance';
import { formatPrice } from '../utils/format';
import { handleStripeCheckout, minDateTimeLocal } from '../utils/paymentgateway';

const ScheduleSession = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const { therapists, error: therapistsError } = useSelector((state) => state.therapists);
  // A therapist can be preselected via /sessions?therapist=<id> (from the therapist list).
  const [therapistId, setTherapistId] = useState(() => new URLSearchParams(location.search).get('therapist') || '');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [sharedNotes, setSharedNotes] = useState('');
  const [price, setPrice] = useState(null);
  const [error, setError] = useState('');
  const [isPaying, setIsPaying] = useState(false);

  const isClient = user?.role === 'Client';

  useEffect(() => {
    if (isClient) {
      dispatch(fetchTherapists());
      axiosInstance
        .get('/api/payments/price')
        .then(({ data }) => setPrice(data.amount))
        .catch(() => setPrice(null));
    }
  }, [dispatch, isClient]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsPaying(true);
    const message = await handleStripeCheckout({ therapistId, appointmentDate, sharedNotes });
    if (message) {
      setError(message);
      setIsPaying(false);
    }
  };

  if (!isClient) {
    return (
      <div className="page-narrow">
        <PageHeader title="Sessions" subtitle="Reschedule, add shared notes or message a client." />
        <SessionsList />
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title="Sessions" subtitle="Book a new session, or change one you already have." />
      <div className="grid gap-6 xl:grid-cols-5">
        <form onSubmit={handleSubmit} className="card card-pad space-y-5 self-start xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Book a session</h2>
            {price && <span className="badge bg-brand-50 text-brand-700">{formatPrice(price)} per session</span>}
          </div>
          <div>
            <label htmlFor="therapist" className="label">Therapist</label>
            <select id="therapist" value={therapistId} onChange={(e) => setTherapistId(e.target.value)} className="input" required>
              <option value="">Choose a therapist</option>
              {therapists.map((therapist) => (
                <option key={therapist._id} value={therapist._id}>{therapist.name}</option>
              ))}
            </select>
            {therapistsError && <p className="field-error">We couldn&apos;t load the therapist list. Refresh the page to try again.</p>}
          </div>
          <div>
            <label htmlFor="appointment" className="label">Date &amp; time</label>
            <input
              id="appointment"
              type="datetime-local"
              min={minDateTimeLocal()}
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="input"
              required
            />
          </div>
          <div>
            <label htmlFor="shared-notes" className="label">
              Notes for your therapist <span className="font-normal text-stone-500">(optional)</span>
            </label>
            <textarea
              id="shared-notes"
              value={sharedNotes}
              maxLength={500}
              onChange={(e) => setSharedNotes(e.target.value)}
              className="input resize-none"
              rows="4"
              placeholder="Anything you'd like them to know beforehand"
            />
            <p className="hint text-right">{sharedNotes.length}/500</p>
          </div>
          {error && <Alert>{error}</Alert>}
          <button type="submit" disabled={isPaying} className="btn-primary btn-lg w-full">
            {isPaying ? <Spinner className="h-4 w-4" /> : <FiLock className="h-4 w-4" />}
            {isPaying ? 'Redirecting to payment…' : price ? `Pay ${formatPrice(price)} and book` : 'Continue to payment'}
          </button>
          <p className="text-center text-[13px] text-stone-600">You&apos;ll pay on Stripe, then return here to confirm your booking.</p>
        </form>
        <div className="xl:col-span-3">
          <SessionsList />
        </div>
      </div>
    </div>
  );
};

export default ScheduleSession;
