import { useStore, CrawlMode, OutputFormat } from '../store/useStore';
import { mockFirecrawl, mockParsera, mockOpenAI, mockGoogleDrive } from './mockApi';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const processJob = async (jobId: string) => {
  const { updateJob, updateJobStep, jobs } = useStore.getState();
  const job = jobs.find((j) => j.id === jobId);
  
  if (!job) return;
  
  try {
    // Step 1: URL Validation
    updateJob(jobId, { status: 'validating' });
    updateJobStep(jobId, 'validate', { status: 'running', message: 'Validating URL format...' });
    await delay(800);
    
    if (!isValidUrl(job.url)) {
      throw new Error('Invalid URL format');
    }
    
    updateJobStep(jobId, 'validate', { status: 'complete', message: 'URL validated successfully', progress: 100 });
    
    // Step 2: Link Discovery (Firecrawl)
    updateJob(jobId, { status: 'discovering' });
    updateJobStep(jobId, 'discover', { status: 'running', message: 'Finding related pages...', progress: 0 });
    
    const firecrawlResult = await mockFirecrawl(job.url, job.mode, (progress) => {
      updateJobStep(jobId, 'discover', { progress });
    });
    
    updateJobStep(jobId, 'discover', {
      status: 'complete',
      message: `Found ${firecrawlResult.data.total} pages`,
      progress: 100,
    });
    
    // Step 3: Content Extraction (Parsera)
    updateJob(jobId, { status: 'extracting' });
    updateJobStep(jobId, 'extract', { status: 'running', message: 'Extracting clean content...', progress: 0 });
    
    const parseraResult = await mockParsera(job.url, (progress) => {
      updateJobStep(jobId, 'extract', { progress });
    });
    
    updateJobStep(jobId, 'extract', {
      status: 'complete',
      message: `Extracted ${parseraResult.data.metadata.wordCount} words`,
      progress: 100,
    });
    
    // Step 4: AI Processing (OpenAI)
    updateJob(jobId, { status: 'processing' });
    updateJobStep(jobId, 'process', { status: 'running', message: 'Optimizing for LLM training...', progress: 0 });
    
    const openaiResult = await mockOpenAI(job.url, parseraResult.data.content, (progress) => {
      updateJobStep(jobId, 'process', { progress });
    });
    
    updateJobStep(jobId, 'process', {
      status: 'complete',
      message: 'Content optimized for AI',
      progress: 100,
    });
    
    // Step 5: File Generation
    updateJob(jobId, { status: 'generating' });
    updateJobStep(jobId, 'generate', { status: 'running', message: 'Creating knowledge base files...', progress: 0 });
    
    await delay(500);
    updateJobStep(jobId, 'generate', { progress: 50 });
    await delay(500);
    
    const domain = new URL(job.url).hostname.replace('www.', '');
    const fileName = `${domain.split('.')[0]}-knowledge-base.${job.format === 'markdown' ? 'md' : job.format}`;
    
    updateJobStep(jobId, 'generate', {
      status: 'complete',
      message: `Generated ${fileName}`,
      progress: 100,
    });
    
    // Step 6: Upload (Google Drive mock)
    updateJobStep(jobId, 'complete', { status: 'running', message: 'Preparing files for download...', progress: 0 });
    
    await mockGoogleDrive((progress) => {
      updateJobStep(jobId, 'complete', { progress });
    });
    
    updateJobStep(jobId, 'complete', {
      status: 'complete',
      message: 'Files ready for download',
      progress: 100,
    });
    
    // Final update
    updateJob(jobId, {
      status: 'complete',
      completedAt: new Date(),
      result: {
        links: firecrawlResult.data.links,
        content: parseraResult.data.content,
        formattedContent: openaiResult.data.formattedContent,
        fileName,
      },
    });
  } catch (error) {
    updateJob(jobId, {
      status: 'error',
      error: error instanceof Error ? error.message : 'An error occurred',
    });
    
    // Mark current running step as error
    const currentJob = useStore.getState().jobs.find((j) => j.id === jobId);
    const runningStep = currentJob?.steps.find((s) => s.status === 'running');
    if (runningStep) {
      updateJobStep(jobId, runningStep.id, {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed',
      });
    }
  }
};

export const downloadFile = (content: string, fileName: string) => {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const formatAsJson = (content: string, url: string): string => {
  return JSON.stringify({
    source: url,
    extractedAt: new Date().toISOString(),
    content,
    metadata: {
      format: 'knowledge_base',
      version: '1.0',
      aiOptimized: true,
    },
  }, null, 2);
};
