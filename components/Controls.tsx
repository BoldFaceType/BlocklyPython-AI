
import React, { useRef } from 'react';
import { Theme } from '../types';
import { 
  CodeIcon, 
  BlocksIcon, 
  ThemeIcon, 
  ExportIcon, 
  ImportIcon, 
  ClearIcon, 
  AiIcon, 
  PlayIcon 
} from './Icons';

interface ControlsProps {
  isCodeVisible: boolean;
  onToggleCodeView: () => void;
  onCycleTheme: () => void;
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClearAll: () => void;
  onExplainCode: () => void;
  onRunCode: () => void;
  isLoadingAi: boolean;
  isExecuting: boolean;
  isPyodideReady: boolean;
  isConfirmingClear: boolean;
}

const ControlButton = ({ children, onClick, className, disabled, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode, className?: string }) => {
    const baseClasses = "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-white/10 text-[var(--text-color)] hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
    
    return (
        <button
            onClick={onClick}
            className={`${baseClasses} ${className || ''}`}
            disabled={disabled}
            {...props}
        >
            {children}
        </button>
    );
};


export const Controls: React.FC<ControlsProps> = ({
  isCodeVisible,
  onToggleCodeView,
  onCycleTheme,
  onExport,
  onImport,
  onClearAll,
  onExplainCode,
  onRunCode,
  isLoadingAi,
  isExecuting,
  isPyodideReady,
  isConfirmingClear,
}) => {
    const importInputRef = useRef<HTMLInputElement>(null);

    const handleImportClick = () => {
        importInputRef.current?.click();
    };

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 bg-[var(--toolbox-bg)] border-b border-[var(--border-color)] shadow-md z-40">
      <div className="flex items-center mr-4">
        <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center text-white mr-2 shadow-sm">
           <CodeIcon className="w-5 h-5" />
        </div>
        <h1 className="text-lg font-bold text-[var(--text-color)] hidden sm:block">BlocklyPython AI</h1>
      </div>

      <div className="h-6 w-px bg-[var(--border-color)] mx-1"></div>

      <ControlButton 
        onClick={onRunCode} 
        disabled={isExecuting || !isPyodideReady}
        className="bg-green-600 hover:bg-green-700 text-white border-b-4 border-green-800 active:border-b-0 active:translate-y-px"
      >
        {isExecuting ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
        ) : (
          <PlayIcon className="w-4 h-4 fill-current" />
        )}
        {!isPyodideReady ? 'Loading Runtime...' : 'Run'}
      </ControlButton>

      <ControlButton onClick={onToggleCodeView}>
        {isCodeVisible ? <BlocksIcon className="w-4 h-4" /> : <CodeIcon className="w-4 h-4" />}
        {isCodeVisible ? 'Blocks' : 'Code'}
      </ControlButton>
      
      <ControlButton onClick={onCycleTheme} title="Change Theme">
        <ThemeIcon className="w-4 h-4"/>
      </ControlButton>

      <div className="flex-grow"></div>

      <div className="flex items-center gap-2">
        <ControlButton onClick={onExplainCode} disabled={isLoadingAi} className="text-sky-400 border border-sky-400/30">
          <AiIcon className="w-4 h-4"/>
          {isLoadingAi ? 'Thinking...' : 'Explain'}
        </ControlButton>
        
        <ControlButton onClick={onExport} title="Save Project"><ExportIcon className="w-4 h-4" /></ControlButton>
        <ControlButton onClick={handleImportClick} title="Load Project"><ImportIcon className="w-4 h-4" /></ControlButton>
        <input type="file" accept=".json" ref={importInputRef} onChange={onImport} className="hidden" />
        
        <ControlButton 
          onClick={onClearAll} 
          className={isConfirmingClear 
              ? "bg-red-700 text-white hover:bg-red-800" 
              : "text-red-400 hover:text-red-500 hover:bg-red-500/10"
          }
          >
          <ClearIcon className="w-4 h-4"/>
          {isConfirmingClear ? 'Confirm?' : ''}
        </ControlButton>
      </div>
    </div>
  );
};
