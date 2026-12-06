import { useEffect, useMemo, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, CircleHelp, ClipboardList, Clock3, LayoutDashboard,
  LogOut, Menu, Plus, Search, Settings2, ShieldCheck, Sparkles, Tag, Trash2,
  UserRound, X, Pencil, ListTodo
} from 'lucide-react'
import { DEFAULT_DUE_DATE, starterTasks } from './data'

const STORE_KEY = 'taskflow.tasks.v1'
const AUTH_KEY = 'taskflow.auth.v1'
const readTasks = () => {
  try {
    const saved = localStorage.getItem(STORE_KEY)
    return saved ? JSON.parse(saved) : starterTasks
  } catch { return starterTasks }
}
const formatDate = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
const formatDateTime = (value) => value ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

export default function App() {
  const [tasks, setTasks] = useState(readTasks)
  const [authenticated, setAuthenticated] = useState(() => localStorage.getItem(AUTH_KEY) === 'true')
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => localStorage.setItem(STORE_KEY, JSON.stringify(tasks)), [tasks])
  useEffect(() => setMobileOpen(false), [location.pathname])

  const login = () => {
    localStorage.setItem(AUTH_KEY, 'true')
    setAuthenticated(true)
  }
  const logout = () => {
    localStorage.removeItem(AUTH_KEY)
    setAuthenticated(false)
  }
  const addTask = (task) => {
    const next = { ...task, id: `tsk-${Date.now()}`, raisedAt: new Date().toISOString() }
    setTasks(current => [next, ...current])
    return next.id
  }
  const updateTask = (id, changes) => setTasks(current => current.map(task => task.id === id ? { ...task, ...changes } : task))
  const deleteTask = (id) => setTasks(current => current.filter(task => task.id !== id))

  return (
    <div className="app-shell">
      {authenticated && <Sidebar onLogout={logout} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />}
      <main className={`main-area ${authenticated ? '' : 'main-guest'}`}>
        {authenticated && <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{pageName(location.pathname)}</strong></div>
          <div className="topbar-right"><span className="today-label"><CalendarDays size={15}/> {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span><div className="avatar">S</div></div>
        </header>}
        <div className="page-wrap">
          <Routes>
            <Route path="/login" element={authenticated ? <Navigate to="/" replace/> : <Login onLogin={login}/>}/>
            <Route path="/" element={<Dashboard tasks={tasks}/>}/>
            <Route path="/tasks" element={<Protected auth={authenticated}><Tasks tasks={tasks} onUpdate={updateTask} onDelete={deleteTask}/></Protected>}/>
            <Route path="/tasks/new" element={<Protected auth={authenticated}><TaskForm onSave={addTask}/></Protected>}/>
            <Route path="/tasks/:id" element={<Protected auth={authenticated}><TaskDetails tasks={tasks} onUpdate={updateTask} onDelete={deleteTask}/></Protected>}/>
            <Route path="/completed" element={<Protected auth={authenticated}><Completed tasks={tasks} onUpdate={updateTask} onDelete={deleteTask}/></Protected>}/>
            <Route path="*" element={<NotFound/>}/>
          </Routes>
        </div>
      </main>
    </div>
  )
}

function pageName(path) {
  if (path === '/') return 'Dashboard'
  if (path === '/tasks/new') return 'Add Task'
  if (path.startsWith('/tasks/')) return 'Task Details'
  if (path === '/completed') return 'Completed Tasks'
  if (path === '/tasks') return 'Tasks'
  return 'Workspace'
}
function Protected({ auth, children }) { return auth ? children : <Navigate to="/login" replace/> }

