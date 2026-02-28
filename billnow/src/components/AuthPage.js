import React, { useState } from 'react';

function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = mode === 'signup';

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim() || (isSignup && !name.trim())) {
      setError('Please fill all required fields.');
      return;
    }

    try {
      setIsSubmitting(true);

      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const payload = isSignup
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      onAuthSuccess(data);
      resetForm();
    } catch (authError) {
      setError(authError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="card shadow-sm p-4" style={{ maxWidth: '500px', width: '100%' }}>
        <h3 className="mb-2 text-center fw-bold">BillNow</h3>
        <p className="text-muted text-center mb-4">
          {isSignup ? 'Create your account' : 'Login to continue'}
        </p>

        <div className="d-flex gap-2 mb-3">
          <button
            type="button"
            className={`btn ${!isSignup ? 'btn-brand' : 'btn-outline-dark'} w-100`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn ${isSignup ? 'btn-brand' : 'btn-outline-dark'} w-100`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {isSignup && <p className="text-muted small mb-3">New accounts are created as Staff.</p>}

          {error && <p className="text-danger mb-2">{error}</p>}

          <button type="submit" className="btn btn-brand w-100" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait...' : isSignup ? 'Create Account' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthPage;
