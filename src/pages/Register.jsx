import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiCheckCircle, FiHeart, FiUserCheck } from 'react-icons/fi';
import { register } from '../features/authSlice';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { Alert, Spinner } from '../components/ui';

const ROLES = [
  { value: 'Client', label: 'I want support', description: 'Journal, book sessions and chat', icon: FiHeart },
  { value: 'Therapist', label: "I'm a therapist", description: 'Support clients on Neuro Nest', icon: FiUserCheck },
];

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    qualification: '',
    specialization: '',
    licenseNumber: '',
  });
  const [role, setRole] = useState('Client');
  const [licenseDocument, setLicenseDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const isTherapist = role === 'Therapist';

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await dispatch(register({ ...form, role, licenseDocument })).unwrap();
      if (isTherapist) {
        setPendingVerification(true);
      } else {
        toast.success('Account created. Please log in.');
        navigate('/');
      }
    } catch (message) {
      setError(typeof message === 'string' ? message : "We couldn't create your account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (pendingVerification) {
    return (
      <AuthLayout title="Thanks for registering" subtitle="Your therapist account has been submitted.">
        <div className="text-center">
          <FiCheckCircle className="mx-auto h-10 w-10 text-brand-600" aria-hidden="true" />
          <p className="mt-4 text-sm text-stone-600">
            Verification can take up to 24 hours. We&apos;ll contact you by phone and email about next steps.
          </p>
          <Link to="/" className="btn-primary mt-6 w-full">
            Back to login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It only takes a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/" className="link">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleRegister} className="space-y-5">
        <fieldset>
          <legend className="label">How will you use Neuro Nest?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map(({ value, label, description, icon: Icon }) => {
              const active = role === value;
              return (
                <label
                  key={value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl p-3.5 ring-1 transition ${
                    active ? 'bg-brand-50 ring-2 ring-brand-500' : 'bg-white ring-stone-200 hover:ring-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={value}
                    checked={active}
                    onChange={() => setRole(value)}
                    className="sr-only"
                  />
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-brand-600 text-white' : 'bg-stone-100 text-stone-500'}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-stone-900">{label}</span>
                    <span className="block text-[13px] text-stone-600">{description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="reg-name" className="label">Full name</label>
          <input id="reg-name" type="text" autoComplete="name" className="input" value={form.name} onChange={set('name')} required />
        </div>
        <div>
          <label htmlFor="reg-email" className="label">Email</label>
          <input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com" className="input" value={form.email} onChange={set('email')} required />
        </div>
        <div>
          <label htmlFor="reg-password" className="label">Password</label>
          <PasswordInput id="reg-password" autoComplete="new-password" minLength={8} value={form.password} onChange={set('password')} required />
          <p className="hint">At least 8 characters.</p>
        </div>

        {isTherapist && (
          <div className="animate-fade-in space-y-5 well p-4">
            <p className="font-semibold text-stone-900">Professional details</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-phone" className="label">Phone</label>
                <input id="reg-phone" type="tel" autoComplete="tel" className="input" value={form.phone} onChange={set('phone')} required />
              </div>
              <div>
                <label htmlFor="reg-license" className="label">License number</label>
                <input id="reg-license" type="text" className="input" value={form.licenseNumber} onChange={set('licenseNumber')} required />
              </div>
            </div>
            <div>
              <label htmlFor="reg-qualification" className="label">Qualification</label>
              <input id="reg-qualification" type="text" className="input" value={form.qualification} onChange={set('qualification')} required />
            </div>
            <div>
              <label htmlFor="reg-specialization" className="label">Specialization</label>
              <input id="reg-specialization" type="text" placeholder="e.g. CBT, Psychoanalysis" className="input" value={form.specialization} onChange={set('specialization')} required />
            </div>
            <div>
              <label htmlFor="reg-document" className="label">License document</label>
              <input
                id="reg-document"
                type="file"
                accept=".pdf,.jpg,.png"
                onChange={(e) => setLicenseDocument(e.target.files[0])}
                className="block w-full text-sm text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-sm file:font-medium file:text-stone-700 file:ring-1 file:ring-stone-200 hover:file:bg-stone-50"
                required
              />
              <p className="hint">PDF, JPG or PNG.</p>
            </div>
          </div>
        )}

        {error && <Alert>{error}</Alert>}

        <button type="submit" className="btn-primary btn-lg w-full" disabled={isLoading}>
          {isLoading && <Spinner className="h-4 w-4" />}
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
