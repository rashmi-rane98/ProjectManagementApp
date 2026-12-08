import { BriefcaseBusiness, CalendarDays, ChevronDown, Layers3, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ActivityPage, Dashboard, Reports, Workspace } from './dashboard';
import { addActivity, loadProgram, persistProgram, saveRecord, type Values } from './forms';
import { dateOffset, manager, programName, storageKey, type Collection, type Program } from './model';
import { navigation, readRoute, type Navigate } from './navigation';
import { Changes, InfrastructurePage, Projects, Resources, Risks, Stakeholders, Work } from './operations';
import { Button, RecordDialog, type Editor } from './ui';

export default function App() {
  const [data, setData] = useState(loadProgram);
  const [route, setRoute] = useState(readRoute);
  const [readOnly, setReadOnly] = useState(false);
  const [editor, setEditor] = useState<Editor>();
  const [message, setMessage] = useState('');
  const [menu, setMenu] = useState(false);
  const routeKey = route.page + JSON.stringify(route.params);

  useEffect(() => {
    const onRoute = () => { setRoute(readRoute()); setMenu(false); setEditor(undefined); window.scrollTo(0, 0); };
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) setData(loadProgram());
    };
    window.addEventListener('hashchange', onRoute);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hashchange', onRoute);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);

  const navigate: Navigate = (page, params = {}) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, value);
    }
    const hash = '#/' + page + (query.size ? '?' + query.toString() : '');
    if (window.location.hash === hash) setMenu(false);
    else window.location.hash = hash;
  };
  const open = (next: Editor) => {
    if (readOnly && !next.record) return;
    setEditor({ ...next, readOnly: readOnly || next.readOnly });
  };

  function commit(update: (latest: Program) => Program) {
    if (readOnly) throw new Error('Switch to Program Manager to make changes.');
    const latest = localStorage.getItem(storageKey) ? loadProgram() : data;
    const next = update(latest);
    if (next === latest) return false;
    try {
      persistProgram(next);
    } catch {
      throw new Error('Browser storage is unavailable or full. Your change could not be saved.');
    }
    setData(next);
    return true;
  }

  function save(collection: Collection, values: Values) {
    const changed = commit(latest => saveRecord(latest, collection, values));
    setMessage(changed ? 'Saved to the Activity Log.' : 'No changes to save.');
  }

  function generate(rows: string[][]) {
    const quote = (value: string) => {
      const safe = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const csv = '\ufeff' + rows.map(row => row.map(quote).join(',')).join('\r\n');
    const objectUrl = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    try {
      commit(latest => addActivity(latest, {
        category: 'Report', action: 'Generated a status report', recordId: '', projectId: '',
        detail: 'Exported portfolio delivery metrics and recent management decisions.',
      }));
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'program-office-status-' + dateOffset() + '.csv';
      link.click();
      setMessage('Status report generated.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The report could not be generated.');
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  }

  const pageProps = { data, readOnly, open, navigate, params: route.params };
  const views = {
    dashboard: <Dashboard {...pageProps} />, workspace: <Workspace {...pageProps} />,
    projects: <Projects {...pageProps} />, work: <Work {...pageProps} />,
    resources: <Resources {...pageProps} />, risks: <Risks {...pageProps} />,
    changes: <Changes {...pageProps} />, infrastructure: <InfrastructurePage {...pageProps} />,
    stakeholders: <Stakeholders {...pageProps} />, reports: <Reports {...pageProps} onGenerate={generate} />,
    activity: <ActivityPage {...pageProps} />,
  };
  const groups = [...new Set(navigation.map(item => item.group))];
  const currentPage = navigation.find(item => item.id === route.page)?.label;
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date());

  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
    {menu && <button className="mobile-overlay" type="button" aria-label="Close navigation" onClick={() => setMenu(false)} />}
    <aside className={'sidebar' + (menu ? ' sidebar-open' : '')} id="program-navigation">
      <a href="#/dashboard" className="brand" onClick={() => setMenu(false)}>
        <span className="brand-mark"><Layers3 size={23} aria-hidden /></span>
        <span><strong>Program Office</strong><small>Delivery management</small></span>
      </a>
      <nav aria-label="Program navigation">
        {groups.map(group => <div key={group} className="nav-group"><p>{group}</p>
          {navigation.filter(item => item.group === group).map(item => <a key={item.id} href={'#/' + item.id}
            aria-current={route.page === item.id ? 'page' : undefined} onClick={() => setMenu(false)}>
            <item.icon size={17} aria-hidden />{item.label}
          </a>)}</div>)}
      </nav>
      <div className="sidebar-profile"><span className="avatar">{readOnly ? 'EM' : 'R'}</span>
        <div><strong>{readOnly ? 'Executive team' : manager}</strong><small>{readOnly ? 'Read-only view' : 'Program Manager'}</small></div>
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="topbar-start">
          <Button className="mobile-toggle" size="icon" variant="ghost" aria-controls="program-navigation" aria-expanded={menu}
            aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}>{menu ? <X size={21} /> : <Menu size={21} />}</Button>
          <div className="breadcrumb"><BriefcaseBusiness size={16} aria-hidden /><span>{programName}</span><span className="breadcrumb-divider">/</span><strong>{currentPage}</strong></div>
        </div>
        <div className="topbar-controls">
          <span className="header-date"><CalendarDays size={15} aria-hidden />{today}</span>
          <label className="role-select"><span className="sr-only">View as</span>
            <select aria-label="View as" value={readOnly ? 'Executive Management' : 'Program Manager'} onChange={event => {
              setReadOnly(event.target.value === 'Executive Management');
              setEditor(undefined);
              navigate('dashboard');
            }}><option>Program Manager</option><option>Executive Management</option></select><ChevronDown size={14} aria-hidden />
          </label>
        </div>
      </header>
      <main className="main-content" id="main-content" tabIndex={-1} key={routeKey}>{views[route.page]}</main>
    </div>
    {editor && <RecordDialog editor={editor} data={data} onClose={() => setEditor(undefined)} onSave={save} />}
    {message && <div className="toast" role="status">{message}</div>}
  </div>;
}
