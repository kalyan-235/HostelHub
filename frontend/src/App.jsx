import { useCallback, useEffect, useState } from 'react';
import { Activity, Bell, BedDouble, Check, ChevronDown, LogOut, Menu, Plus, X } from 'lucide-react';
import { api } from './services/api.js';
import { navigation } from './config/navigation.js';
import { initials, dateLabel, pretty, avatarTone } from './utils/format.js';
import { AuthPage } from './pages/AuthPage.jsx';
import { PageContent } from './pages/PageContent.jsx';
import { Modal } from './components/Modal.jsx';

function App() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [page, setPage] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const result = await api('/data');
      setData(result);
      setError('');
    } catch (reason) {
      if (reason.message.includes('sign in') || reason.message.includes('session has expired')) setUser(null);
      else setError(reason.message);
    }
  }, []);

  useEffect(() => {
    api('/auth/me')
      .then(({ user: current }) => {
        setUser(current);
        return api('/data');
      })
      .then(setData)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const stream = new EventSource('/api/events');
    stream.addEventListener('refresh', loadData);
    const fallback = window.setInterval(loadData, 45000);
    return () => {
      stream.close();
      window.clearInterval(fallback);
    };
  }, [user, loadData]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!mobileNav) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileNav(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileNav]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  };

  const onLogin = async (credentials) => {
    const { user: signedIn } = await api('/auth/login', { method: 'POST', body: credentials });
    setUser(signedIn);
    setData(await api('/data'));
    setPage('overview');
  };
  const onRegister = async (details) => {
    await api('/auth/register', { method: 'POST', body: details });
    await onLogin({ email: details.email, password: details.password });
  };
  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      setData(null);
    } catch (reason) {
      setError(reason.message);
    }
  };
  const mutate = async (path, options, success = 'Saved successfully.') => {
    try {
      await api(path, options);
      setModal('');
      setNotice(success);
      await loadData();
      return true;
    } catch (reason) {
      setError(reason.message);
      return false;
    }
  };

  if (loading) return <div className="loading-screen"><div className="brand-mark"><BedDouble size={22} /></div><span>Getting your home ready…</span></div>;
  if (!user) return <AuthPage onLogin={onLogin} onRegister={onRegister} />;

  const links = navigation.filter((item) => item.roles.includes(user.role));
  const active = links.find((item) => item.id === page) || links[0];
  const openAction = () => {
    const modalByPage = { rooms: 'room', repairs: 'ticket', leave: 'leave', dining: 'menu', fees: 'fee', attendance: 'attendance', notices: 'announcement' };
    if (modalByPage[page]) setModal(modalByPage[page]);
  };
  const actionLabels = { rooms: 'Add room', repairs: 'New request', leave: 'Request leave', dining: 'Edit menu', fees: 'Add fee', attendance: 'Mark attendance', notices: 'New announcement' };
  const canCreate = user.role !== 'student' && ['rooms', 'dining', 'fees', 'attendance', 'notices'].includes(page)
    || user.role === 'student' && ['repairs', 'leave'].includes(page);

  return (
    <div className="app-shell">
      {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
      <aside id="main-navigation" className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('overview'); setMobileNav(false); }}>
          <span className="brand-mark"><BedDouble size={21} strokeWidth={2.2} /></span>
          <span className="brand-word">hostel<span>hub</span><small>RESIDENT LIFE, SIMPLIFIED</small></span>
        </a>
        <div className="campus-switcher"><div className="campus-emblem">N</div><div><b>Northwood Campus</b><span>Residence portal</span></div><ChevronDown size={15} /></div>
        <span className="nav-caption">WORKSPACE</span>
        <nav className="main-nav">
          {links.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-link ${page === id ? 'selected' : ''}`} aria-current={page === id ? 'page' : undefined} onClick={() => { setPage(id); setMobileNav(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {id === 'leave' && user.role !== 'student' && data?.leaves.some((item) => item.status === 'pending') && <i className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className={`avatar ${avatarTone(user.name)}`}>{initials(user.name)}</div>
            <div className="sidebar-user-copy"><b>{user.name}</b><span>{pretty(user.role)}</span></div>
            <button title="Sign out" aria-label="Sign out" onClick={logout} className="logout-button"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation" aria-controls="main-navigation" aria-expanded={mobileNav}><Menu size={21} /></button>
          <div className="breadcrumb"><span>Residence</span><b>/</b><strong>{active?.label || 'Overview'}</strong></div>
          <div className="topbar-right">
            <span className="today-label"><span className="online-dot" /> Residence workspace</span>
            <button className="icon-button notification-button" aria-label="Announcements" onClick={() => setPage('notices')}><Bell size={18} />{data?.announcements.some((item) => item.urgent) && <i />}</button>
            <div className={`avatar top-avatar ${avatarTone(user.name)}`}>{initials(user.name)}</div>
          </div>
        </header>
        {error && <div className="alert-banner" role="alert"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><X size={16} /></button></div>}
        <section className="page-content">
          <div className="page-heading">
            <div><p className="eyebrow">{dateLabel(new Date(), { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>{page === 'overview' ? `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${user.name.split(' ')[0]}` : active?.label}</h1><p className="heading-subtitle">{pageSubtitle(page, user.role)}</p></div>
            <div className="heading-actions">
              <button className="button button-quiet" onClick={refresh} disabled={refreshing}><Activity size={16} className={refreshing ? 'refresh-icon' : ''} /> {refreshing ? 'Refreshing…' : 'Refresh'}</button>
              {canCreate && <button className="button button-primary" onClick={openAction}><Plus size={17} /> {actionLabels[page]}</button>}
            </div>
          </div>
          {!data ? <div className="empty-state"><Activity size={22} /><p>Unable to load your residence data.</p><button className="button button-primary" onClick={loadData}>Try again</button></div> : (
            <PageContent
              page={page}
              user={user}
              data={data}
              onMutate={mutate}
              onModal={setModal}
              onNavigate={setPage}
            />
          )}
        </section>
        <footer className="page-footer"><span>© {new Date().getFullYear()} HostelHub</span><span>Made for better campus living <span className="footer-heart">♥</span></span></footer>
      </main>
      {modal && <Modal type={modal} user={user} data={data} onClose={() => setModal('')} onSubmit={mutate} />}
      {notice && <div className="toast" role="status"><span className="toast-check"><Check size={15} /></span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button></div>}
    </div>
  );
}

function pageSubtitle(page, role) {
  const descriptions = {
    overview: role === 'student' ? 'Your home, requests, and residence updates — all in one place.' : 'A clear picture of what’s happening across your residence.',
    rooms: 'Room assignments and bed availability across your residence.',
    repairs: 'Keep maintenance requests moving from report to resolution.',
    leave: 'A clear, trackable process for time away from campus.',
    dining: 'This week’s meals, freshly updated by your residence team.',
    fees: 'Stay up to date with residence charges and payment status.',
    attendance: 'A reliable record of check-ins and residence attendance.',
    notices: 'Important updates from your residence team.',
    people: 'Students and support staff in your residence.'
  };
  return descriptions[page];
}

export default App;
