import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type JobStatus = 'pending' | 'validating' | 'discovering' | 'extracting' | 'processing' | 'generating' | 'complete' | 'error';
export type CrawlMode = 'single' | 'domain';
export type OutputFormat = 'markdown' | 'txt' | 'json';

export interface ProcessingStep {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  message?: string;
  progress?: number;
}

export interface Job {
  id: string;
  url: string;
  mode: CrawlMode;
  format: OutputFormat;
  status: JobStatus;
  steps: ProcessingStep[];
  createdAt: Date;
  completedAt?: Date;
  result?: {
    links: string[];
    content: string;
    formattedContent: string;
    fileName: string;
  };
  error?: string;
}

interface Store {
  jobs: Job[];
  currentJobId: string | null;
  darkMode: boolean;
  addJob: (url: string, mode: CrawlMode, format: OutputFormat) => string;
  updateJob: (id: string, updates: Partial<Job>) => void;
  updateJobStep: (jobId: string, stepId: string, updates: Partial<ProcessingStep>) => void;
  setCurrentJob: (id: string | null) => void;
  removeJob: (id: string) => void;
  toggleDarkMode: () => void;
}

const createInitialSteps = (): ProcessingStep[] => [
  { id: 'validate', name: 'URL Validation', status: 'pending' },
  { id: 'discover', name: 'Link Discovery', status: 'pending' },
  { id: 'extract', name: 'Content Extraction', status: 'pending' },
  { id: 'process', name: 'AI Processing', status: 'pending' },
  { id: 'generate', name: 'File Generation', status: 'pending' },
  { id: 'complete', name: 'Upload Complete', status: 'pending' },
];

export const useStore = create<Store>((set) => ({
  jobs: [],
  currentJobId: null,
  darkMode: true,

  addJob: (url, mode, format) => {
    const id = uuidv4();
    const job: Job = {
      id,
      url,
      mode,
      format,
      status: 'pending',
      steps: createInitialSteps(),
      createdAt: new Date(),
    };
    set((state) => ({ jobs: [job, ...state.jobs], currentJobId: id }));
    return id;
  },

  updateJob: (id, updates) => {
    set((state) => ({
      jobs: state.jobs.map((job) => (job.id === id ? { ...job, ...updates } : job)),
    }));
  },

  updateJobStep: (jobId, stepId, updates) => {
    set((state) => ({
      jobs: state.jobs.map((job) =>
        job.id === jobId
          ? {
              ...job,
              steps: job.steps.map((step) =>
                step.id === stepId ? { ...step, ...updates } : step
              ),
            }
          : job
      ),
    }));
  },

  setCurrentJob: (id) => set({ currentJobId: id }),

  removeJob: (id) => {
    set((state) => ({
      jobs: state.jobs.filter((job) => job.id !== id),
      currentJobId: state.currentJobId === id ? null : state.currentJobId,
    }));
  },

  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}));
