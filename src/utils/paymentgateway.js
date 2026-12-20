import axiosInstance, { getErrorMessage } from './axiosInstance';

/**
 * Validates booking details. Returns an error message, or null when valid.
 * `appointmentDate` is the raw value of a datetime-local input (local time, no zone).
 */
export const validateBooking = ({ therapistId, appointmentDate, sharedNotes = '' }) => {
  if (!therapistId) return 'Choose a therapist.';
  if (!appointmentDate) return 'Choose a date and time for your session.';
  const date = new Date(appointmentDate);
  if (Number.isNaN(date.getTime())) return 'Enter a valid date and time.';
  if (date.getTime() <= Date.now()) return 'Choose a time in the future.';
  if (sharedNotes.length > 500) return 'Keep your notes to 500 characters or fewer.';
  return null;
};

/** Minimum value for a datetime-local input: "now" in the user's local time. */
export const minDateTimeLocal = () => {
  const d = new Date();
  d.setSeconds(0, 0);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

/**
 * Starts Stripe Checkout. The server sets the price and verifies the payment before the
 * booking is created. Returns an error message on failure (on success the page redirects).
 */
export const handleStripeCheckout = async ({ therapistId, appointmentDate, sharedNotes = '' }) => {
  const validationError = validateBooking({ therapistId, appointmentDate, sharedNotes });
  if (validationError) return validationError;

  try {
    const { data } = await axiosInstance.post('/api/payments/checkout', {
      therapistId,
      // Send an absolute timestamp so the server doesn't reinterpret it in its own timezone.
      appointmentDate: new Date(appointmentDate).toISOString(),
      sharedNotes,
    });
    if (!data?.url) return "We couldn't start the payment. Please try again.";
    window.location.assign(data.url);
    return null;
  } catch (err) {
    return getErrorMessage(err, "We couldn't start the payment. Please try again.");
  }
};
