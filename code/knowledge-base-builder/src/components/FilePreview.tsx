import React, { useState } from 'react';
import { Download, Eye, Copy, Check, FileText, Code, File, Trash2 } from 'lucide-react';
import { Job } from '../store/useStore';
import { downloadFile, formatAsJson } from '../services/workflow';

interface FilePreviewProps {
  job: Job;
  onClose?: () => void;
  onDelete?: () => void;
}

export const FilePreview: React.FC<FilePreviewProps> = ({ job, onClose, onDelete }) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'raw'>('preview');
  const [copied, setCopied] = useState(false);

  if (!job.result) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(job.result!.formattedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    let content = job.result!.formattedContent;
    let fileName = job.result!.fileName;
    
    if (job.format === 'json') {
      content = formatAsJson(job.result!.formattedContent, job.url);
      fileName = fileName.replace(/\.[^.]+$/, '.json');
    } else if (job.format === 'txt') {
      fileName = fileName.replace(/\.[^.]+$/, '.txt');
    }
    
    downloadFile(content, fileName);
  };

  const formatIcon = {
    markdown: <FileText className="h-4 w-4" />,
    json: <Code className="h-4 w-4" />,
    txt: <File className="h-4 w-4" />,
  };

  return (
    <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-600/20 rounded-lg text-purple-400">
            {formatIcon[job.format]}
          </div>
          <div>
            <h3 className="font-medium text-white">{job.result.fileName}</h3>
            <p className="text-sm text-gray-400">{new URL(job.url).hostname}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            title="Copy to clipboard"
          >
            {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
          </button>
          <button
            onClick={handleDownload}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            title="Download file"
          >
            <Download className="h-4 w-4" />
          </button>
          {onDelete && (
            <button
              onClick={onDelete}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors"
              title="Delete job"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('preview')}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
            activeTab === 'preview'
              ? 'text-purple-400 border-b-2 border-purple-400 bg-purple-900/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Eye className="h-4 w-4 inline mr-2" />
          Preview
        </button>
        <button
          onClick={() => setActiveTab('raw')}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
            activeTab === 'raw'
              ? 'text-purple-400 border-b-2 border-purple-400 bg-purple-900/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Code className="h-4 w-4 inline mr-2" />
          Raw
        </button>
      </div>

      {/* Content */}
      <div className="p-4 max-h-96 overflow-auto">
        {activeTab === 'preview' ? (
          <div className="prose prose-invert prose-sm max-w-none">
            <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed">
              {job.result.formattedContent}
            </div>
          </div>
        ) : (
          <pre className="text-xs text-gray-400 font-mono whitespace-pre-wrap break-all">
            {job.format === 'json'
              ? formatAsJson(job.result.formattedContent, job.url)
              : job.result.formattedContent}
          </pre>
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-gray-700 bg-gray-900/30">
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-500">Pages Crawled:</span>
            <span className="text-white font-medium">{job.result.links.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500">Word Count:</span>
            <span className="text-white font-medium">
              {job.result.formattedContent.split(/\s+/).length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500">Format:</span>
            <span className="text-white font-medium uppercase">{job.format}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
