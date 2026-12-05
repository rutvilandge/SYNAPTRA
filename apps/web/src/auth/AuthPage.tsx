import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Fingerprint } from 'lucide-react';
import { useAuth } from './AuthContext';

export function AuthPage() {
  const { user, loading, error: sessionError, configured, signIn, signUp, resetPassword } = useAuth();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>(params.get('flow') === 'reset' ? 'reset' : 'signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  if (loading) return <main className="auth-state">Restoring your session…</main>;
  if (user) return <Navigate to="/app" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setNotice(''); setWorking(true);
    try {
      if (mode === 'signup') await signUp(name, email, password);
      else if (mode === 'reset') { await resetPassword(email); setNotice('If the account exists, Neon Auth will send a password reset email.'); }
      else await signIn(email, password);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Authentication could not be completed.'); }
    finally { setWorking(false); }
  }

  return <main className="auth-page">
    <div className="auth-top"><Link to="/" className="auth-back"><ArrowLeft size={15} /> Back to SYNAPTRA</Link><span className="auth-mark"><Fingerprint size={18} /> SECURE WORKSPACE ACCESS</span></div>
    <section className="auth-card">
      <div className="eyebrow"><span className="eyebrow-line" /> {mode === 'signup' ? 'A BETTER PLACE FOR YOUR KNOWLEDGE' : mode === 'reset' ? 'ACCOUNT RECOVERY' : 'WELCOME BACK'}</div>
      <h1>{mode === 'signup' ? 'Create your workspace account.' : mode === 'reset' ? 'Reset your password.' : 'Your evidence awaits.'}</h1>
      <p className="auth-intro">{mode === 'signup' ? 'Start a private, evidence-first knowledge workspace.' : 'Sign in to continue to your knowledge workspace.'}</p>
      {!configured && <div className="auth-notice">Neon Auth is not configured yet. Enable Managed Better Auth in Neon Console and set its Auth URL as <code>VITE_NEON_AUTH_URL</code> in the repository root <code>.env</code>. The PostgreSQL database URL is not an Auth URL.</div>}
      {sessionError && <div className="form-error" role="alert">{sessionError}</div>}
      {error && <div className="form-error" role="alert">{error}</div>}{notice && <div className="form-success" role="status">{notice}</div>}
      <form onSubmit={submit} className="auth-form">
        {mode === 'signup' && <label>Your name<input required maxLength={100} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></label>}
        <label>Email address<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        {mode !== 'reset' && <label>Password<input required type="password" minLength={8} maxLength={128} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} /></label>}
        <button className="button" type="submit" disabled={!configured || working}>{working ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset email' : 'Sign in'} <ArrowRight size={16} /></button>
      </form>
      <div className="auth-switch">
        {mode === 'signin' && <><button type="button" onClick={() => setMode('reset')}>Forgot password?</button><span>New to SYNAPTRA? <button type="button" onClick={() => setMode('signup')}>Create account</button></span></>}
        {mode === 'signup' && <span>Already have an account? <button type="button" onClick={() => setMode('signin')}>Sign in</button></span>}
        {mode === 'reset' && <span>Remembered your password? <button type="button" onClick={() => setMode('signin')}>Sign in</button></span>}
      </div>
      <p className="auth-privacy">Authentication is handled by Neon Managed Better Auth. SYNAPTRA never stores your password.</p>
    </section>
  </main>;
}
