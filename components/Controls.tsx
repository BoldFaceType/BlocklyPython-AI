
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
  PlayIcon,
  BookOpenIcon
} from './Icons';

interface ControlsProps {
  isCodeVisible: boolean;
  onToggleCodeView: () => void;
  onCycleTheme: () => void;
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClearWorkspace: () => void;
  onResetProgress: () => void;
  themeName: string;
  onExplainCode: () => void;
  onCritiqueCode: () => void;
  onRunCode: () => void;
  onOpenLessons: () => void;
  isLoadingAi: boolean;
  isExecuting: boolean;
  isPyodideReady: boolean;
  isConfirmingClear: boolean;
}

const ControlButton = ({ children, onClick, className, disabled, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode, className?: string }) => {
    const baseClasses = "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-[var(--surface)] text-[var(--text-color)] hover:bg-[var(--surface-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap";
    return (
        <button onClick={onClick} className={`${baseClasses} ${className || ''}`} disabled={disabled} {...props}>
            {children}
        </button>
    );
};

export const Controls: React.FC<ControlsProps> = ({
  isCodeVisible, onToggleCodeView, onCycleTheme, onExport, onImport, onClearWorkspace, onResetProgress, themeName, onExplainCode, onCritiqueCode, onRunCode, onOpenLessons, isLoadingAi, isExecuting, isPyodideReady, isConfirmingClear,
}) => {
    const importInputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-wrap items-center gap-2 p-2 bg-[var(--toolbox-bg)] border-b border-[var(--border-color)] shadow-md z-40">
      <div className="flex items-center mr-4">
        <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-lg flex items-center justify-center text-white mr-2 shadow-lg font-black tracking-normal text-sm">AI</div>
        <h1 className="text-lg font-bold text-[var(--text-color)] hidden sm:block tracking-tight">Architect Lab</h1>
      </div>

      <ControlButton onClick={onRunCode} disabled={isExecuting || !isPyodideReady} className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-900/20">
        {isExecuting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <PlayIcon className="w-4 h-4 fill-current" />}
        Run
      </ControlButton>

      <ControlButton onClick={onOpenLessons} className="text-sky-400"><BookOpenIcon className="w-4 h-4" />Pathways</ControlButton>
      <ControlButton onClick={onToggleCodeView} title={isCodeVisible ? "Switch to block editor" : "Switch to generated Python code"}>{isCodeVisible ? <><BlocksIcon className="w-4 h-4" />Blocks</> : <><CodeIcon className="w-4 h-4" />Code</>}</ControlButton>
      
      <div className="flex-grow"></div>

      <div className="flex items-center gap-2">
        <ControlButton onClick={onCritiqueCode} disabled={isLoadingAi} className="bg-purple-600/20 text-purple-400 border border-purple-400/30 hover:bg-purple-600/40">
           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
           Architect Critique
        </ControlButton>
        
        <ControlButton onClick={onExplainCode} disabled={isLoadingAi} className="text-indigo-400 border border-indigo-400/30">
          <AiIcon className="w-4 h-4"/>Logic Insight
        </ControlButton>
        
        <div className="w-px h-6 bg-[var(--border-color)] mx-2" />
        
        <ControlButton onClick={onExport} title="Save project to a .json file"><ExportIcon className="w-4 h-4" /><span className="hidden lg:inline">Save</span></ControlButton>
        <ControlButton onClick={() => importInputRef.current?.click()} title="Load project from a .json file"><ImportIcon className="w-4 h-4" /><span className="hidden lg:inline">Load</span></ControlButton>
        <input type="file" accept=".json" ref={importInputRef} onChange={onImport} className="hidden" />
        <ControlButton onClick={onCycleTheme} title={`Theme: ${themeName} (click for next)`}><ThemeIcon className="w-4 h-4"/><span className="hidden lg:inline">Theme</span></ControlButton>
        <ControlButton onClick={onClearWorkspace} title="Remove all blocks from the workspace (lesson progress is kept)"><ClearIcon className="w-4 h-4"/><span className="hidden lg:inline">Clear</span></ControlButton>

        <div className="w-px h-6 bg-[var(--border-color)] mx-2" />

        <ControlButton onClick={onResetProgress} className="text-red-400 hover:bg-red-500/10" title="Reset all lesson progress and skill points">Reset progress</ControlButton>
      </div>
    </div>
  );
};
