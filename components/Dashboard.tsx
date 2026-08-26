"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3, Bell, CalendarDays, CheckCircle2, ChevronDown, CircleDot,
  ClipboardList, FolderKanban, LayoutDashboard, LogOut, Menu, Plus,
  Search, Settings, Users, X, Pencil, Trash2, Clock3
} from "lucide-react";
import { useApp, Project, Task, TaskStatus, Priority } from "./AppProvider";

const statuses: TaskStatus[] = ["To Do", "In Progress", "Under Review", "Completed"];
const priorities: Priority[] = ["Low", "Medium", "High"];

export default function Dashboard() {
  const router = useRouter();
  const {
    user, users, projects, tasks, activities, logout,
    addProject, updateProject, deleteProject,
    addTask, updateTask, deleteTask, addMember
  } = useApp();

  const [ready, setReady] = useState(false);
  const [section, setSection] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projectModal, setProjectModal] = useState(false);
  const [taskModal, setTaskModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedProject, setSelectedProject] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Loading workspace...</div>;
  }

  const activeProjects = projects.filter(p => p.deadline >= new Date().toISOString().slice(0, 10)).length;
  const completedTasks = tasks.filter(t => t.status === "Completed").length;
  const pendingTasks = tasks.length - completedTasks;
  const filteredTasks = tasks.filter(t => {
    const matchesProject = selectedProject === "all" || t.projectId === selectedProject;
    const haystack = `${t.title} ${t.description}`.toLowerCase();
    return matchesProject && haystack.includes(search.toLowerCase());
  });

  const navigate = (name: string) => {
    setSection(name);
    setSidebarOpen(false);
  };

  const openCreateProject = () => {
    setEditingProject(null);
    setProjectModal(true);
  };

  const openEditProject = (p: Project) => {
    setEditingProject(p);
    setProjectModal(true);
  };

  const openCreateTask = () => {
    setEditingTask(null);
    setTaskModal(true);
  };

  const openEditTask = (t: Task) => {
    setEditingTask(t);
    setTaskModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar active={section} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" />}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-xl p-2 hover:bg-slate-100 lg:hidden" onClick={() => setSidebarOpen(true)}><Menu /></button>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{section}</h1>
              <p className="hidden text-sm text-slate-500 sm:block">Manage your workspace from one place.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"><Bell size={19} /></button>
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">{user.name[0]?.toUpperCase()}</div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {section === "Dashboard" && (
            <DashboardHome
              user={user}
              projects={projects}
              tasks={tasks}
              activities={activities}
              activeProjects={activeProjects}
              completedTasks={completedTasks}
              pendingTasks={pendingTasks}
              onCreateProject={openCreateProject}
              onCreateTask={openCreateTask}
              onNavigate={navigate}
            />
          )}

          {section === "Projects" && (
            <ProjectsView
              projects={projects}
              tasks={tasks}
              onCreate={openCreateProject}
              onEdit={openEditProject}
              onDelete={deleteProject}
              onCreateTask={(projectId: string) => {
                setEditingTask(null);
                setSelectedProject(projectId);
                setTaskModal(true);
              }}
            />
          )}

          {section === "Tasks" && (
            <TasksView
              tasks={filteredTasks}
              projects={projects}
              users={users}
              search={search}
              setSearch={setSearch}
              selectedProject={selectedProject}
              setSelectedProject={setSelectedProject}
              onCreate={openCreateTask}
              onEdit={openEditTask}
              onDelete={deleteTask}
              onStatusChange={(task: Task, status: TaskStatus) => updateTask(task.id, { ...task, status })}
            />
          )}

          {section === "Team" && (
            <TeamView users={users} projects={projects} tasks={tasks} onAdd={() => setMemberModal(true)} />
          )}

          {section === "Analytics" && (
            <AnalyticsView projects={projects} tasks={tasks} users={users} />
          )}

          {section === "Calendar" && <CalendarView projects={projects} tasks={tasks} />}
        </main>
      </div>

      {projectModal && (
        <ProjectModal
          project={editingProject}
          users={users}
          currentUser={user.id}
          onClose={() => setProjectModal(false)}
          onSave={(data: Omit<Project, "id" | "createdAt">) => {
            if (editingProject) updateProject(editingProject.id, data);
            else addProject(data);
            setProjectModal(false);
          }}
        />
      )}

      {taskModal && (
        <TaskModal
          task={editingTask}
          projects={projects}
          users={users}
          defaultProject={selectedProject !== "all" ? selectedProject : projects[0]?.id || ""}
          onClose={() => setTaskModal(false)}
          onSave={(data: Omit<Task, "id" | "createdAt">) => {
            if (editingTask) updateTask(editingTask.id, data);
            else addTask(data);
            setTaskModal(false);
          }}
        />
      )}

      {memberModal && (
        <MemberModal
          onClose={() => setMemberModal(false)}
          onSave={(name: string, email: string) => {
            addMember(name, email);
            setMemberModal(false);
          }}
        />
      )}
    </div>
  );
}

