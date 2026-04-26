/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Search, 
  Settings, 
  Download, 
  Activity, 
  ShieldCheck, 
  Globe, 
  Zap, 
  Terminal,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Database,
  Cpu,
  Upload,
  X,
  Play,
  Square,
  Sparkles,
  Layers,
  BarChart3,
  History,
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PDFDocument } from 'pdf-lib';

// Types
type Tab = 'overview' | 'intelligence' | 'skill' | 'logs';
type LogEntry = { timestamp: string; message: string; type: 'system' | 'agent' | 'llm' | 'magic' };
type StepResult = {
  id: string;
  name: string;
  content: string;
  status: 'pending' | 'complete' | 'error';
  timestamp?: string;
};
type LLMConfig = {
  model: string;
  prompt: string;
  temperature: number;
  workflowModel: string;
  workflowPrompt: string;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('intelligence');
  const [logs, setLogs] = useState<LogEntry[]>([
    { timestamp: '23:32:01', message: 'SYSTEM: Sleek Interface initialized. Ready for regulatory review.', type: 'system' },
  ]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isStopped, setIsStopped] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [showWow, setShowWow] = useState(false);
  const [showPageSelector, setShowPageSelector] = useState(false);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  
  const [stepResults, setStepResults] = useState<StepResult[]>([
    { id: 'ingestion', name: 'Document Ingestion', status: 'complete', content: 'Extracted text from 12 pages. Normalized structure identified.', timestamp: '23:35:01' },
    { id: 'analysis', name: 'Regulatory Analysis', status: 'complete', content: 'Cross-referenced with 21 CFR 870.2300. Predicate K210543 identified.', timestamp: '23:38:12' },
    { id: 'synthesis', name: 'Review Synthesis', status: 'pending', content: '' },
    { id: 'optimization', name: 'Submission Optimization', status: 'pending', content: '' },
  ]);

  const [markdown, setMarkdown] = useState(`# Submission Summary: Pulse-X Monitor
Device Type: Class II Wearable
Guidance Reference: 21 CFR 870.2300

[USER INPUT: Pasted medical info from PDF pages 4-12]
- Pulse wave analysis integration
- Battery life validation studies
- Software version 4.2.0 compatibility...`);

  const [llmConfig, setLlmConfig] = useState<LLMConfig>({
    model: 'Gemini 2.5 Flash',
    prompt: 'You are a senior FDA reviewer. Analyze the following medical device submission for compliance with 510(k) guidance...',
    temperature: 0.7,
    workflowModel: 'Gemini 2.5 Flash',
    workflowPrompt: 'Orchestrate the medical device review pipeline. Ensure data consistency across all modules...'
  });

  const logEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const executionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (message: string, type: LogEntry['type']) => {
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setLogs(prev => [...prev, { timestamp, message, type }]);
  };

  const handleStop = () => {
    if (executionTimeoutRef.current) {
      clearTimeout(executionTimeoutRef.current);
    }
    setIsExecuting(false);
    setIsStopped(true);
    addLog('SYSTEM: LLM execution manually stopped by user.', 'system');
    setTimeout(() => setIsStopped(false), 2000);
  };

  const handleMagic = (magicName: string) => {
    if (isExecuting) return;
    
    setIsExecuting(true);
    addLog(`MAGIC: ${magicName} initiated using ${llmConfig.model}...`, 'magic');
    
    executionTimeoutRef.current = setTimeout(() => {
      setIsExecuting(false);
      addLog(`SYSTEM: ${magicName} execution complete.`, 'system');
      
      // Update step results if it's a pipeline step
      if (magicName === 'OCR Extraction') {
        setStepResults(prev => prev.map(s => s.id === 'ingestion' ? { ...s, status: 'complete', content: `OCR complete for pages: ${selectedPages.join(', ')}`, timestamp: new Date().toLocaleTimeString() } : s));
      }
      
      triggerWow();
    }, 3000);
  };

  const triggerWow = () => {
    setShowWow(true);
    setTimeout(() => setShowWow(false), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCurrentFile(file);
      setSelectedPages([]);
      setShowPageSelector(true);
      addLog(`SYSTEM: ${file.name} loaded. Please select pages for OCR.`, 'system');
    }
  };

  const startOCR = () => {
    if (selectedPages.length === 0) return;
    setShowPageSelector(false);
    addLog(`SYSTEM: Starting OCR for ${currentFile?.name} (Pages: ${selectedPages.join(', ')})...`, 'system');
    handleMagic('OCR Extraction');
  };

  const handleTrimPDF = async () => {
    if (!currentFile || selectedPages.length === 0) return;
    
    try {
      addLog(`SYSTEM: Trimming PDF ${currentFile.name}...`, 'system');
      const arrayBuffer = await currentFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const trimmedPdf = await PDFDocument.create();
      
      // selectedPages is 1-indexed
      const pagesToKeep = selectedPages.sort((a, b) => a - b).map(p => p - 1);
      
      const copiedPages = await trimmedPdf.copyPages(pdfDoc, pagesToKeep);
      copiedPages.forEach(page => trimmedPdf.addPage(page));
      
      const pdfBytes = await trimmedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trimmed_${currentFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      addLog(`SYSTEM: PDF trimmed successfully. Downloaded trimmed_${currentFile.name}.`, 'system');
      setShowPageSelector(false);
    } catch (error) {
      console.error('Error trimming PDF:', error);
      addLog('SYSTEM: Error trimming PDF. Please try again.', 'system');
    }
  };

  const downloadStepResult = (step: StepResult) => {
    const blob = new Blob([step.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${step.id}_result.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addLog(`SYSTEM: Downloaded ${step.name} results.`, 'system');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white">
      {/* Sidebar */}
      <aside className="sleek-sidebar">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">Reviewer</h1>
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest mt-1">Agentic Suite</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="sleek-sidebar-title">Documents</div>
            <button 
              className="sleek-btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} /> Upload PDF
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf" 
              onChange={handleFileUpload} 
            />
          </div>

          <div>
            <div className="sleek-sidebar-title">Configuration</div>
            <button 
              className="sleek-btn-secondary"
              onClick={() => setShowConfig(true)}
            >
              <Settings size={16} /> Workflow Settings
            </button>
          </div>

          <div>
            <div className="sleek-sidebar-title">Export</div>
            <div className="space-y-2">
              <button className="sleek-btn-secondary text-xs py-2">
                <Download size={14} /> Review Memo (DOCX)
              </button>
              <button className="sleek-btn-secondary text-xs py-2">
                <Download size={14} /> Skill.md
              </button>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-gray-100">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl">
            <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
              <Globe size={16} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold">Taiwan TFDA</p>
              <p className="text-[10px] text-gray-500">Region Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="sleek-main-content">
        {/* Header */}
        <header className="sleek-header">
          <div className="flex items-center gap-6">
            <div className="flex gap-2">
              <div className="sleek-pill active">v2.5.0 Stable</div>
              <div className="sleek-pill">FDA Grounded</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isExecuting && (
              <button 
                className="sleek-btn-danger"
                onClick={handleStop}
              >
                <Square size={14} fill="currentColor" /> Stop Agent
              </button>
            )}
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                  <img src={`https://picsum.photos/seed/user${i}/32/32`} alt="user" referrerPolicy="no-referrer" />
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="sleek-tab-nav">
          <div 
            className={`sleek-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <div className="flex items-center gap-2"><Layers size={16} /> Pipeline Overview</div>
          </div>
          <div 
            className={`sleek-tab ${activeTab === 'intelligence' ? 'active' : ''}`}
            onClick={() => setActiveTab('intelligence')}
          >
            <div className="flex items-center gap-2"><Sparkles size={16} /> 510(k) Intelligence</div>
          </div>
          <div 
            className={`sleek-tab ${activeTab === 'skill' ? 'active' : ''}`}
            onClick={() => setActiveTab('skill')}
          >
            <div className="flex items-center gap-2"><Cpu size={16} /> Skill Creator</div>
          </div>
          <div 
            className={`sleek-tab ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
          >
            <div className="flex items-center gap-2"><History size={16} /> Audit Logs</div>
          </div>
        </nav>

        {/* Stats Grid */}
        <div className="sleek-stat-grid">
          <div className="sleek-stat-card">
            <span className="sleek-stat-label">Review Progress</span>
            <span className="sleek-stat-value">72%</span>
            <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2">
              <div className="h-full bg-blue-500 rounded-full w-[72%]"></div>
            </div>
          </div>
          <div className="sleek-stat-card">
            <span className="sleek-stat-label">Entities Found</span>
            <span className="sleek-stat-value">142</span>
          </div>
          <div className="sleek-stat-card">
            <span className="sleek-stat-label">Risk Level</span>
            <span className="sleek-stat-value text-orange-500">Moderate</span>
          </div>
          <div className="sleek-stat-card">
            <span className="sleek-stat-label">Model Latency</span>
            <span className="sleek-stat-value">1.2s</span>
          </div>
        </div>

        {/* Workspace Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            {activeTab === 'intelligence' && (
              <motion.div 
                key="intelligence"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="sleek-grid"
              >
                <div className="sleek-pane">
                  <div className="sleek-pane-header">
                    <h3 className="font-bold text-sm">Submission Source</h3>
                    <div className="flex gap-2">
                      <button className="sleek-magic-btn" onClick={() => handleMagic('Translate')}>🪄 Translate</button>
                      <button className="sleek-magic-btn" onClick={() => handleMagic('Summarize')}>🪄 Summarize</button>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col gap-4">
                    <textarea 
                      className="flex-1 sleek-input resize-none font-mono text-xs leading-relaxed"
                      value={markdown}
                      onChange={(e) => setMarkdown(e.target.value)}
                    />
                  </div>
                </div>

                <div className="sleek-pane">
                  <div className="sleek-pane-header">
                    <h3 className="font-bold text-sm">Step-by-Step Intelligence</h3>
                    <button className="text-xs text-blue-600 font-medium">Export All</button>
                  </div>
                  <div className="p-6 overflow-y-auto space-y-4">
                    {stepResults.map((step) => (
                      <div 
                        key={step.id} 
                        className={`sleek-step-item ${activeStepId === step.id ? 'active' : ''}`}
                        onClick={() => setActiveStepId(activeStepId === step.id ? null : step.id)}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-xs">{step.name}</h4>
                            {step.status === 'complete' ? (
                              <CheckCircle2 size={14} className="text-green-500" />
                            ) : step.status === 'pending' ? (
                              <div className="w-3 h-3 rounded-full border-2 border-orange-400 border-t-transparent animate-spin" />
                            ) : (
                              <AlertCircle size={14} className="text-red-500" />
                            )}
                          </div>
                          <p className="text-[10px] text-gray-500">{step.status === 'complete' ? `Completed at ${step.timestamp}` : 'Awaiting execution...'}</p>
                          
                          <AnimatePresence>
                            {activeStepId === step.id && step.status === 'complete' && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden mt-3"
                              >
                                <div className="p-3 bg-gray-100 rounded-xl text-[11px] font-mono whitespace-pre-wrap">
                                  {step.content}
                                </div>
                                <div className="flex gap-2 mt-3">
                                  <button 
                                    className="sleek-magic-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      downloadStepResult(step);
                                    }}
                                  >
                                    <Download size={12} /> Download Result
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <ChevronRight size={16} className={`text-gray-300 transition-transform ${activeStepId === step.id ? 'rotate-90' : ''}`} />
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-8 flex-1 overflow-y-auto"
              >
                <div className="max-w-4xl mx-auto space-y-8">
                  <h2 className="text-2xl font-bold">Pipeline Architecture</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { title: 'Ingestion', icon: <Upload />, desc: 'PDF/MD normalization & OCR' },
                      { title: 'Analysis', icon: <Search />, desc: 'FDA Guidance cross-referencing' },
                      { title: 'Synthesis', icon: <Sparkles />, desc: 'Review memo generation' },
                    ].map((step, i) => (
                      <div key={i} className="sleek-card flex flex-col items-center text-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                          {step.icon}
                        </div>
                        <h3 className="font-bold">{step.title}</h3>
                        <p className="text-xs text-gray-500">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="sleek-card">
                    <h3 className="font-bold mb-4">Agentic Workflow Status</h3>
                    <div className="space-y-6">
                      {stepResults.map((step, i) => (
                        <div key={step.id} className="flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step.status === 'complete' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between mb-1">
                              <span className="text-xs font-bold">{step.name}</span>
                              <span className="text-[10px] text-gray-400 uppercase">{step.status}</span>
                            </div>
                            <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-full bg-green-500 transition-all duration-1000 ${step.status === 'complete' ? 'w-full' : 'w-0'}`}></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'skill' && (
              <motion.div 
                key="skill"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-8 flex-1 overflow-y-auto"
              >
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Skill Creator Agent</h2>
                    <button className="sleek-btn-primary w-auto px-6">Generate Skill.md</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="sleek-pane">
                      <div className="sleek-pane-header"><span className="font-bold text-xs">System Prompt</span></div>
                      <textarea 
                        className="p-4 flex-1 sleek-input border-none bg-transparent font-mono text-xs leading-relaxed"
                        defaultValue="You are a specialized Medical Device Reviewer agent. Your core logic is based on ISO 14971 and FDA 510(k) guidance..."
                      />
                    </div>
                    <div className="space-y-6">
                      <div className="sleek-card">
                        <h3 className="font-bold text-sm mb-4">WOW Features Integration</h3>
                        <div className="space-y-3">
                          {['SE Argument Generator', 'Clinical Evidence Scorer', 'Timeline Predictor'].map((feat, i) => (
                            <label key={i} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                              <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                              <span className="text-xs font-medium">{feat}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="sleek-card bg-gray-900 text-white border-none">
                        <h3 className="font-bold text-sm mb-2 flex items-center gap-2"><Terminal size={14} /> Preview</h3>
                        <pre className="text-[10px] font-mono text-gray-400 overflow-x-auto">
{`# skill.md
name: MedicalReviewer
description: Agentic reviewer for FDA 510(k)
features:
  - se_argument_generator
  - clinical_scorer
  - timeline_predictor`}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'logs' && (
              <motion.div 
                key="logs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-8 flex-1 overflow-y-auto"
              >
                <div className="max-w-4xl mx-auto space-y-4">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">Audit Logs</h2>
                    <button className="text-xs text-gray-500 hover:text-gray-800" onClick={() => setLogs([])}>Clear Logs</button>
                  </div>
                  <div className="space-y-2">
                    {logs.map((log, i) => (
                      <div key={i} className="flex gap-4 p-3 border-b border-gray-50 items-start">
                        <span className="text-[10px] font-mono text-gray-400 mt-0.5">[{log.timestamp}]</span>
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          log.type === 'system' ? 'bg-gray-100 text-gray-600' :
                          log.type === 'agent' ? 'bg-blue-100 text-blue-600' :
                          log.type === 'llm' ? 'bg-purple-100 text-purple-600' :
                          'bg-green-100 text-green-600'
                        }`}>
                          {log.type}
                        </span>
                        <p className="text-xs text-gray-700 leading-relaxed">{log.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Log Area Footer */}
        <div className="sleek-log-container">
          {logs.slice(-5).map((log, index) => (
            <div key={index} className="mb-1">
              <span className="text-gray-500">[{log.timestamp}]</span>{' '}
              <span className={log.type === 'magic' ? 'text-green-400' : 'text-blue-400'}>
                {log.type.toUpperCase()}:
              </span>{' '}
              {log.message}
            </div>
          ))}
          <div ref={logEndRef} />
        </div>
      </main>

      {/* Page Selector Modal */}
      <AnimatePresence>
        {showPageSelector && (
          <div className="sleek-modal-overlay" onClick={() => setShowPageSelector(false)}>
            <motion.div 
              className="sleek-modal"
              onClick={e => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold">Select Pages for OCR</h2>
                  <p className="text-xs text-gray-500 mt-1">{currentFile?.name}</p>
                </div>
                <button onClick={() => setShowPageSelector(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-8">
                <div className="sleek-page-grid">
                  {Array.from({ length: 24 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`sleek-page-item ${selectedPages.includes(i + 1) ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedPages(prev => 
                          prev.includes(i + 1) ? prev.filter(p => p !== i + 1) : [...prev, i + 1]
                        );
                      }}
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-8 bg-gray-50 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500">{selectedPages.length} pages selected</span>
                <div className="flex gap-4">
                  <button className="sleek-btn-secondary w-auto px-6" onClick={() => setSelectedPages([])}>Clear</button>
                  <button className="sleek-btn-secondary w-auto px-6" onClick={handleTrimPDF} disabled={selectedPages.length === 0}>Trim & Download</button>
                  <button className="sleek-btn-primary w-auto px-6" onClick={startOCR} disabled={selectedPages.length === 0}>Start OCR</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Config Modal */}
      <AnimatePresence>
        {showConfig && (
          <div className="sleek-modal-overlay" onClick={() => setShowConfig(false)}>
            <motion.div 
              className="sleek-modal"
              onClick={e => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold">Workflow Configuration</h2>
                <button onClick={() => setShowConfig(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                {/* Intelligence Module Settings */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest">Intelligence Module</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Model</label>
                      <select 
                        className="sleek-select"
                        value={llmConfig.model}
                        onChange={e => setLlmConfig({...llmConfig, model: e.target.value})}
                      >
                        <option>Gemini 2.5 Flash</option>
                        <option>Gemini 3 Flash Preview</option>
                        <option>Gemini 3.1 Flash Lite Preview</option>
                        <option>GPT-4o Medical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Temperature</label>
                      <input 
                        type="range" min="0" max="1" step="0.1" 
                        className="w-full h-1.5 bg-gray-100 rounded-full appearance-none cursor-pointer accent-blue-600 mt-3"
                        value={llmConfig.temperature}
                        onChange={e => setLlmConfig({...llmConfig, temperature: parseFloat(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">System Prompt</label>
                    <textarea 
                      className="sleek-input h-24 resize-none"
                      value={llmConfig.prompt}
                      onChange={e => setLlmConfig({...llmConfig, prompt: e.target.value})}
                    />
                  </div>
                </div>

                {/* Agentic Workflow Settings */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <h3 className="text-xs font-bold text-purple-600 uppercase tracking-widest">Agentic Workflow</h3>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Orchestrator Model</label>
                    <select 
                      className="sleek-select"
                      value={llmConfig.workflowModel}
                      onChange={e => setLlmConfig({...llmConfig, workflowModel: e.target.value})}
                    >
                      <option>Gemini 2.5 Flash</option>
                      <option>Gemini 3 Flash Preview</option>
                      <option>Gemini 3.1 Flash Lite Preview</option>
                      <option>GPT-4o</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Workflow Orchestration Prompt</label>
                    <textarea 
                      className="sleek-input h-24 resize-none"
                      value={llmConfig.workflowPrompt}
                      onChange={e => setLlmConfig({...llmConfig, workflowPrompt: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              <div className="p-8 bg-gray-50 flex justify-end gap-4">
                <button className="sleek-btn-secondary w-auto px-8" onClick={() => setShowConfig(false)}>Cancel</button>
                <button className="sleek-btn-primary w-auto px-8" onClick={() => setShowConfig(false)}>Apply Settings</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* WOW Success Effect */}
      <AnimatePresence>
        {showWow && (
          <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center">
            <motion.div 
              className="wow-success-card"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.2, opacity: 0 }}
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-2">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Analysis Complete!</h2>
              <p className="text-gray-500 text-center">Regulatory intelligence has been synthesized successfully.</p>
              <div className="flex gap-2 mt-2">
                {[1, 2, 3].map(i => (
                  <motion.div 
                    key={i}
                    className="w-2 h-2 bg-green-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
            
            {/* Confetti particles */}
            {Array.from({ length: 50 }).map((_, i) => (
              <motion.div
                key={i}
                className="confetti-particle"
                style={{
                  backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i % 5],
                  left: `${Math.random() * 100}vw`,
                  top: '100vh',
                }}
                animate={{
                  top: '-10vh',
                  left: `${(Math.random() - 0.5) * 20 + 50}vw`,
                  rotate: 360,
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  ease: "easeOut",
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Stopped Indicator */}
      <AnimatePresence>
        {isStopped && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 z-50"
          >
            <AlertCircle size={20} />
            <span className="font-bold text-sm">Execution Terminated</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
