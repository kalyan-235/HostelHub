import { useState } from 'react';
import { ArrowUpRight, BedDouble, Eye, EyeOff, Hammer, UtensilsCrossed } from 'lucide-react';

export function AuthPage({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'register') await onRegister({ name, email, password, studentId });
      else await onLogin({ email, password });
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  };
  const demos = [
    { role: 'Student', email: 'ava@student.hostelhub.test' },
    { role: 'Warden', email: 'warden@hostelhub.test' },
    { role: 'Admin', email: 'admin@hostelhub.test' },
    { role: 'Staff', email: 'staff@hostelhub.test' }
  ];
  return (
    <div className="auth-page">
      <div className="auth-visual">
        <a className="brand auth-brand" href="#"><span className="brand-mark"><BedDouble size={21} /></span><span className="brand-word">hostel<span>hub</span></span></a>
        <div className="auth-story"><span className="pill-label"><span /> YOUR CAMPUS, CONNECTED</span><h1>Home away<br />from home.</h1><p>Everything you need for a smoother stay, thoughtfully brought together.</p><div className="auth-preview"><div className="preview-top"><span>YOUR RESIDENCE TODAY</span><span><span className="online-dot" /> LIVE</span></div><div className="preview-row"><div className="preview-icon preview-orange"><UtensilsCrossed size={17} /></div><div><b>Tonight in the dining hall</b><span>Paneer curry · Jeera rice · Salad</span></div><ArrowUpRight size={16} /></div><div className="preview-row"><div className="preview-icon preview-green"><Hammer size={17} /></div><div><b>Maintenance update</b><span>Your lamp repair is in progress</span></div><span className="preview-status">IN PROGRESS</span></div><div className="preview-note"><span>✦</span> A better residence experience starts here.</div></div></div>
        <span className="auth-footnote">Northwood University · Residence life</span>
      </div>
      <div className="auth-panel"><div className="auth-mobile-brand"><span className="brand-mark"><BedDouble size={20} /></span>hostel<span>hub</span></div><div className="auth-form-wrap">
        <div className="auth-welcome"><span className="eyebrow">WELCOME TO YOUR RESIDENCE</span><h2>{mode === 'login' ? 'Good to have you back.' : 'Make yourself at home.'}</h2><p>{mode === 'login' ? 'Sign in to your HostelHub account to continue.' : 'Create your student account to get started.'}</p></div>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && <><label>Full name<input required minLength="2" maxLength="80" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Morgan" /></label><label>Student ID <span className="optional">OPTIONAL</span><input maxLength="30" value={studentId} onChange={(event) => setStudentId(event.target.value)} placeholder="e.g. STU-2404" /></label></>}
          <label>Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@university.edu" /></label>
          <div className="auth-password-control"><label htmlFor="auth-password">Password</label><span className="password-field"><input id="auth-password" required type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength="8" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'} /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in to HostelHub' : 'Create student account'}<ArrowUpRight size={17} /></button>
        </form>
        <p className="auth-switch">{mode === 'login' ? 'New to the residence?' : 'Already have an account?'} <button onClick={() => { setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
        <div className="demo-area"><div className="demo-heading"><span>EXPLORE THE DEMO</span><i /></div><div className="demo-chips">{demos.map((demo) => <button key={demo.role} onClick={() => { setMode('login'); setEmail(demo.email); setPassword('HostelHub!2026'); setError(''); }}><span className="demo-dot" />{demo.role}<ArrowUpRight size={12} /></button>)}</div><p>Demo password: <b>HostelHub!2026</b></p></div>
      </div><span className="auth-legal">Secure residence access · Need help? Contact your warden</span></div>
    </div>
  );
}