function Sidebar({ active, onNavigate, open, onClose }: { active: string; onNavigate: (x: string) => void; open: boolean; onClose: () => void }) {
  const { logout } = useApp();
  const items = [
    ["Dashboard", LayoutDashboard],
    ["Projects", FolderKanban],
    ["Tasks", ClipboardList],
    ["Team", Users],
    ["Calendar", CalendarDays],
    ["Analytics", BarChart3],
  ] as const;

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-800 bg-slate-950 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex h-full flex-col p-5">
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2"><CheckCircle2 size={22} /></div>
            <div><p className="font-bold">SmartTask</p><p className="text-xs text-slate-400">Collaboration Dashboard</p></div>
          </div>
          <button className="lg:hidden" onClick={onClose}><X /></button>
        </div>

        <nav className="space-y-1">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Workspace</p>
          {items.map(([name, Icon]) => (
            <button key={name} onClick={() => onNavigate(name)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${active === name ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-900 hover:text-white"}`}>
              <Icon size={19} />{name}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-1 border-t border-slate-800 pt-4">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-slate-900"><Settings size={19} />Settings</button>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-300 hover:bg-slate-900"><LogOut size={19} />Logout</button>
        </div>
      </div>
    </aside>
  );
}

function DashboardHome({ user, projects, tasks, activities, activeProjects, completedTasks, pendingTasks, onCreateProject, onCreateTask, onNavigate }: any) {
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  return (
    <div className="space-y-6">
      <section className="card overflow-hidden bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-indigo-100">Good to see you, {user.name.split(" ")[0]} 👋</p>
            <h2 className="mt-1 text-3xl font-bold">Let&apos;s get things done.</h2>
            <p className="mt-2 max-w-xl text-indigo-100">Create projects, assign tasks, track progress, and keep your team organized.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={onCreateProject} className="rounded-xl bg-white px-4 py-2.5 font-semibold text-indigo-700 hover:bg-indigo-50"><Plus className="mr-2 inline" size={18} />Project</button>
            <button onClick={onCreateTask} className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 font-semibold text-white hover:bg-white/20"><Plus className="mr-2 inline" size={18} />Task</button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Projects" value={projects.length} icon={<FolderKanban />} note={`${activeProjects} active`} />
        <StatCard label="Active Projects" value={activeProjects} icon={<CircleDot />} note="Based on deadlines" />
        <StatCard label="Completed Tasks" value={completedTasks} icon={<CheckCircle2 />} note={`${progress}% completion`} />
        <StatCard label="Pending Tasks" value={pendingTasks} icon={<Clock3 />} note="Needs attention" />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-5 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div><h3 className="font-bold">Projects</h3><p className="text-sm text-slate-500">Your current workspaces</p></div>
            <button onClick={() => onNavigate("Projects")} className="text-sm font-semibold text-indigo-600">View all</button>
          </div>
          <div className="space-y-3">
            {projects.slice(0, 4).map((p: Project) => {
              const projectTasks = tasks.filter((t: Task) => t.projectId === p.id);
              const done = projectTasks.filter((t: Task) => t.status === "Completed").length;
              const pct = projectTasks.length ? Math.round(done / projectTasks.length * 100) : 0;
              return <ProjectRow key={p.id} project={p} percent={pct} />;
            })}
            {!projects.length && <EmptyState text="No projects yet. Create your first project." />}
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-5"><h3 className="font-bold">Recent Activity</h3><p className="text-sm text-slate-500">Latest workspace changes</p></div>
          <div className="space-y-5">
            {activities.slice(0, 6).map((a: any) => (
              <div key={a.id} className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-500" />
                <div><p className="text-sm text-slate-700">{a.text}</p><p className="mt-1 text-xs text-slate-400">{a.time}</p></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, note }: any) {
  return <div className="card p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">{icon}</div></div><p className="mt-4 text-xs text-slate-400">{note}</p></div>;
}

function ProjectRow({ project, percent }: { project: Project; percent: number }) {
  return <div className="rounded-xl border border-slate-100 p-4"><div className="flex items-center justify-between gap-4"><div className="min-w-0"><p className="truncate font-semibold">{project.name}</p><p className="mt-1 truncate text-sm text-slate-500">{project.description}</p></div><span className="shrink-0 text-sm font-bold text-indigo-600">{percent}%</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${percent}%` }} /></div></div>;
}

function ProjectsView({ projects, tasks, onCreate, onEdit, onDelete, onCreateTask }: any) {
  return <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-bold">Project Management</h2><p className="text-slate-500">Create, edit and manage your projects.</p></div><button className="btn-primary" onClick={onCreate}><Plus className="mr-2 inline" size={18} />New Project</button></div><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{projects.map((p: Project) => { const pt = tasks.filter((t: Task) => t.projectId === p.id); const done = pt.filter((t: Task) => t.status === "Completed").length; const pct = pt.length ? Math.round(done / pt.length * 100) : 0; return <div className="card p-5" key={p.id}><div className="flex justify-between gap-3"><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><FolderKanban /></div><div className="flex gap-1"><button onClick={() => onEdit(p)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"><Pencil size={17} /></button><button onClick={() => { if (confirm(`Delete "${p.name}"?`)) onDelete(p.id); }} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button></div></div><h3 className="mt-4 text-lg font-bold">{p.name}</h3><p className="mt-2 min-h-12 text-sm text-slate-500">{p.description}</p><div className="mt-5 flex justify-between text-sm"><span className="text-slate-500">Deadline</span><strong>{formatDate(p.deadline)}</strong></div><div className="mt-4"><div className="mb-2 flex justify-between text-xs"><span>Progress</span><strong>{pct}%</strong></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-indigo-600" style={{width:`${pct}%`}} /></div></div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-sm text-slate-500">{p.members.length} members · {pt.length} tasks</span><button onClick={() => onCreateTask(p.id)} className="text-sm font-semibold text-indigo-600">Add task</button></div></div> })}{!projects.length && <div className="card col-span-full p-10"><EmptyState text="No projects yet." /></div>}</div></div>;
}

function TasksView({ tasks, projects, users, search, setSearch, selectedProject, setSelectedProject, onCreate, onEdit, onDelete, onStatusChange }: any) {
  return <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-bold">Task Management</h2><p className="text-slate-500">Create, assign and track tasks.</p></div><button className="btn-primary" onClick={onCreate}><Plus className="mr-2 inline" size={18} />New Task</button></div><div className="card p-4"><div className="grid gap-3 md:grid-cols-[1fr_220px]"><div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={18} /><input className="input pl-10" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." /></div><select className="input" value={selectedProject} onChange={e => setSelectedProject(e.target.value)}><option value="all">All projects</option>{projects.map((p: Project) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div></div><div className="grid gap-5 xl:grid-cols-4">{statuses.map(status => <TaskColumn key={status} status={status} tasks={tasks.filter((t: Task) => t.status === status)} users={users} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />)}</div></div>;
}

function TaskColumn({ status, tasks, users, onEdit, onDelete, onStatusChange }: {
  status: TaskStatus;
  tasks: Task[];
  users: import("./AppProvider").User[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}) {
  const colors: Record<TaskStatus, string> = {"To Do":"bg-slate-100 text-slate-700","In Progress":"bg-blue-100 text-blue-700","Under Review":"bg-amber-100 text-amber-700","Completed":"bg-emerald-100 text-emerald-700"};
  return <div className="rounded-2xl bg-slate-100/70 p-3"><div className="mb-3 flex items-center justify-between"><span className={`rounded-full px-3 py-1 text-xs font-bold ${colors[status]}`}>{status}</span><span className="text-xs font-semibold text-slate-400">{tasks.length}</span></div><div className="space-y-3">{tasks.map((task: Task) => { const member = users.find((u: any) => u.id === task.assignee); return <div key={task.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex justify-between gap-2"><h4 className="font-semibold">{task.title}</h4><button onClick={() => onEdit(task)} className="text-slate-400"><Pencil size={15}/></button></div><p className="mt-2 line-clamp-2 text-xs text-slate-500">{task.description}</p><div className="mt-3 flex items-center justify-between"><span className={`rounded-full px-2 py-1 text-[11px] font-bold ${task.priority === "High" ? "bg-red-50 text-red-600" : task.priority === "Medium" ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-600"}`}>{task.priority}</span><span className="text-xs text-slate-500">{formatDate(task.dueDate)}</span></div><div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-xs text-slate-500">{member?.name || "Unassigned"}</span><select className="max-w-[120px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs" value={task.status} onChange={e => onStatusChange(task, e.target.value as TaskStatus)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></div><button onClick={() => { if(confirm(`Delete "${task.title}"?`)) onDelete(task.id); }} className="mt-3 text-xs text-red-500 hover:underline">Delete task</button></div> })}{tasks.length === 0 && <div className="py-8 text-center text-xs text-slate-400">No tasks</div>}</div></div>;
}

function TeamView({ users, projects, tasks, onAdd }: any) {
  return <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-bold">Team Management</h2><p className="text-slate-500">Manage team members and workload.</p></div><button className="btn-primary" onClick={onAdd}><Plus className="mr-2 inline" size={18}/>Add Member</button></div><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{users.map((u: any) => { const memberTasks = tasks.filter((t: Task) => t.assignee === u.id); const memberProjects = projects.filter((p: Project) => p.members.includes(u.id)); return <div className="card p-5" key={u.id}><div className="flex items-center gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">{u.name[0]}</div><div><h3 className="font-bold">{u.name}</h3><p className="text-sm text-slate-500">{u.email}</p></div></div><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Projects</p><p className="mt-1 text-xl font-bold">{memberProjects.length}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Tasks</p><p className="mt-1 text-xl font-bold">{memberTasks.length}</p></div></div></div> })}</div></div>;
}

function AnalyticsView({ projects, tasks, users }: any) {
  const completed = tasks.filter((t: Task) => t.status === "Completed").length;
  const rate = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const high = tasks.filter((t: Task) => t.priority === "High").length;
  const medium = tasks.filter((t: Task) => t.priority === "Medium").length;
  const low = tasks.filter((t: Task) => t.priority === "Low").length;
  return <div className="space-y-6"><div><h2 className="text-2xl font-bold">Dashboard Analytics</h2><p className="text-slate-500">Monitor project and team performance.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Completion Rate" value={`${rate}%`} icon={<BarChart3/>} note="Tasks completed" /><StatCard label="Team Members" value={users.length} icon={<Users/>} note="Registered members" /><StatCard label="Projects" value={projects.length} icon={<FolderKanban/>} note="Total workspaces" /><StatCard label="High Priority" value={high} icon={<CircleDot/>} note="Tasks requiring attention" /></div><div className="grid gap-6 lg:grid-cols-2"><div className="card p-6"><h3 className="font-bold">Task Distribution</h3><div className="mt-6 space-y-5"><Distribution label="High Priority" value={high} total={tasks.length}/><Distribution label="Medium Priority" value={medium} total={tasks.length}/><Distribution label="Low Priority" value={low} total={tasks.length}/></div></div><div className="card p-6"><h3 className="font-bold">Status Breakdown</h3><div className="mt-5 space-y-3">{statuses.map(s => { const n=tasks.filter((t:Task)=>t.status===s).length; return <div key={s} className="flex items-center justify-between rounded-xl bg-slate-50 p-4"><span className="text-sm font-medium">{s}</span><strong>{n}</strong></div> })}</div></div></div></div>;
}

function Distribution({ label, value, total }: any) {
  const pct = total ? Math.round(value / total * 100) : 0;
  return <div><div className="mb-2 flex justify-between text-sm"><span>{label}</span><strong>{value} ({pct}%)</strong></div><div className="h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-indigo-600" style={{width:`${pct}%`}}/></div></div>;
}

function CalendarView({ projects, tasks }: any) {
  const items = [...projects.map((p: Project) => ({title:`Project: ${p.name}`, date:p.deadline, type:"Project"})), ...tasks.map((t:Task)=>({title:`Task: ${t.title}`,date:t.dueDate,type:"Task"}))].sort((a,b)=>a.date.localeCompare(b.date));
  return <div className="space-y-6"><div><h2 className="text-2xl font-bold">Calendar & Deadlines</h2><p className="text-slate-500">Upcoming project and task deadlines.</p></div><div className="card overflow-hidden"><div className="border-b border-slate-100 bg-slate-50 p-4 font-semibold">Upcoming Deadlines</div><div className="divide-y divide-slate-100">{items.map((item:any,i:number)=><div key={`${item.title}-${i}`} className="flex items-center justify-between gap-4 p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-indigo-50 p-2 text-indigo-600"><CalendarDays size={18}/></div><div><p className="font-semibold">{item.title}</p><p className="text-xs text-slate-500">{item.type}</p></div></div><span className="text-sm font-semibold text-slate-600">{formatDate(item.date)}</span></div>)}{!items.length&&<EmptyState text="No deadlines yet."/>}</div></div></div>;
}

function ProjectModal({ project, users, currentUser, onClose, onSave }: any) {
  const [name,setName]=useState(project?.name||"");
  const [description,setDescription]=useState(project?.description||"");
  const [deadline,setDeadline]=useState(project?.deadline||"");
  const [members,setMembers]=useState<string[]>(project?.members||[currentUser]);
  const submit=(e:any)=>{e.preventDefault(); if(!name.trim()||!deadline)return; onSave({name:name.trim(),description:description.trim(),deadline,members})};
  return <Modal title={project?"Edit Project":"Create New Project"} onClose={onClose}><form onSubmit={submit} className="space-y-4"><Field label="Project name"><input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Mobile App"/></Field><Field label="Description"><textarea className="input min-h-24" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the project..."/></Field><Field label="Deadline"><input className="input" type="date" value={deadline} onChange={e=>setDeadline(e.target.value)}/></Field><Field label="Team members"><div className="grid gap-2 sm:grid-cols-2">{users.map((u:any)=><label key={u.id} className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 text-sm"><input type="checkbox" checked={members.includes(u.id)} onChange={e=>setMembers(m=>e.target.checked?[...m,u.id]:m.filter(x=>x!==u.id))}/>{u.name}</label>)}</div></Field><ModalButtons onClose={onClose} label={project?"Save Changes":"Create Project"}/></form></Modal>;
}

function TaskModal({ task, projects, users, defaultProject, onClose, onSave }: any) {
  const [title,setTitle]=useState(task?.title||"");
  const [description,setDescription]=useState(task?.description||"");
  const [projectId,setProjectId]=useState(task?.projectId||defaultProject);
  const [assignee,setAssignee]=useState(task?.assignee||users[0]?.id||"");
  const [priority,setPriority]=useState<Priority>(task?.priority||"Medium");
  const [dueDate,setDueDate]=useState(task?.dueDate||"");
  const [status,setStatus]=useState<TaskStatus>(task?.status||"To Do");
  const submit=(e:any)=>{e.preventDefault(); if(!title.trim()||!projectId||!dueDate)return; onSave({title:title.trim(),description:description.trim(),projectId,assignee,priority,dueDate,status})};
  return <Modal title={task?"Edit Task":"Create New Task"} onClose={onClose}><form onSubmit={submit} className="space-y-4"><Field label="Task title"><input className="input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Build login page"/></Field><Field label="Description"><textarea className="input min-h-20" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Task details..."/></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Project"><select className="input" value={projectId} onChange={e=>setProjectId(e.target.value)}>{projects.map((p:any)=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Field><Field label="Assign to"><select className="input" value={assignee} onChange={e=>setAssignee(e.target.value)}>{users.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select></Field><Field label="Priority"><select className="input" value={priority} onChange={e=>setPriority(e.target.value as Priority)}>{priorities.map(p=><option key={p}>{p}</option>)}</select></Field><Field label="Due date"><input className="input" type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}/></Field></div>{task&&<Field label="Status"><select className="input" value={status} onChange={e=>setStatus(e.target.value as TaskStatus)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></Field>}<ModalButtons onClose={onClose} label={task?"Save Changes":"Create Task"}/></form></Modal>;
}

function MemberModal({ onClose, onSave }: any) {
  const [name,setName]=useState(""); const [email,setEmail]=useState("");
  return <Modal title="Add Team Member" onClose={onClose}><form onSubmit={e=>{e.preventDefault();if(name&&email){onSave(name,email)}}} className="space-y-4"><Field label="Full name"><input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Team member name"/></Field><Field label="Email"><input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="member@example.com"/></Field><ModalButtons onClose={onClose} label="Add Member"/></form></Modal>;
}

function Modal({ title, onClose, children }: any) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"><div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:max-w-xl sm:rounded-3xl"><div className="mb-6 flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100"><X size={20}/></button></div>{children}</div></div>;
}
function Field({label,children}:any){return <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>{children}</label>}
function ModalButtons({onClose,label}:any){return <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button type="submit" className="btn-primary">{label}</button></div>}
function EmptyState({text}:{text:string}){return <div className="py-8 text-center text-sm text-slate-400">{text}</div>}
function formatDate(date:string){if(!date)return "—"; return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