function Sidebar({ onLogout, mobileOpen, closeMobile }) {
  return <>
    {mobileOpen && <button className="mobile-scrim" onClick={closeMobile} aria-label="Close menu"/>}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Check size={20}/></div><span>task<span className="brand-light">flow</span></span><button className="icon-button sidebar-close" onClick={closeMobile}><X size={18}/></button></div>
      <div className="workspace-pill"><div className="workspace-icon">S</div><div><strong>Student workspace</strong><small>Personal account</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-links">
        <NavLink to="/" end className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><LayoutDashboard size={18}/> Dashboard</NavLink>
        <NavLink to="/tasks" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><ClipboardList size={18}/> All Tasks</NavLink>
        <NavLink to="/completed" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><CheckCircle2 size={18}/> Completed</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Keep your work organised, one task at a time.</p></div>
        <button className="nav-link logout-link" onClick={onLogout}><LogOut size={18}/> Sign out</button>
        <div className="profile-row"><div className="avatar avatar-large">S</div><div><strong>Student</strong><small>Demo account</small></div><Settings2 size={17}/></div>
      </div>
    </aside>
  </>
}

function PageHeading({ eyebrow, title, subtitle, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}
function Dashboard({ tasks }) {
  const total = tasks.length
  const closed = tasks.filter(t => t.status === 'Closed').length
  const pending = tasks.filter(t => t.status === 'Pending').length
  const raised = tasks.filter(t => t.status === 'Raised').length
  const recent = [...tasks].sort((a,b) => new Date(b.raisedAt) - new Date(a.raisedAt)).slice(0, 5)
  return <>
    <PageHeading eyebrow="OVERVIEW" title="Good to see you!" subtitle="Here’s what’s happening with your tasks today." action={<NavLink className="primary-button" to="/tasks/new"><Plus size={17}/> Create task</NavLink>}/>
    <div className="welcome-banner"><div className="welcome-copy"><div className="welcome-tag"><Sparkles size={14}/> YOUR PERSONAL WORKSPACE</div><h2>Make today count.</h2><p>Small steps add up. Stay focused and keep moving forward.</p><NavLink to="/tasks" className="banner-link">View your tasks <ArrowRight size={16}/></NavLink></div><div className="banner-art"><div className="art-circle"><ListTodo size={62}/></div><div className="art-chip chip-one"><CheckCircle2 size={15}/> Stay on track</div><div className="art-chip chip-two"><Activity size={15}/> Keep it moving</div></div></div>
    <div className="section-heading"><div><h2>Your activity</h2><p>A quick snapshot of your workload</p></div><span className="muted-caption">ALL TIME</span></div>
    <div className="stats-grid">
      <StatCard label="Total tasks" value={total} detail="Across all categories" icon={<ClipboardList/>} tone="blue"/>
      <StatCard label="In progress" value={pending} detail="Currently being worked on" icon={<Activity/>} tone="orange"/>
      <StatCard label="New tasks" value={raised} detail="Ready to get started" icon={<Clock3/>} tone="purple"/>
      <StatCard label="Completed" value={closed} detail="Successfully closed" icon={<CheckCircle2/>} tone="green"/>
    </div>
    <div className="content-card recent-card"><div className="card-heading"><div><h2>Recent tasks</h2><p>Your latest task activity</p></div><NavLink to="/tasks" className="text-link">View all <ArrowRight size={15}/></NavLink></div>{recent.length ? <TaskTable tasks={recent}/> : <EmptyState title="No tasks yet" text="Create your first task to get started."/>}</div>
    <div className="footer-note"><ShieldCheck size={15}/> Your tasks are saved automatically in this browser.</div>
  </>
}
function StatCard({label,value,detail,icon,tone}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>
}

function Tasks({ tasks, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')
  const [category, setCategory] = useState('All')
  const filtered = useMemo(() => tasks.filter(t =>
    (status === 'All' || t.status === status) &&
    (priority === 'All' || t.priority === priority) &&
    (category === 'All' || t.category === category) &&
    `${t.title} ${t.description}`.toLowerCase().includes(query.toLowerCase())
  ), [tasks, status, priority, category, query])
  const clear = () => { setQuery(''); setStatus('All'); setPriority('All'); setCategory('All') }
  return <>
    <PageHeading eyebrow="TASK MANAGEMENT" title="All tasks" subtitle="Create, organise and keep track of everything on your list." action={<NavLink className="primary-button" to="/tasks/new"><Plus size={17}/> Add task</NavLink>}/>
    <div className="content-card tasks-card">
      <div className="filter-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks..."/></div><div className="filter-selects"><FilterSelect value={status} onChange={setStatus} options={['All','Raised','Pending','Closed']}/><FilterSelect value={priority} onChange={setPriority} options={['All','High','Medium','Low']}/><FilterSelect value={category} onChange={setCategory} options={['All','Academic','Personal']}/></div></div>
      <div className="results-line"><span>{filtered.length} {filtered.length === 1 ? 'task' : 'tasks'} found</span><button className="clear-button" onClick={clear}>Clear filters</button></div>
      {filtered.length ? <TaskTable tasks={filtered} onUpdate={onUpdate} onDelete={onDelete}/> : <EmptyState title="No matching tasks" text="Try changing your search or filters."/>}
    </div>
  </>
}
function FilterSelect({value,onChange,options}) {
  return <select className="filter-select" value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o} value={o}>{o === 'All' ? `All ${options.length === 4 && ['Raised','Pending','Closed'].every(x=>options.includes(x)) ? 'statuses' : options.length === 4 ? 'priorities' : 'categories'}` : o}</option>)}</select>
}
function TaskTable({tasks,onUpdate,onDelete}) {
  return <div className="table-wrap"><table className="task-table"><thead><tr><th>TASK</th><th>PRIORITY</th><th>CATEGORY</th><th>DUE DATE</th><th>STATUS</th><th></th></tr></thead><tbody>{tasks.map(task=><tr key={task.id}><td><NavLink className="task-title-link" to={`/tasks/${task.id}`}><span className="task-dot"/><span><strong>{task.title}</strong><small>{task.description}</small></span></NavLink></td><td><PriorityBadge value={task.priority}/></td><td><span className="category-cell"><span className="category-dot"/>{task.category}</span></td><td className="date-cell">{formatDate(task.dueDate)}</td><td><StatusBadge value={task.status}/></td><td><TaskActions task={task} onUpdate={onUpdate} onDelete={onDelete}/></td></tr>)}</tbody></table></div>
}
function PriorityBadge({value}) { return <span className={`priority-badge ${value.toLowerCase()}`}><span/> {value}</span> }
function StatusBadge({value}) { return <span className={`status-badge ${value.toLowerCase()}`}><span/> {value}</span> }
function TaskActions({task,onUpdate,onDelete}) {
  const [open,setOpen] = useState(false)
  return <div className="actions-wrap"><button className="icon-button action-trigger" onClick={()=>setOpen(!open)} aria-label="Task actions"><Settings2 size={17}/></button>{open && <><button className="menu-dismiss" onClick={()=>setOpen(false)} aria-label="Close actions"/><div className="action-menu"><NavLink to={`/tasks/${task.id}`} onClick={()=>setOpen(false)}><Pencil size={14}/> View / edit</NavLink><button onClick={()=>{onUpdate?.(task.id,{status:task.status==='Closed'?'Pending':'Closed'});setOpen(false)}}><CheckCircle2 size={14}/> {task.status==='Closed'?'Reopen task':'Mark complete'}</button><button className="danger-text" onClick={()=>{if(window.confirm('Delete this task?')) onDelete?.(task.id);setOpen(false)}}><Trash2 size={14}/> Delete task</button></div></>}</div>
}
function EmptyState({title,text}) { return <div className="empty-state"><div className="empty-icon"><ClipboardList size={24}/></div><strong>{title}</strong><p>{text}</p></div> }

