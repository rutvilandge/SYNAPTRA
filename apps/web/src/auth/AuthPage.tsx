import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Fingerprint } from 'lucide-react';
import { useAuth } from './AuthContext';

export function AuthPage() {
  const { user, loading, error: sessionError, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  if (loading) return <main className="auth-state">Restoring your session…</main>;
  if (user) return <Navigate to="/app" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setWorking(true);
    try {
      if (mode === 'signup') await signUp(name, email, password);
      else await signIn(email, password);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Authentication could not be completed.'); }
    finally { setWorking(false); }
  }

  return <main className="auth-page">
    <div className="auth-top"><Link to="/" className="auth-back"><ArrowLeft size={15} /> Back to SYNAPTRA</Link><span className="auth-mark"><Fingerprint size={18} /> SECURE WORKSPACE ACCESS</span></div>
    <section className="auth-card">
      <div className="eyebrow"><span className="eyebrow-line" /> {mode === 'signup' ? 'A BETTER PLACE FOR YOUR KNOWLEDGE' : 'WELCOME BACK'}</div>
      <h1>{mode === 'signup' ? 'Create your workspace account.' : 'Your evidence awaits.'}</h1>
      <p className="auth-intro">{mode === 'signup' ? 'Start a private, evidence-first knowledge workspace.' : 'Sign in to continue to your knowledge workspace.'}</p>
      {sessionError && <div className="form-error" role="alert">{sessionError}</div>}
      {error && <div className="form-error" role="alert">{error}</div>}
      <form onSubmit={submit} className="auth-form">
        {mode === 'signup' && <label>Your name<input required maxLength={100} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></label>}
        <label>Email address<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password<input required type="password" minLength={8} maxLength={128} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <button className="button" type="submit" disabled={working}>{working ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <ArrowRight size={16} /></button>
      </form>
      <div className="auth-switch">
        {mode === 'signin' && <span>New to SYNAPTRA? <button type="button" onClick={() => setMode('signup')}>Create account</button></span>}
        {mode === 'signup' && <span>Already have an account? <button type="button" onClick={() => setMode('signin')}>Sign in</button></span>}
      </div>
      <p className="auth-privacy">Passwords are securely hashed. Sessions use HTTP-only cookies and stay on the SYNAPTRA server.</p>
    </section>
  </main>;
}
