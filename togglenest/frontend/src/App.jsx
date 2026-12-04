import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, Bell, CalendarDays, Check, CheckCircle2, ChevronDown, CircleHelp, ClipboardList, Clock3, Command, FolderKanban, LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Search, Settings2, Sparkles, Users, X } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const columns = [
  { id: 'todo', label: 'To do', color: '#9299a8' },
  { id: 'inprogress', label: 'In progress', color: '#edaa52' },
  { id: 'done', label: 'Done', color: '#55aa88' }
];
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?';
const niceDate = (date) => date ? new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';

function App() {
  const [token, setToken] = useState(localStorage.getItem('tn-token') || '');
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [view, setView] = useState('board');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [mobileNav, setMobileNav] = useState(false);

  const api = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || `Request failed (${response.status})`);
    return body;
  }, [token]);

  const refreshProjects = useCallback(async (preferredId) => {
    const list = await api('/projects');
    setProjects(list);
    const next = list.find((p) => p._id === preferredId) || list.find((p) => p._id === activeProject?._id) || list[0] || null;
    setActiveProject(next);
  }, [api, activeProject?._id]);

  const refreshWorkspace = useCallback(async (projectId) => {
    if (!projectId) { setTasks([]); setActivities([]); return; }
    const [taskList, activityList] = await Promise.all([
      api(`/projects/${projectId}/tasks`), api(`/projects/${projectId}/activity`)
    ]);
    setTasks(taskList);
    setActivities(activityList);
  }, [api]);

  useEffect(() => {
    if (!token) { setUser(null); setProjects([]); setActiveProject(null); return; }
    let cancelled = false;
    (async () => {
      try {
        const [{ user: current }, list, people] = await Promise.all([api('/auth/me'), api('/projects'), api('/users')]);
        if (cancelled) return;
        setUser(current); setProjects(list); setMembers(people);
        setActiveProject((old) => list.find((p) => p._id === old?._id) || list[0] || null);
      } catch (e) {
        if (!cancelled) { setError(e.message); if (e.message.toLowerCase().includes('session')) logout(); }
      }
    })();
    return () => { cancelled = true; };
  }, [token, api]);

  useEffect(() => {
    let cancelled = false;
    if (!activeProject) { setTasks([]); setActivities([]); return; }
    refreshWorkspace(activeProject._id).catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [activeProject?._id, refreshWorkspace]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const logout = () => { localStorage.removeItem('tn-token'); setToken(''); setUser(null); setError(''); };
  const filteredTasks = useMemo(() => tasks.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(query.toLowerCase())), [tasks, query]);
  const completed = tasks.filter((task) => task.status === 'done').length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  async function submitAuth(event) {
    event.preventDefault(); setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    try {
      const result = await api(`/auth/${data.get('mode')}`, { method: 'POST', body: JSON.stringify({ name: data.get('name'), email: data.get('email'), password: data.get('password') }) });
      localStorage.setItem('tn-token', result.token); setUser(result.user); setToken(result.token); setNotice(`Welcome${result.user.role === 'admin' ? ', workspace admin' : ''}!`);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function submitProject(event) {
    event.preventDefault(); setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    try {
      const project = await api('/projects', { method: 'POST', body: JSON.stringify({ name: data.get('name'), description: data.get('description'), deadline: data.get('deadline') || null }) });
      await refreshProjects(project._id); setModal(''); setNotice('Your project is ready.');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function submitTask(event) {
    event.preventDefault(); setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    try {
      await api(`/projects/${activeProject._id}/tasks`, { method: 'POST', body: JSON.stringify({ title: data.get('title'), description: data.get('description'), priority: data.get('priority'), dueDate: data.get('dueDate') || null, assignee: data.get('assignee') || null }) });
      await refreshWorkspace(activeProject._id); setModal(''); setNotice('Task added to your board.');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function moveTask(taskId, status) {
    const previous = tasks;
    setTasks((list) => list.map((task) => task._id === taskId ? { ...task, status } : task));
    try { await api(`/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await refreshWorkspace(activeProject._id); }
    catch (e) { setTasks(previous); setError(e.message); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    try { await api(`/tasks/${task._id}`, { method: 'DELETE' }); await refreshWorkspace(activeProject._id); setNotice('Task deleted.'); }
    catch (e) { setError(e.message); }
  }

  async function addMember(event) {
    event.preventDefault(); setBusy(true); setError('');
    const userId = new FormData(event.currentTarget).get('userId');
    try { await api(`/projects/${activeProject._id}/members`, { method: 'POST', body: JSON.stringify({ userId }) }); await refreshProjects(activeProject._id); setMembers(await api('/users')); setModal(''); setNotice('Team member added.'); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  if (!token || !user) return <AuthScreen api={api} onSubmit={submitAuth} error={error} busy={busy} />;

  const projectMembers = members.filter((person) => activeProject?.members?.includes(person.id) || activeProject?.owner === person.id);
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Command size={19} strokeWidth={2.7} /></div><span>toggle<span className="brand-light">nest</span></span><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18}/></button></div>
      <button className="workspace-switch"><div className="workspace-avatar">TN</div><span className="workspace-label"><b>ToggleNest</b><small>Team workspace</small></span><ChevronDown size={16}/></button>
      <div className="side-label">WORKSPACE</div>
      <button className={`nav-item ${view === 'overview' ? 'active' : ''}`} onClick={() => { setView('overview'); setMobileNav(false); }}><LayoutDashboard size={17}/>Overview</button>
      <button className={`nav-item ${view === 'board' ? 'active' : ''}`} onClick={() => { setView('board'); setMobileNav(false); }}><FolderKanban size={17}/>Projects <span className="nav-count">{projects.length}</span></button>
      <button className={`nav-item ${view === 'activity' ? 'active' : ''}`} onClick={() => { setView('activity'); setMobileNav(false); }}><Activity size={17}/>Activity</button>
      <div className="side-label projects-label"><span>YOUR PROJECTS</span><button className="tiny-add" aria-label="Create project" onClick={() => { setError(''); setModal('project'); }}><Plus size={15}/></button></div>
      {projects.map((project, index) => <button key={project._id} className={`project-link ${activeProject?._id === project._id ? 'selected' : ''}`} onClick={() => { setActiveProject(project); setView('board'); setMobileNav(false); }}><i className={`project-dot dot-${index % 4}`}/><span>{project.name}</span></button>)}
      {!projects.length && <div className="empty-sidebar">Your projects will show up here.</div>}
      <div className="sidebar-bottom"><button className="nav-item"><Settings2 size={17}/>Settings</button><button className="nav-item"><CircleHelp size={17}/>Help & support</button><div className="profile-row"><div className="avatar avatar-purple">{initials(user.name)}</div><span className="profile-info"><b>{user.name}</b><small>{user.role === 'admin' ? 'Workspace admin' : 'Team member'}</small></span><button className="icon-btn" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={17}/></button></div></div>
    </aside>
    {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn menu-toggle" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><b>{view === 'overview' ? 'Overview' : view === 'activity' ? 'Activity' : activeProject?.name || 'Projects'}</b></div><div className="topbar-right"><div className="search-box"><Search size={16}/><input aria-label="Search tasks" placeholder="Search anything..." value={query} onChange={(e) => setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-btn notification" aria-label="Notifications"><Bell size={18}/><i/></button><div className="avatar avatar-purple top-avatar" title={user.name}>{initials(user.name)}</div></div></header>
      <div className="page-content">
        {error && <div className="inline-alert"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss"><X size={16}/></button></div>}
        {view === 'overview' ? <Overview projects={projects} tasks={tasks} progress={progress} onOpen={(p) => { setActiveProject(p); setView('board'); }} onCreate={() => setModal('project')}/> : view === 'activity' ? <ActivityView activities={activities} project={activeProject}/> : activeProject ? <>
          <div className="project-heading"><div><div className="eyebrow"><span className="live-dot"/> PROJECT WORKSPACE</div><h1>{activeProject.name}</h1><p>{activeProject.description || 'A shared space to plan, track, and ship your team’s best work.'}</p></div><div className="heading-actions"><button className="button button-white" onClick={() => setView('activity')}><Activity size={16}/> Activity</button><button className="button button-primary" onClick={() => { setError(''); setModal('task'); }}><Plus size={17}/> New task</button></div></div>
          <div className="summary-strip"><div className="summary-item"><div className="summary-icon blue-icon"><ClipboardList size={17}/></div><div><small>Total tasks</small><b>{tasks.length}</b></div></div><div className="summary-item"><div className="summary-icon green-icon"><CheckCircle2 size={17}/></div><div><small>Completed</small><b>{completed} <span className="summary-muted">/ {tasks.length}</span></b></div></div><div className="summary-item progress-summary"><div><small>Project progress</small><b>{progress}%</b></div><div className="progress-track"><i style={{width: `${progress}%`}}/></div></div><div className="summary-people"><div className="avatar-stack">{projectMembers.slice(0, 4).map((person, i) => <div key={person.id} className={`avatar avatar-${i % 3}`} title={person.name}>{initials(person.name)}</div>)}{projectMembers.length > 4 && <div className="avatar avatar-extra">+{projectMembers.length - 4}</div>}</div><button onClick={() => { setError(''); setModal('member'); }}><Plus size={14}/> Invite</button></div></div>
          <div className="board-toolbar"><div className="view-tabs"><button className="view-tab active"><LayoutDashboard size={15}/> Board</button><button className="view-tab" onClick={() => setView('activity')}><Activity size={15}/> Activity</button></div><div className="board-tools"><span className="updated-label"><span className="live-dot"/> All changes saved</span><button className="button button-white filter-button"><Settings2 size={15}/> Filter</button><button className="button button-white" onClick={() => { setError(''); setModal('task'); }}><Plus size={16}/> Add task</button></div></div>
          <section className="kanban-board" aria-label="Task board">{columns.map((column) => {
            const items = filteredTasks.filter((task) => task.status === column.id);
            return <div className="kanban-column" key={column.id} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/task-id'); if (id) moveTask(id, column.id); }}><div className="column-heading"><div className="column-title"><span className="column-dot" style={{background: column.color}}/>{column.label}<span className="task-count">{items.length}</span></div><div><button className="icon-btn column-add" aria-label={`Add task to ${column.label}`} onClick={() => { setError(''); setModal('task'); }}><Plus size={17}/></button><button className="icon-btn column-add" aria-label="Column options"><MoreHorizontal size={17}/></button></div></div><div className="task-list">{items.map((task) => <TaskCard key={task._id} task={task} onDelete={deleteTask} onMove={moveTask}/>)}</div><button className="add-task-row" onClick={() => { setError(''); setModal('task'); }}><Plus size={16}/> Add a task</button></div>;
          })}</section>
          <div className="board-footer"><span><Sparkles size={14}/> Nice work — every small step adds up.</span><span>{activeProject.deadline ? <><CalendarDays size={14}/> Deadline {niceDate(activeProject.deadline)}</> : 'Keep your team in sync'}</span></div>
        </> : <div className="welcome-empty"><div className="welcome-art"><FolderKanban size={30}/></div><div className="eyebrow">A LITTLE SPACE TO DO GREAT THINGS</div><h1>Your next project starts here.</h1><p>Create a project and bring your team’s work together in one calm, clear space.</p><button className="button button-primary" onClick={() => setModal('project')}><Plus size={17}/> Create your first project</button></div>}
      </div>
      <footer className="app-footer"><span>© 2025 ToggleNest, Inc.</span><span>Made for teams that care about the details <span className="heart">♥</span></span><a href="mailto:hello@togglenest.app">Need a hand?</a></footer>
    </main>
    {modal && <Modal title={modal === 'project' ? 'Create a project' : modal === 'task' ? 'Create a task' : 'Invite a teammate'} onClose={() => setModal('')} error={error}>
      {modal === 'project' && <form onSubmit={submitProject} className="form-stack"><label>Project name<input name="name" placeholder="e.g. Website refresh" required maxLength="120" autoFocus/></label><label>Description <span className="optional">Optional</span><textarea name="description" rows="3" placeholder="What is this project about?" maxLength="1000"/></label><label>Target deadline <span className="optional">Optional</span><input name="deadline" type="date"/></label><div className="modal-actions"><button type="button" className="button button-white" onClick={() => setModal('')}>Cancel</button><button disabled={busy} className="button button-primary">{busy ? 'Creating…' : 'Create project'} <ArrowRight size={16}/></button></div></form>}
      {modal === 'task' && <form onSubmit={submitTask} className="form-stack"><label>Task title<input name="title" placeholder="What needs to get done?" required maxLength="160" autoFocus/></label><label>Description <span className="optional">Optional</span><textarea name="description" rows="3" placeholder="Add a few helpful details…" maxLength="2000"/></label><div className="form-row"><label>Priority<select name="priority" defaultValue="medium"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Due date<input name="dueDate" type="date"/></label></div><label>Assignee <span className="optional">Optional</span><select name="assignee" defaultValue=""><option value="">Unassigned</option>{projectMembers.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label><div className="modal-actions"><button type="button" className="button button-white" onClick={() => setModal('')}>Cancel</button><button disabled={busy} className="button button-primary">{busy ? 'Adding…' : 'Add to board'} <ArrowRight size={16}/></button></div></form>}
      {modal === 'member' && <form onSubmit={addMember} className="form-stack"><p className="modal-help">Invite someone who already has a ToggleNest account to collaborate on this project.</p><label>Team member<select name="userId" required defaultValue=""><option value="" disabled>Select a person…</option>{members.filter((person) => !projectMembers.some((m) => m.id === person.id)).map((person) => <option key={person.id} value={person.id}>{person.name} — {person.email}</option>)}</select></label><div className="modal-actions"><button type="button" className="button button-white" onClick={() => setModal('')}>Cancel</button><button disabled={busy} className="button button-primary">{busy ? 'Adding…' : 'Add teammate'} <ArrowRight size={16}/></button></div></form>}
    </Modal>}
    {notice && <div className="toast"><Check size={16}/>{notice}</div>}
  </div>;
}

function AuthScreen({ api, onSubmit, error, busy }) {
  const [mode, setMode] = useState('login');
  const [serverState, setServerState] = useState('checking');
  useEffect(() => { api('/health').then(() => setServerState('online')).catch(() => setServerState('offline')); }, [api]);
  return <div className="auth-page"><div className="auth-decoration decor-one"/><div className="auth-decoration decor-two"/><div className="auth-card"><div className="auth-brand"><div className="brand-mark"><Command size={19} strokeWidth={2.7}/></div><span>toggle<span className="brand-light">nest</span></span></div><div className="auth-kicker"><Sparkles size={14}/> YOUR TEAM, IN A GOOD PLACE</div><h1>{mode === 'login' ? 'Welcome back.' : 'Make room for good work.'}</h1><p className="auth-subtitle">{mode === 'login' ? 'Sign in to pick up where your team left off.' : 'Create your account and start your team workspace.'}</p><div className="auth-tabs"><button className={mode === 'login' ? 'chosen' : ''} onClick={() => setMode('login')}>Sign in</button><button className={mode === 'register' ? 'chosen' : ''} onClick={() => setMode('register')}>Create account</button></div>{error && <div className="inline-alert auth-error">{error}</div>}<form onSubmit={onSubmit} className="form-stack auth-form"><input type="hidden" name="mode" value={mode}/>{mode === 'register' && <label>Your name<input name="name" placeholder="Sam Taylor" required maxLength="80" autoComplete="name"/></label>}<label>Email address<input name="email" type="email" placeholder="you@company.com" required autoComplete="email"/></label><label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength="8" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Sign in to ToggleNest' : 'Create my account'}<ArrowRight size={16}/></button></form><div className="auth-foot"><span className={`server-indicator ${serverState}`}/>{serverState === 'online' ? 'Workspace API connected' : serverState === 'offline' ? 'API unavailable — start the backend' : 'Connecting to workspace'}<span className="auth-safe">Secure sign in <CheckCircle2 size={13}/></span></div><div className="auth-admin-note">The first registered account becomes the workspace admin. New accounts are members.</div></div><div className="auth-caption">Thoughtful work happens together <span>✦</span></div></div>;
}

function TaskCard({ task, onDelete, onMove }) {
  const [menu, setMenu] = useState(false);
  return <article className="task-card" draggable onDragStart={(e) => { e.dataTransfer.setData('text/task-id', task._id); e.dataTransfer.effectAllowed = 'move'; }}><div className="task-card-top"><span className={`priority-badge priority-${task.priority}`}><i/>{task.priority} priority</span><button className="icon-btn task-menu-btn" aria-label="Task options" onClick={() => setMenu(!menu)}><MoreHorizontal size={17}/></button>{menu && <div className="task-menu"><span>Move to</span>{columns.filter((col) => col.id !== task.status).map((col) => <button key={col.id} onClick={() => { onMove(task._id, col.id); setMenu(false); }}>{col.label}</button>)}<button className="delete-action" onClick={() => { setMenu(false); onDelete(task); }}>Delete task</button></div>}</div><h3>{task.title}</h3>{task.description && <p className="task-description">{task.description}</p>}<div className="task-card-bottom"><div className="task-meta">{task.dueDate && <span className="due-date"><CalendarDays size={13}/>{niceDate(task.dueDate)}</span>}</div><div className="assignee-avatar" title={task.assignee?.name || 'Unassigned'}>{task.assignee ? initials(task.assignee.name) : <Users size={14}/>}</div></div></article>;
}

function Overview({ projects, tasks, progress, onOpen, onCreate }) {
  const todo = tasks.filter((task) => task.status === 'todo').length;
  const doing = tasks.filter((task) => task.status === 'inprogress').length;
  return <div className="overview-page"><div className="project-heading"><div><div className="eyebrow"><span className="live-dot"/> YOUR TEAM AT A GLANCE</div><h1>Good work starts with a clear view.</h1><p>Here’s what’s happening across your workspace.</p></div><button className="button button-primary" onClick={onCreate}><Plus size={17}/> New project</button></div><div className="overview-stats"><StatCard icon={<FolderKanban size={18}/>} label="Projects" value={projects.length} tone="blue-icon"/><StatCard icon={<ClipboardList size={18}/>} label="Open tasks" value={todo + doing} tone="gold-icon"/><StatCard icon={<CheckCircle2 size={18}/>} label="Completed" value={tasks.filter((t) => t.status === 'done').length} tone="green-icon"/><StatCard icon={<Activity size={18}/>} label="Workspace progress" value={`${progress}%`} tone="purple-icon"/></div><div className="section-title"><div><h2>Your projects</h2><p>Pick up right where your team left off.</p></div><button className="text-button" onClick={onCreate}><Plus size={15}/> Create project</button></div>{projects.length ? <div className="project-grid">{projects.map((project, i) => <button className="project-tile" key={project._id} onClick={() => onOpen(project)}><div className={`tile-icon tile-${i % 4}`}><FolderKanban size={19}/></div><div className="tile-menu"><MoreHorizontal size={17}/></div><h3>{project.name}</h3><p>{project.description || 'A shared space for great work.'}</p><div className="tile-foot"><span><ClipboardList size={14}/>{project.members?.length || 1} team member{(project.members?.length || 1) === 1 ? '' : 's'}</span><span>Open board <ArrowRight size={14}/></span></div></button>)}</div> : <div className="overview-empty"><div className="welcome-art"><FolderKanban size={26}/></div><h3>Nothing on the board just yet.</h3><p>Create your first project to give your team a home for its work.</p><button className="button button-primary" onClick={onCreate}><Plus size={16}/> Create a project</button></div>}<div className="overview-tip"><div className="tip-icon"><Sparkles size={17}/></div><div><b>A little momentum goes a long way.</b><p>Break the big things into small tasks, and keep moving forward together.</p></div><span>One task at a time <span>✦</span></span></div></div>;
}
function StatCard({ icon, label, value, tone }) { return <div className="stat-card"><div className={`summary-icon ${tone}`}>{icon}</div><span>{label}</span><b>{value}</b></div>; }
function ActivityView({ activities, project }) { return <div className="activity-page"><div className="project-heading"><div><div className="eyebrow"><span className="live-dot"/> THE LATEST</div><h1>Team activity</h1><p>{project ? `A little history from ${project.name}.` : 'Choose a project to see what your team has been up to.'}</p></div></div>{activities.length ? <div className="activity-panel">{activities.map((item) => <div className="activity-row" key={item._id}><div className="activity-avatar">{initials(item.actor?.name)}</div><div className="activity-copy"><b>{item.actor?.name || 'A teammate'}</b> {item.message}<small>{new Date(item.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</small></div><div className="activity-symbol"><Clock3 size={15}/></div></div>)}</div> : <div className="overview-empty"><div className="welcome-art"><Activity size={26}/></div><h3>Your team’s story starts here.</h3><p>Project changes and task updates will appear here as they happen.</p></div>}</div>; }
function Modal({ title, onClose, error, children }) { return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><div><div className="eyebrow">A LITTLE MORE ORGANIZED</div><h2>{title}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={19}/></button></div>{error && <div className="inline-alert modal-error">{error}</div>}{children}</div></div>; }

export default App;
