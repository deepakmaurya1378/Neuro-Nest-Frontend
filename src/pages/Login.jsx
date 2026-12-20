import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { handleLogin } from '../features/authSlice';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { Alert, Spinner } from '../components/ui';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await dispatch(handleLogin({ email, password })).unwrap();
    } catch (message) {
      setError(typeof message === 'string' ? message : "We couldn't log you in. Please try again.");
    }
  };

  if (isAuthenticated) {
    return <Navigate to={location.state?.from || '/dashboard'} replace />;
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your journal, sessions and messages."
      footer={
        <>
          New to Neuro Nest?{' '}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handle} className="space-y-5">
        <div>
          <label htmlFor="login-email" className="label">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            required
          />
        </div>

        <div>
          <label htmlFor="login-password" className="label">Password</label>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <Alert>{error}</Alert>}

        <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
          {loading && <Spinner className="h-4 w-4" />}
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
