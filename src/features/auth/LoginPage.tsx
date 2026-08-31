import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/employees');
    } catch {
      setError('Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-left">
          <div className="login-form-box">
            <div className="login-logo-wrap">
              <span className="login-logo">HR</span>
            </div>

            <h3 className="login-title">Sign In</h3>
            <p className="login-subtitle">HR &amp; Payroll Suite</p>

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <div className="input-wrap">
                  <span className="input-icon">✉</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="input-wrap">
                  <span className="input-icon">🔒</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {error && <div className="error-text message error">{error}</div>}

              <button type="submit" className="login-btn" disabled={isLoading}>
                {isLoading ? 'Signing In…' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>

        <div className="login-right">
          <div className="login-right-copy">
            <h2>HR &amp; Payroll</h2>
            <p>Attendance, leave, payroll, performance, and workforce reporting in one place.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
