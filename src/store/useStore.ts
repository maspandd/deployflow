import { create } from 'zustand';

export type UserRole = 'Requestor' | 'Reviewer' | 'Implementor';
export type ProjectStatus = 'Draft' | 'Pending Review' | 'Approved' | 'Rejected' | 'Completed';

const API_URL = 'http://localhost:3002/api';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  requestorId: string;
  reviewerId?: string;
  implementorId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReleaseDoc {
  id: string;
  projectId: string;
  purpose: string;
  phase: string;
  objective: string;
  createdAt: string;
}

export interface ChecklistStep {
  id: string;
  projectId: string;
  header: string;
  details: string[];
  completedSteps: number[];
}

export interface ObjectParameter {
  id: string;
  projectId: string;
  name: string;
  description: string;
  type: string;
  path: string;
  value: string;
  actualPath?: string;
  actualValue?: string;
  isNew: boolean;
}

interface AppState {
  // Authentication Mock
  users: User[];
  currentUser: User | null;
  setCurrentUser: (userId: string) => void;

  // Domain Entities
  projects: Project[];
  releaseDocs: ReleaseDoc[];
  checklistSteps: ChecklistStep[];
  parameters: ObjectParameter[];

  // Initialization
  fetchAllData: () => Promise<void>;

  // Project Actions
  addProject: (title: string, requestorId: string) => Promise<Project>;
  updateProjectStatus: (id: string, status: ProjectStatus, actorId?: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  // Release Doc Actions
  addReleaseDoc: (doc: Omit<ReleaseDoc, 'id' | 'createdAt'>) => Promise<void>;
  deleteReleaseDoc: (id: string) => Promise<void>;

  // Checklist Actions
  addChecklistStep: (step: Omit<ChecklistStep, 'id' | 'completedSteps'>) => Promise<void>;
  updateChecklistStep: (id: string, step: Partial<ChecklistStep>) => Promise<void>;
  deleteChecklistStep: (id: string) => Promise<void>;
  reorderChecklistSteps: (steps: ChecklistStep[]) => Promise<void>;
  toggleChecklistDetail: (stepId: string, detailIndex: number) => Promise<void>;

  // Parameter Actions
  addParameter: (param: Omit<ObjectParameter, 'id'>) => Promise<void>;
  updateParameter: (id: string, param: Partial<ObjectParameter>) => Promise<void>;
  deleteParameter: (id: string) => Promise<void>;
}

export const useStore = create<AppState>()((set, get) => ({
  // Auth
  users: [],
  currentUser: null,
  setCurrentUser: (userId) =>
    set((state) => ({
      currentUser: state.users.find((u) => u.id === userId) || null,
    })),

  // Entities
  projects: [],
  releaseDocs: [],
  checklistSteps: [],
  parameters: [],

  fetchAllData: async () => {
    try {
      const [users, projects, releaseDocs, checklistSteps, parameters] = await Promise.all([
        fetch(`${API_URL}/users`).then(r => r.json()),
        fetch(`${API_URL}/projects`).then(r => r.json()),
        fetch(`${API_URL}/release-docs`).then(r => r.json()),
        fetch(`${API_URL}/checklist-steps`).then(r => r.json()),
        fetch(`${API_URL}/parameters`).then(r => r.json())
      ]);

      set({
        users,
        projects,
        releaseDocs,
        checklistSteps,
        parameters,
        currentUser: get().currentUser || users[0] || null
      });
    } catch (e) {
      console.error('Failed to fetch data', e);
    }
  },

  // Projects
  addProject: async (title, requestorId) => {
    const res = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, requestorId })
    });
    const newProject = await res.json();
    set((state) => ({ projects: [newProject, ...state.projects] }));
    return newProject;
  },
  updateProjectStatus: async (id, status, actorId) => {
    const res = await fetch(`${API_URL}/projects/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, actorId })
    });
    const updated = await res.json();
    set((state) => ({
      projects: state.projects.map(p => p.id === id ? updated : p)
    }));
  },
  deleteProject: async (id) => {
    await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
    set((state) => ({
      projects: state.projects.filter(p => p.id !== id),
      releaseDocs: state.releaseDocs.filter(d => d.projectId !== id),
      checklistSteps: state.checklistSteps.filter(s => s.projectId !== id),
      parameters: state.parameters.filter(p => p.projectId !== id),
    }));
  },

  // Release Docs
  addReleaseDoc: async (doc) => {
    const res = await fetch(`${API_URL}/release-docs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc)
    });
    const newDoc = await res.json();
    set((state) => ({ releaseDocs: [...state.releaseDocs, newDoc] }));
  },
  deleteReleaseDoc: async (id) => {
    await fetch(`${API_URL}/release-docs/${id}`, { method: 'DELETE' });
    set((state) => ({
      releaseDocs: state.releaseDocs.filter(doc => doc.id !== id),
    }));
  },

  // Checklist
  addChecklistStep: async (step) => {
    const res = await fetch(`${API_URL}/checklist-steps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(step)
    });
    const newStep = await res.json();
    set((state) => ({ checklistSteps: [...state.checklistSteps, newStep] }));
  },
  updateChecklistStep: async (id, updatedStep) => {
    // Note: The backend ONLY supports patching completedSteps right now per server.js design
    // Expand in backend if full edit is needed.
    const res = await fetch(`${API_URL}/checklist-steps/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedStep)
    });
    const updated = await res.json();
    set((state) => ({
      checklistSteps: state.checklistSteps.map(step => step.id === id ? updated : step)
    }));
  },
  deleteChecklistStep: async (id) => {
    await fetch(`${API_URL}/checklist-steps/${id}`, { method: 'DELETE' });
    set((state) => ({
      checklistSteps: state.checklistSteps.filter(step => step.id !== id),
    }));
  },
  reorderChecklistSteps: async (steps) => {
    set({ checklistSteps: steps }); // Optimistic update
    await fetch(`${API_URL}/checklist-steps/reorder`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ steps: steps.map(s => ({ id: s.id })) })
    });
  },
  toggleChecklistDetail: async (stepId, detailIndex) => {
    const state = get();
    const step = state.checklistSteps.find(s => s.id === stepId);
    if (!step) return;

    let completed = [...(step.completedSteps || [])];
    if (completed.includes(detailIndex)) {
      completed = completed.filter(i => i !== detailIndex);
    } else {
      completed.push(detailIndex);
    }

    // Call update API
    await state.updateChecklistStep(stepId, { completedSteps: completed });
  },

  // Parameters
  addParameter: async (param) => {
    const res = await fetch(`${API_URL}/parameters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(param)
    });
    const newParam = await res.json();
    set((state) => ({ parameters: [...state.parameters, newParam] }));
  },
  updateParameter: async (id, updatedParam) => {
    const res = await fetch(`${API_URL}/parameters/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedParam)
    });
    const updated = await res.json();
    set((state) => ({
      parameters: state.parameters.map(param => param.id === id ? updated : param)
    }));
  },
  deleteParameter: async (id) => {
    await fetch(`${API_URL}/parameters/${id}`, { method: 'DELETE' });
    set((state) => ({
      parameters: state.parameters.filter(param => param.id !== id),
    }));
  },
}));