function TaskForm({onSave}) {
  const navigate = useNavigate()
  const [form,setForm] = useState({title:'',description:'',priority:'Medium',category:'Academic',dueDate:DEFAULT_DUE_DATE,status:'Raised'})
  const [error,setError] = useState('')
  const change = (key,value) => setForm(current=>({...current,[key]:value}))
  const submit = e => {
    e.preventDefault()
    if (!form.title.trim()) { setError('Please enter a task header.'); return }
    if (!form.description.trim()) { setError('Please enter a task description.'); return }
    const id = onSave({...form,title:form.title.trim(),description:form.description.trim()})
    navigate(`/tasks/${id}`)
  }
  return <>
    <PageHeading eyebrow="TASK MANAGEMENT" title="Create a task" subtitle="Add the details and give your next task a place to live." action={<button className="secondary-button" onClick={()=>navigate('/tasks')}><ArrowLeft size={16}/> Back to tasks</button>}/>
    <form className="content-card form-card" onSubmit={submit}>
      <div className="form-section-title"><div className="form-section-icon"><ClipboardList size={18}/></div><div><h2>Task information</h2><p>Start with a clear title and description.</p></div></div>
      <div className="form-grid"><label className="field full"><span>Task header <b>*</b></span><input autoFocus value={form.title} onChange={e=>change('title',e.target.value)} placeholder="e.g. Complete project documentation" maxLength={90}/><small>Give your task a short, descriptive name.</small></label><label className="field full"><span>Task description <b>*</b></span><textarea value={form.description} onChange={e=>change('description',e.target.value)} placeholder="Add more details about what needs to be done..." rows={5}/></label><label className="field"><span>Priority</span><select value={form.priority} onChange={e=>change('priority',e.target.value)}><option>High</option><option>Medium</option><option>Low</option></select></label><label className="field"><span>Category</span><select value={form.category} onChange={e=>change('category',e.target.value)}><option>Academic</option><option>Personal</option></select></label><label className="field"><span>Due date</span><input type="date" value={form.dueDate} onChange={e=>change('dueDate',e.target.value)}/><small>Default due date: 28 Aug 2026.</small></label><label className="field"><span>Initial status</span><select value={form.status} onChange={e=>change('status',e.target.value)}><option>Raised</option><option>Pending</option><option>Closed</option></select></label></div>
      {error && <div className="form-error">{error}</div>}
      <div className="form-footer"><span><span className="required-star">*</span> Required fields</span><div><button type="button" className="secondary-button" onClick={()=>navigate('/tasks')}>Cancel</button><button className="primary-button" type="submit"><Plus size={16}/> Create task</button></div></div>
    </form>
  </>
}

