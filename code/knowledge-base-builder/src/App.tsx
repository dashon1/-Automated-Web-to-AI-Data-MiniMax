import React from 'react';
import { Database, Sparkles, Zap, Shield, FileText, Globe, Cpu, Cloud } from 'lucide-react';
import { URLInput } from './components/URLInput';
import { ProgressTracker } from './components/ProgressTracker';
import { FilePreview } from './components/FilePreview';
import { JobList } from './components/JobList';
import { useStore } from './store/useStore';

function App() {
  const { jobs, currentJobId, removeJob } = useStore();
  const currentJob = jobs.find((j) => j.id === currentJobId);

  const features = [
    { icon: Zap, title: 'Instant Processing', desc: 'Convert any website in seconds with automated crawling' },
    { icon: Sparkles, title: 'AI-Optimized', desc: 'Content structured for LLMs, RAG, and semantic search' },
    { icon: Shield, title: 'Clean Extraction', desc: 'Remove noise, ads, and irrelevant content automatically' },
    { icon: Cloud, title: 'Export Ready', desc: 'Download as Markdown, JSON, or plain text formats' },
  ];

  const integrations = [
    { icon: Globe, name: 'Firecrawl', desc: 'Link Discovery' },
    { icon: FileText, name: 'Parsera', desc: 'Content Extraction' },
    { icon: Cpu, name: 'OpenAI GPT-4.1', desc: 'AI Processing' },
    { icon: Cloud, name: 'Google Drive', desc: 'Cloud Storage' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl">
                  <Database className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold text-white">Knowledge Base Builder</span>
              </div>
              <nav className="hidden md:flex items-center gap-6">
                <a href="#features" className="text-gray-400 hover:text-white transition-colors text-sm">Features</a>
                <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors text-sm">How it Works</a>
              </nav>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Hero Section */}
          <section className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-900/30 border border-purple-500/30 rounded-full text-purple-300 text-sm mb-6">
              <Sparkles className="h-4 w-4" />
              AI-Powered Automation
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              AI-Powered{' '}
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                Knowledge Base
              </span>{' '}
              Builder
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12">
              Transform any website into clean, structured, AI-ready knowledge bases. 
              Perfect for LLMs, semantic search, and chatbot development.
            </p>

            {/* URL Input */}
            <URLInput />
          </section>

          {/* Main Content Grid */}
          {jobs.length > 0 && (
            <section className="grid lg:grid-cols-3 gap-8 mb-16">
              {/* Job List */}
              <div className="lg:col-span-1">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-purple-400" />
                  Processing Queue
                </h2>
                <JobList />
              </div>

              {/* Current Job Details */}
              <div className="lg:col-span-2">
                {currentJob && (
                  <div className="space-y-6">
                    {/* Progress Tracker */}
                    {currentJob.status !== 'complete' && currentJob.status !== 'error' && (
                      <div>
                        <h2 className="text-lg font-semibold text-white mb-4">Processing Steps</h2>
                        <ProgressTracker steps={currentJob.steps} />
                      </div>
                    )}

                    {/* File Preview */}
                    {currentJob.status === 'complete' && currentJob.result && (
                      <FilePreview
                        job={currentJob}
                        onDelete={() => removeJob(currentJob.id)}
                      />
                    )}

                    {/* Error State */}
                    {currentJob.status === 'error' && (
                      <div className="p-6 bg-red-900/20 border border-red-500/30 rounded-xl">
                        <h3 className="text-red-400 font-medium mb-2">Processing Failed</h3>
                        <p className="text-red-300/70">{currentJob.error || 'An unexpected error occurred'}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Features Section */}
          <section id="features" className="mb-16">
            <h2 className="text-2xl font-bold text-white text-center mb-8">Why Use Our Builder?</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, i) => (
                <div
                  key={i}
                  className="p-6 bg-gray-800/40 border border-gray-700/50 rounded-xl hover:border-purple-500/30 transition-all group"
                >
                  <div className="p-3 bg-purple-600/20 rounded-lg w-fit mb-4 group-hover:bg-purple-600/30 transition-colors">
                    <feature.icon className="h-6 w-6 text-purple-400" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-400">{feature.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Integrations Section */}
          <section id="how-it-works" className="mb-16">
            <h2 className="text-2xl font-bold text-white text-center mb-8">Powered By Industry Leaders</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {integrations.map((item, i) => (
                <div
                  key={i}
                  className="p-6 bg-gradient-to-br from-gray-800/60 to-gray-800/30 border border-gray-700/50 rounded-xl text-center"
                >
                  <div className="p-3 bg-blue-600/20 rounded-lg w-fit mx-auto mb-4">
                    <item.icon className="h-6 w-6 text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-white mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Sample URLs */}
          <section className="text-center">
            <p className="text-gray-500 mb-4">Try these sample URLs:</p>
            <div className="flex flex-wrap justify-center gap-3">
              {['https://openai.com', 'https://anthropic.com', 'https://stripe.com'].map((url) => (
                <code
                  key={url}
                  className="px-3 py-1.5 bg-gray-800/50 border border-gray-700 rounded-lg text-sm text-gray-400 cursor-pointer hover:text-white hover:border-purple-500/50 transition-all"
                  onClick={() => navigator.clipboard.writeText(url)}
                  title="Click to copy"
                >
                  {url}
                </code>
              ))}
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-800 py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-gray-500 text-sm">
              AI-Powered Knowledge Base Builder | Transform websites into AI-ready content
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
