
import { useState } from 'react';

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // FORGOT PASSWORD
      if (isForgotPassword) {
        const response = await fetch(
          'https://taskmate-s3cr.onrender.com/api/password/forgot-password',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Something went wrong');
        }

        setSuccess(
          'If your account exists, a password reset link will be sent to your email.'
        );
        return;
      }

      // LOGIN OR REGISTER
      const endpoint = isLogin ? 'login' : 'register';

      const response = await fetch(
        `https://taskmate-s3cr.onrender.com/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...(isLogin ? {} : { name }),
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      if (isLogin) {
        onLogin(data);
      } else {
        setIsLogin(true);
        setName('');
        setPassword('');
        setSuccess('Registration successful! Please log in.');
      }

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
          Your little spooky space to stay productive ✨
        </p>

        <h2>
          {isForgotPassword
            ? 'Forgot Password?'
            : isLogin
              ? 'Welcome Back!'
              : 'Create Account'}
        </h2>

        <p className="auth-description">
          {isForgotPassword
            ? 'Enter your email and we will send you a reset link.'
            : isLogin
              ? 'Sign in to continue your productivity journey.'
              : 'Join TaskMate and organize your little world.'}
        </p>

        <form onSubmit={handleSubmit}>

          {!isLogin && !isForgotPassword && (
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

         {!isForgotPassword && (
  <div className="password-wrapper">
    <input
      type={showPassword ? 'text' : 'password'}
      placeholder="Password (minimum 8 characters)"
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
)}

          {error && (
            <p className="auth-message">{error}</p>
          )}

          {success && (
            <p className="auth-success">{success}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isForgotPassword
                ? 'Send Reset Link'
                : isLogin
                  ? 'Login'
                  : 'Create Account'}
          </button>

        </form>

        {isLogin && !isForgotPassword && (
          <p className="auth-switch">
            <button
              type="button"
              onClick={() => {
                setIsForgotPassword(true);
                setError('');
                setSuccess('');
              }}
            >
              Forgot Password?
            </button>
          </p>
        )}

        <p className="auth-switch">
          {isForgotPassword
            ? 'Remembered your password?'
            : isLogin
              ? "Don't have an account?"
              : 'Already have an account?'}

          <button
            type="button"
           onClick={() => {
  if (isForgotPassword) {
    setIsForgotPassword(false);
    setIsLogin(true);
  } else {
    setIsLogin(!isLogin);
  }

  setError('');
  setSuccess('');
  setPassword('');
  setShowPassword(false);
}}
          >
            {isForgotPassword ? ' Login' : isLogin ? ' Register' : ' Login'}
          </button>
        </p>

      </div>
    </div>
  );
}

export default Auth;