function TaskDetails({tasks,onUpdate,onDelete}) {
  const {id} = useParams()
  const navigate = useNavigate()
  const task = tasks.find(t=>t.id===id)
  const [editing,setEditing] = useState(false)
  const [form,setForm] = useState(null)
  useEffect(()=>{ if(task) setForm({...task}) },[id,task?.title])
  if (!task) return <NotFound message="We couldn't find this task. It may have been deleted."/>
  const save = e => { e.preventDefault(); if(!form.title.trim()||!form.description.trim()) return; onUpdate(id,{title:form.title.trim(),description:form.description.trim(),priority:form.priority,category:form.category,dueDate:form.dueDate,status:form.status});setEditing(false) }
  const remove = () => { if(window.confirm('Are you sure you want to delete this task?')) {onDelete(id);navigate('/tasks')} }
  return <>
    <PageHeading eyebrow="TASK DETAILS" title={editing?'Edit task':'Task details'} subtitle="View the full details and update your task as it progresses." action={<button className="secondary-button" onClick={()=>navigate('/tasks')}><ArrowLeft size={16}/> All tasks</button>}/>
    <div className="detail-layout">
      <div className="content-card detail-main">
        {editing ? <form onSubmit={save}><div className="form-grid"><label className="field full"><span>Task header</span><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label className="field full"><span>Description</span><textarea rows={5} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label className="field"><span>Priority</span><select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{['High','Medium','Low'].map(x=><option key={x}>{x}</option>)}</select></label><label className="field"><span>Category</span><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Academic','Personal'].map(x=><option key={x}>{x}</option>)}</select></label><label className="field"><span>Due date</span><input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label><label className="field"><span>Status</span><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{['Raised','Pending','Closed'].map(x=><option key={x}>{x}</option>)}</select></label></div><div className="detail-edit-actions"><button type="button" className="secondary-button" onClick={()=>setEditing(false)}>Cancel</button><button type="submit" className="primary-button"><Check size={16}/> Save changes</button></div></form> : <>
          <div className="detail-title-row"><div><div className="detail-kicker">TASK ID · {task.id}</div><h2>{task.title}</h2></div><button className="secondary-button" onClick={()=>setEditing(true)}><Pencil size={15}/> Edit</button></div>
          <div className="detail-badges"><StatusBadge value={task.status}/><PriorityBadge value={task.priority}/><span className="category-pill"><Tag size={13}/>{task.category}</span></div>
          <div className="detail-divider"/><h3>Description</h3><p className="detail-description">{task.description}</p>
          <div className="detail-divider"/><h3>Task timeline</h3><div className="timeline"><div className="timeline-item"><span className="timeline-dot raised-dot"/><div><strong>Task raised</strong><small>{formatDateTime(task.raisedAt)}</small></div></div><div className="timeline-item"><span className="timeline-dot due-dot"/><div><strong>Due date</strong><small>{formatDate(task.dueDate)}</small></div></div>{task.status==='Closed'&&<div className="timeline-item"><span className="timeline-dot closed-dot"/><div><strong>Task closed</strong><small>Status marked as completed</small></div></div>}</div>
        </>}
      </div>
      <aside className="detail-side"><div className="content-card side-card"><h3>Task status</h3><p>Update the status as you make progress.</p><div className="status-options">{['Raised','Pending','Closed'].map(s=><button key={s} className={`status-option ${task.status===s?'selected':''}`} onClick={()=>onUpdate(id,{status:s})}><span className={`status-radio ${s.toLowerCase()}`}>{task.status===s&&<Check size={11}/>}</span>{s}{task.status===s&&<span className="current-label">CURRENT</span>}</button>)}</div></div><div className="content-card side-card"><h3>Task actions</h3><button className="side-action" onClick={()=>setEditing(true)}><Pencil size={16}/> Edit task</button><button className="side-action danger-text" onClick={remove}><Trash2 size={16}/> Delete task</button></div></aside>
    </div>
  </>
}

