import React from 'react';
import { Clock, CheckCircle, AlertCircle, Loader2, ExternalLink, ChevronRight } from 'lucide-react';
import { Job, useStore } from '../store/useStore';

const statusConfig = {
  pending: { icon: Clock, color: 'text-gray-400', bg: 'bg-gray-500/20', label: 'Pending' },
  validating: { icon: Loader2, color: 'text-yellow-400', bg: 'bg-yellow-500/20', label: 'Validating' },
  discovering: { icon: Loader2, color: 'text-blue-400', bg: 'bg-blue-500/20', label: 'Discovering' },
  extracting: { icon: Loader2, color: 'text-cyan-400', bg: 'bg-cyan-500/20', label: 'Extracting' },
  processing: { icon: Loader2, color: 'text-purple-400', bg: 'bg-purple-500/20', label: 'Processing' },
  generating: { icon: Loader2, color: 'text-indigo-400', bg: 'bg-indigo-500/20', label: 'Generating' },
  complete: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/20', label: 'Complete' },
  error: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/20', label: 'Error' },
};

export const JobList: React.FC = () => {
  const { jobs, currentJobId, setCurrentJob } = useStore();

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>No jobs yet. Enter a URL above to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {jobs.map((job) => {
        const config = statusConfig[job.status];
        const Icon = config.icon;
        const isActive = job.id === currentJobId;
        const isRunning = ['validating', 'discovering', 'extracting', 'processing', 'generating'].includes(job.status);

        return (
          <button
            key={job.id}
            onClick={() => setCurrentJob(job.id)}
            className={`w-full text-left p-4 rounded-xl border transition-all ${
              isActive
                ? 'bg-gray-800/80 border-purple-500/50 ring-1 ring-purple-500/30'
                : 'bg-gray-800/40 border-gray-700/50 hover:bg-gray-800/60 hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg ${config.bg}`}>
                <Icon className={`h-5 w-5 ${config.color} ${isRunning ? 'animate-spin' : ''}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-white truncate">
                    {new URL(job.url).hostname}
                  </h4>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${config.bg} ${config.color}`}>
                    {config.label}
                  </span>
                </div>
                <p className="text-sm text-gray-500 truncate">{job.url}</p>
              </div>

              <div className="flex items-center gap-2 text-gray-400">
                <span className="text-xs uppercase">{job.mode === 'domain' ? 'Full Crawl' : 'Single'}</span>
                <ChevronRight className="h-4 w-4" />
              </div>
            </div>

            {isRunning && (
              <div className="mt-3">
                <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
                    style={{
                      width: `${(job.steps.filter((s) => s.status === 'complete').length / job.steps.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};
