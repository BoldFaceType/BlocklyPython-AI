
import React, { useRef, useEffect } from 'react';
import { TerminalIcon, ClearIcon, CloseIcon } from './Icons';

interface OutputConsoleProps {
  output: string;
  error?: string;
  isOpen: boolean;
  onClose: () => void;
  onClear: () => void;
  isExecuting: boolean;
}

export const OutputConsole: React.FC<OutputConsoleProps> = ({ 
  output, 
  error, 
  isOpen, 
  onClose, 
  onClear,
  isExecuting 
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output, error]);

  if (!isOpen) return null;

  return (
    <div className="h-64 border-t border-[var(--border-color)] bg-[var(--terminal-bg)] flex flex-col z-30 shadow-2xl">
      <div className="flex items-center justify-between px-4 py-2 bg-black/20 border-b border-white/5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/50">
          <TerminalIcon className="w-4 h-4" />
          <span>Output Console</span>
          {isExecuting && <span className="ml-2 animate-pulse text-green-400">● Running...</span>}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onClear}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-white/60 hover:text-white"
            title="Clear Console"
          >
            <ClearIcon className="w-4 h-4" />
          </button>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-white/60 hover:text-white"
            title="Close Console"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div 
        ref={scrollRef}
        className="flex-1 p-4 font-mono text-sm terminal-scroll overflow-y-auto"
      >
        {output && (
          <pre className="text-white/90 whitespace-pre-wrap">{output}</pre>
        )}
        {error && (
          <pre className="text-red-400 mt-2 whitespace-pre-wrap font-bold">{error}</pre>
        )}
        {!output && !error && !isExecuting && (
          <span className="text-white/20 italic">No output to display. Run code to see results.</span>
        )}
      </div>
    </div>
  );
};
