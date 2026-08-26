"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type User = {
  id: string;
  name: string;
  email: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  deadline: string;
  members: string[];
  createdAt: string;
};

export type TaskStatus = "To Do" | "In Progress" | "Under Review" | "Completed";
export type Priority = "Low" | "Medium" | "High";

export type Task = {
  id: string;
  title: string;
  description: string;
  projectId: string;
  assignee: string;
  priority: Priority;
  dueDate: string;
  status: TaskStatus;
  createdAt: string;
};

export type Activity = {
  id: string;
  text: string;
  time: string;
};

type AppContextType = {
  user: User | null;
  users: User[];
  projects: Project[];
  tasks: Task[];
  activities: Activity[];
  login: (email: string, password: string) => { ok: boolean; message?: string };
  register: (name: string, email: string, password: string) => { ok: boolean; message?: string };
  logout: () => void;
  addProject: (project: Omit<Project, "id" | "createdAt">) => void;
  updateProject: (id: string, project: Omit<Project, "id" | "createdAt">) => void;
  deleteProject: (id: string) => void;
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, task: Omit<Task, "id" | "createdAt">) => void;
  deleteTask: (id: string) => void;
  addMember: (name: string, email: string) => void;
};

const AppContext = createContext<AppContextType | null>(null);

const demoUser: User = {
  id: "u1",
  name: "Demo User",
  email: "demo@example.com",
};

const starterUsers: User[] = [
  demoUser,
  { id: "u2", name: "Aarav Sharma", email: "aarav@example.com" },
  { id: "u3", name: "Priya Patel", email: "priya@example.com" },
  { id: "u4", name: "Rohan Kumar", email: "rohan@example.com" },
];

const starterProjects: Project[] = [
  {
    id: "p1",
    name: "Smart Dashboard",
    description: "Build the Phase 1 task and project management workspace.",
    deadline: "2026-09-30",
    members: ["u1", "u2", "u3"],
    createdAt: "2026-08-20T10:00:00.000Z",
  },
  {
    id: "p2",
    name: "Internship Website",
    description: "Create a responsive website for the internship team.",
    deadline: "2026-10-15",
    members: ["u1", "u3", "u4"],
    createdAt: "2026-08-22T10:00:00.000Z",
  },
];

const starterTasks: Task[] = [
  {
    id: "t1",
    title: "Create dashboard wireframe",
    description: "Design the dashboard layout and responsive breakpoints.",
    projectId: "p1",
    assignee: "u2",
    priority: "High",
    dueDate: "2026-09-05",
    status: "Completed",
    createdAt: "2026-08-20T11:00:00.000Z",
  },
  {
    id: "t2",
    title: "Build project cards",
    description: "Implement project summary cards with progress information.",
    projectId: "p1",
    assignee: "u3",
    priority: "Medium",
    dueDate: "2026-09-10",
    status: "In Progress",
    createdAt: "2026-08-21T11:00:00.000Z",
  },
  {
    id: "t3",
    title: "Prepare content",
    description: "Collect and organize website content.",
    projectId: "p2",
    assignee: "u4",
    priority: "Low",
    dueDate: "2026-09-15",
    status: "To Do",
    createdAt: "2026-08-22T11:00:00.000Z",
  },
];

const starterActivities: Activity[] = [
  { id: "a1", text: "Aarav completed “Create dashboard wireframe”.", time: "Today" },
  { id: "a2", text: "Priya started “Build project cards”.", time: "Yesterday" },
  { id: "a3", text: "Internship Website project was created.", time: "3 days ago" },
];

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(starterUsers);
  const [projects, setProjects] = useState<Project[]>(starterProjects);
  const [tasks, setTasks] = useState<Task[]>(starterTasks);
  const [activities, setActivities] = useState<Activity[]>(starterActivities);

  useEffect(() => {
    setUser(readStorage<User | null>("std_user", null));
    setUsers(readStorage<User[]>("std_users", starterUsers));
    setProjects(readStorage<Project[]>("std_projects", starterProjects));
    setTasks(readStorage<Task[]>("std_tasks", starterTasks));
    setActivities(readStorage<Activity[]>("std_activities", starterActivities));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("std_user", JSON.stringify(user));
    localStorage.setItem("std_users", JSON.stringify(users));
    localStorage.setItem("std_projects", JSON.stringify(projects));
    localStorage.setItem("std_tasks", JSON.stringify(tasks));
    localStorage.setItem("std_activities", JSON.stringify(activities));
  }, [hydrated, user, users, projects, tasks, activities]);

  const addActivity = (text: string) => {
    setActivities(prev => [
      { id: crypto.randomUUID(), text, time: "Just now" },
      ...prev,
    ].slice(0, 20));
  };

  const login = (email: string, password: string) => {
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found || password.length < 4) {
      return { ok: false, message: "Invalid email or password." };
    }
    setUser(found);
    return { ok: true };
  };

  const register = (name: string, email: string, password: string) => {
    if (!name.trim() || !email.trim() || password.length < 4) {
      return { ok: false, message: "Please enter all details. Password must be at least 4 characters." };
    }
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, message: "An account with this email already exists." };
    }
    const newUser = { id: crypto.randomUUID(), name: name.trim(), email: email.trim() };
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    return { ok: true };
  };

  const logout = () => setUser(null);

  const addProject = (data: Omit<Project, "id" | "createdAt">) => {
    const project = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    setProjects(prev => [project, ...prev]);
    addActivity(`Project “${project.name}” was created.`);
  };

  const updateProject = (id: string, data: Omit<Project, "id" | "createdAt">) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
    addActivity(`Project “${data.name}” was updated.`);
  };

  const deleteProject = (id: string) => {
    const project = projects.find(p => p.id === id);
    setProjects(prev => prev.filter(p => p.id !== id));
    setTasks(prev => prev.filter(t => t.projectId !== id));
    if (project) addActivity(`Project “${project.name}” was deleted.`);
  };

  const addTask = (data: Omit<Task, "id" | "createdAt">) => {
    const task = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    setTasks(prev => [task, ...prev]);
    addActivity(`Task “${task.title}” was created.`);
  };

  const updateTask = (id: string, data: Omit<Task, "id" | "createdAt">) => {
    const old = tasks.find(t => t.id === id);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
    if (old && old.status !== data.status) {
      addActivity(`Task “${data.title}” moved to ${data.status}.`);
    } else {
      addActivity(`Task “${data.title}” was updated.`);
    }
  };

  const deleteTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    setTasks(prev => prev.filter(t => t.id !== id));
    if (task) addActivity(`Task “${task.title}” was deleted.`);
  };

  const addMember = (name: string, email: string) => {
    const member = { id: crypto.randomUUID(), name: name.trim(), email: email.trim() };
    setUsers(prev => [...prev, member]);
    addActivity(`${member.name} was added as a team member.`);
  };

  const value = useMemo(() => ({
    user, users, projects, tasks, activities,
    login, register, logout,
    addProject, updateProject, deleteProject,
    addTask, updateTask, deleteTask, addMember,
  }), [user, users, projects, tasks, activities]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
