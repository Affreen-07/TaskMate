
import { useState } from 'react';

function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const token = window.location.pathname.split('/').pop();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://taskmate-s3cr.onrender.com/api/password/reset-password/${token}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to reset password.');
      }

      setSuccess('Password reset successful! You can now log in.');
      setPassword('');
      setConfirmPassword('');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-decoration">🎃 🦇 🎃</div>

        <h1>TaskMate</h1>

        <p className="auth-subtitle">
          A fresh start to your productivity journey ✨
        </p>

        <h2>Reset Password</h2>

        <p className="auth-description">
          Create a new password for your account.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="password-wrapper">
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="New password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    minLength={8}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? '🙈' : '👁️'}
  </button>
</div>

<div className="password-wrapper">
  <input
    type={showConfirmPassword ? 'text' : 'password'}
    placeholder="Confirm new password"
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    minLength={8}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
  >
    {showConfirmPassword ? '🙈' : '👁️'}
  </button>
</div>

    


          {error && (
            <p className="auth-message">{error}</p>
          )}

          {success && (
            <p className="auth-success">{success}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' : 'Reset Password'}
          </button>

        </form>

        {success && (
          <button
            type="button"
            onClick={() => {
              window.location.href = '/';
            }}
          >
            Go to Login
          </button>
        )}

      </div>
    </div>
  );
}

export default ResetPassword;
