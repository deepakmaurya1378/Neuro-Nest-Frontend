/* eslint-disable react/prop-types */
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { updatePassword } from '../features/authSlice';
import { Alert, Modal, Spinner } from './ui';

// "Change password" dialog, opened from the navbar's account menu.
const ChangePasswordDialog = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleClose = () => {
    setForm({ current: '', next: '', confirm: '' });
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.next.length < 8) return setError('Your new password needs at least 8 characters.');
    if (form.next !== form.confirm) return setError("The new passwords don't match.");

    setSaving(true);
    try {
      await dispatch(updatePassword({ password: form.current, newPassword: form.next })).unwrap();
      toast.success('Password updated');
      handleClose();
    } catch (message) {
      setError(typeof message === 'string' ? message : "We couldn't update your password. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Change password"
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" form="change-password-form" className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />}
            Update password
          </button>
        </>
      }
    >
      <form id="change-password-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="pw-current" className="label">Current password</label>
          <input id="pw-current" type="password" autoComplete="current-password" className="input" value={form.current} onChange={set('current')} required />
        </div>
        <div>
          <label htmlFor="pw-new" className="label">New password</label>
          <input id="pw-new" type="password" autoComplete="new-password" minLength={8} className="input" value={form.next} onChange={set('next')} required />
          <p className="hint">At least 8 characters.</p>
        </div>
        <div>
          <label htmlFor="pw-confirm" className="label">Confirm new password</label>
          <input id="pw-confirm" type="password" autoComplete="new-password" className="input" value={form.confirm} onChange={set('confirm')} required />
        </div>
        {error && <Alert>{error}</Alert>}
      </form>
    </Modal>
  );
};

export default ChangePasswordDialog;
