import React from 'react';
import { CheckCircle, Circle, Loader2, AlertCircle } from 'lucide-react';
import { ProcessingStep } from '../store/useStore';

interface ProgressTrackerProps {
  steps: ProcessingStep[];
}

const stepIcons: Record<string, React.ReactNode> = {
  validate: <Circle className="h-5 w-5" />,
  discover: <Circle className="h-5 w-5" />,
  extract: <Circle className="h-5 w-5" />,
  process: <Circle className="h-5 w-5" />,
  generate: <Circle className="h-5 w-5" />,
  complete: <Circle className="h-5 w-5" />,
};

const stepLabels: Record<string, string> = {
  validate: 'URL Validation',
  discover: 'Link Discovery (Firecrawl)',
  extract: 'Content Extraction (Parsera)',
  process: 'AI Processing (OpenAI GPT-4.1)',
  generate: 'File Generation',
  complete: 'Upload Complete',
};

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({ steps }) => {
  return (
    <div className="space-y-3">
      {steps.map((step, index) => (
        <div
          key={step.id}
          className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
            step.status === 'running'
              ? 'bg-purple-900/30 border border-purple-500/50'
              : step.status === 'complete'
              ? 'bg-green-900/20 border border-green-500/30'
              : step.status === 'error'
              ? 'bg-red-900/20 border border-red-500/30'
              : 'bg-gray-800/30 border border-gray-700/50'
          }`}
        >
          <div className="flex-shrink-0">
            {step.status === 'running' ? (
              <Loader2 className="h-5 w-5 text-purple-400 animate-spin" />
            ) : step.status === 'complete' ? (
              <CheckCircle className="h-5 w-5 text-green-400" />
            ) : step.status === 'error' ? (
              <AlertCircle className="h-5 w-5 text-red-400" />
            ) : (
              <Circle className="h-5 w-5 text-gray-500" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-4">
              <h4
                className={`font-medium ${
                  step.status === 'running'
                    ? 'text-purple-300'
                    : step.status === 'complete'
                    ? 'text-green-300'
                    : step.status === 'error'
                    ? 'text-red-300'
                    : 'text-gray-400'
                }`}
              >
                {stepLabels[step.id] || step.name}
              </h4>
              {step.progress !== undefined && step.status === 'running' && (
                <span className="text-sm text-purple-400 font-mono">{step.progress}%</span>
              )}
            </div>
            {step.message && (
              <p
                className={`text-sm mt-1 ${
                  step.status === 'error' ? 'text-red-400' : 'text-gray-500'
                }`}
              >
                {step.message}
              </p>
            )}
            {step.status === 'running' && step.progress !== undefined && (
              <div className="mt-2 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
                  style={{ width: `${step.progress}%` }}
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
