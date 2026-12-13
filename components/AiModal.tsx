
import React, { useEffect } from 'react';
import { CloseIcon } from './Icons';

interface AiModalProps {
  isOpen: boolean;
  onClose: () => void;
  explanation: string;
  isLoading: boolean;
  title?: string;
}

export const AiModal: React.FC<AiModalProps> = ({ isOpen, onClose, explanation, isLoading, title = "AI Assistant" }) => {
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!isOpen) return null;

    const formattedContent = explanation
        .replace(/### (.*?)\n/g, '<h3 class="text-lg font-bold text-purple-400 mt-4 mb-2">$1</h3>')
        .replace(/Logic Score: (\d+)\/100/g, '<div class="bg-purple-500/20 p-4 rounded-xl border border-purple-500/40 text-2xl font-black text-center text-purple-300 my-4 shadow-xl">Logic Verification Score: $1/100</div>')
        .replace(/```python\n([\s\S]*?)```/g, '<pre class="bg-black/50 text-sky-300 p-4 rounded-md my-4 font-mono text-sm overflow-x-auto border border-white/5"><code>$1</code></pre>')
        .replace(/\n\n/g, '<br/>')
        .replace(/- (.*?)\n/g, '<li class="ml-4 mb-1 opacity-80 text-sm">$1</li>');

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-[var(--toolbox-bg)] text-[var(--text-color)] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col border border-[var(--border-color)] animate-pop-in" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)] bg-[var(--surface)] rounded-t-2xl">
                    <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        </div>
                        {title}
                    </h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--surface-hover)] transition-colors border border-[var(--border-color)]"><CloseIcon className="w-6 h-6" /></button>
                </div>
                <div className="p-8 overflow-y-auto terminal-scroll bg-black/5">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-4">
                            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-sm font-bold uppercase tracking-widest animate-pulse opacity-50">Reviewing architecture against 2026 standards...</p>
                        </div>
                    ) : (
                         <div className="max-w-none opacity-90 leading-relaxed" dangerouslySetInnerHTML={{ __html: formattedContent }} />
                    )}
                </div>
                <div className="p-4 border-t border-[var(--border-color)] bg-[var(--surface)] text-[10px] font-bold uppercase tracking-[0.2em] text-center opacity-30">AI Architect v2.1 • Verification Engine</div>
            </div>
        </div>
    );
}
