import React, { useState } from 'react';
import { Globe, Layers, ChevronDown } from 'lucide-react';
import { useStore, CrawlMode, OutputFormat } from '../store/useStore';
import { processJob } from '../services/workflow';

export const URLInput: React.FC = () => {
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<CrawlMode>('single');
  const [format, setFormat] = useState<OutputFormat>('markdown');
  const [isLoading, setIsLoading] = useState(false);
  const addJob = useStore((state) => state.addJob);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    
    setIsLoading(true);
    const jobId = addJob(url, mode, format);
    setUrl('');
    
    // Start processing
    processJob(jobId);
    setIsLoading(false);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Globe className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter website URL (e.g., https://example.com)"
            className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          {/* Mode Toggle */}
          <div className="flex-1 bg-gray-800/50 rounded-xl p-1 flex">
            <button
              type="button"
              onClick={() => setMode('single')}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                mode === 'single'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Globe className="h-4 w-4" />
              Single Page
            </button>
            <button
              type="button"
              onClick={() => setMode('domain')}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                mode === 'domain'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              Full Domain Crawl
            </button>
          </div>

          {/* Format Dropdown */}
          <div className="relative">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
              className="appearance-none bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-2.5 pr-10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
            >
              <option value="markdown">Markdown (.md)</option>
              <option value="txt">Plain Text (.txt)</option>
              <option value="json">JSON (.json)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!url.trim() || isLoading}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Process'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