function Completed({tasks,onUpdate,onDelete}) {
  const completed = tasks.filter(t=>t.status==='Closed')
  return <>
    <PageHeading eyebrow="TASK MANAGEMENT" title="Completed tasks" subtitle="A little progress each day adds up to big results."/>
    <div className="completion-banner"><div className="completion-icon"><CheckCircle2 size={24}/></div><div><strong>{completed.length} tasks completed</strong><p>Look at how much you’ve accomplished. Keep it going!</p></div><div className="completion-sparkle"><Sparkles size={26}/></div></div>
    <div className="content-card tasks-card"><div className="card-heading"><div><h2>Your accomplishments</h2><p>Tasks with a closed status</p></div></div>{completed.length?<TaskTable tasks={completed} onUpdate={onUpdate} onDelete={onDelete}/>:<EmptyState title="Nothing completed yet" text="When you close a task, it will appear here."/>}</div>
  </>
}
function Login({onLogin}) {
  const [username,setUsername] = useState('student')
  const [password,setPassword] = useState('task123')
  const [error,setError] = useState('')
  const submit = e => {e.preventDefault();if(username==='student'&&password==='task123')onLogin();else setError('Incorrect username or password. Try the demo credentials below.')}
  return <div className="login-screen"><div className="login-card"><div className="login-brand"><div className="brand-mark"><Check size={20}/></div><span>task<span className="brand-light">flow</span></span></div><div className="login-icon"><ShieldCheck size={25}/></div><h1>Welcome back</h1><p className="login-subtitle">Sign in to access your task workspace.</p><form onSubmit={submit} className="login-form"><label className="field"><span>Username</span><input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username"/></label><label className="field"><span>Password</span><input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label>{error&&<div className="form-error">{error}</div>}<button className="primary-button login-submit" type="submit">Sign in <ArrowRight size={16}/></button></form><div className="demo-credentials"><strong>Demo credentials</strong><span>Username: student</span><span>Password: task123</span></div><small className="login-footnote">Basic demo authentication for assignment use.</small></div></div>
}
function NotFound({message='The page you are looking for doesn’t exist.'}) {
  return <div className="not-found"><div className="not-found-icon"><Search size={25}/></div><div className="eyebrow">PAGE NOT FOUND</div><h1>Oops, lost your way?</h1><p>{message}</p><NavLink className="primary-button" to="/"><ArrowLeft size={16}/> Back to dashboard</NavLink></div>
}