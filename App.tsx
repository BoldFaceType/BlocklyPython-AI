
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { WorkspaceBlock, Theme, ProjectData, Lesson, UserProgress, Skill } from './types';
import { BLOCKS, THEMES, LESSONS } from './constants';
import { Controls } from './components/Controls';
import { Toolbox } from './components/Toolbox';
import { Workspace } from './components/Workspace';
import { CodeView } from './components/CodeView';
import { AiModal } from './components/AiModal';
import { ZoomControls } from './components/ZoomControls';
import { FlowLegend } from './components/Connectors';
import { OutputConsole } from './components/OutputConsole';
import { LessonBrowser } from './components/LessonBrowser';
import { LessonOverlay } from './components/LessonOverlay';
import { explainPythonCode, critiqueLogic } from './services/geminiService';
import { initPyodide, runPythonCode } from './services/pyodideService';
import confetti from 'canvas-confetti';
import { findAndRemoveBlock, findAndAddBlock, findAndUpdateBlock, findTopLevelBlocks } from './utils/blockTree';

const PROGRESS_KEY = 'architect_mastery_v2';
const countBlocks = (b: WorkspaceBlock[]): number => b.reduce((acc, curr) => 
  acc + 1 + countBlocks(Object.values(curr.inputBlocks).filter(Boolean) as WorkspaceBlock[]) + 
  countBlocks(Object.values(curr.children).flat()), 0);

const App: React.FC = () => {
  const [allBlocks, setAllBlocks] = useState<WorkspaceBlock[]>([]);
  const [theme, setTheme] = useState<Theme>('vscode-dark');
  const [generatedCode, setGeneratedCode] = useState('');
  const [uiState, setUiState] = useState({ code: false, browser: false, modal: false, console: false, zoom: 1 });
  const [execution, setExecution] = useState({ ready: false, busy: false, out: '', err: '', explaining: false, modalTitle: 'Architect Lab' });
  const [lesson, setLesson] = useState<{ active: Lesson | null, done: boolean }>({ active: null, done: false });
  const [progress, setProgress] = useState<UserProgress>({ completedLessonIds: [], lastAccessed: {}, skillPoints: {} });
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(PROGRESS_KEY);
    if (saved) setProgress(JSON.parse(saved));
    initPyodide().then(() => setExecution(e => ({ ...e, ready: true })));
  }, []);

  useEffect(() => localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)), [progress]);
  useEffect(() => { document.body.className = `theme-${theme}`; }, [theme]);

  const genCodeRecursive = useCallback((bl: WorkspaceBlock, ind: string): string => {
    const def = BLOCKS[bl.type];
    if (!def) return '';
    let line = def.template;
    def.inputs.forEach(i => {
        const nested = bl.inputBlocks[i.name];
        line = line.replace(`{${i.name}}`, nested ? genCodeRecursive(nested, '') : (bl.inputValues[i.name] || i.placeholder || ''));
    });
    def.nestableAreas?.forEach(a => {
        const kids = bl.children[a.name] || [];
        line = line.replace(`{${a.name}}`, kids.length ? kids.map(k => genCodeRecursive(k, ind + '  ')).join('\n') : ind + '  pass');
    });
    return ind + line;
  }, []);

  useEffect(() => {
    const top = findTopLevelBlocks(allBlocks);
    setGeneratedCode(top.length ? top.sort((a,b) => (a.y||0)-(b.y||0)).map(b => genCodeRecursive(b, '')).join('\n') : '# Logic Workspace Empty\n# Drag blocks to begin building.');
  }, [allBlocks, genCodeRecursive]);

  const onComplete = useCallback(() => {
    if (!lesson.active || lesson.done) return;
    setLesson(l => ({ ...l, done: true }));
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    setProgress(p => ({
      ...p,
      completedLessonIds: Array.from(new Set([...p.completedLessonIds, lesson.active!.id])),
      skillPoints: lesson.active!.pedagogy.skills.reduce((acc, s) => ({ ...acc, [s]: (acc[s as Skill] || 0) + 25 }), { ...p.skillPoints }),
      lastAccessed: { ...p.lastAccessed, [lesson.active!.id]: new Date().toISOString() }
    }));
  }, [lesson]);

  const run = async () => {
    setUiState(s => ({ ...s, console: true }));
    setExecution(e => ({ ...e, busy: true, out: '', err: '' }));
    const res = await runPythonCode(generatedCode);
    setExecution(e => ({ ...e, busy: false, out: res.stdout, err: res.error || res.stderr }));
    if (lesson.active?.validation?.expectedOutput && !lesson.done && new RegExp(lesson.active.validation.expectedOutput).test(res.stdout.trim())) onComplete();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dataString = e.dataTransfer.getData('application/json');
    if (!dataString) return;
    const data = JSON.parse(dataString);
    const def = BLOCKS[data.block.type];
    let next = data.source === 'workspace' ? findAndRemoveBlock(allBlocks, data.block.id).blocks : allBlocks;
    const target = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement)?.closest('[data-droptarget]');
    
    if (target) {
      const pId = target.getAttribute('data-parent-id')!, iName = target.getAttribute('data-input-name'), aName = target.getAttribute('data-area-name');
      if (iName && def.isExpression) next = findAndAddBlock(next, data.block, { parentId: pId, inputName: iName });
      else if (aName && !def.isExpression) next = findAndAddBlock(next, data.block, { parentId: pId, areaName: aName, childIndex: parseInt(target.getAttribute('data-child-index')||'-1') });
    } else if (scrollRef.current && !def.isExpression) {
      const r = scrollRef.current.getBoundingClientRect();
      data.block.x = Math.round(((e.clientX - r.left) / uiState.zoom + scrollRef.current.scrollLeft) / 20) * 20;
      data.block.y = Math.round(((e.clientY - r.top) / uiState.zoom + scrollRef.current.scrollTop) / 20) * 20;
      next = [...next, data.block];
    }
    setAllBlocks(next);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--workspace-bg)] overflow-hidden font-sans select-none">
      <Controls 
        isCodeVisible={uiState.code} onToggleCodeView={() => setUiState(s => ({ ...s, code: !s.code }))}
        themeName={theme}
        onCycleTheme={() => setTheme(t => THEMES[(THEMES.indexOf(t)+1)%THEMES.length] as Theme)}
        onExport={() => { const blob = new Blob([JSON.stringify({ blocks: allBlocks, theme })], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `architect-lab-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url); }}
        onImport={(e) => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = (ev) => { try { const d = JSON.parse(ev.target?.result as string); setAllBlocks(d.blocks); if (d.theme) setTheme(d.theme); } catch(err) { alert('Invalid file format.'); } }; r.readAsText(f); e.target.value = ''; } }}
        onClearWorkspace={() => { if (allBlocks.length && window.confirm('Remove all blocks from the workspace? Lesson progress is kept.')) setAllBlocks([]); }}
        onResetProgress={() => { if (window.confirm('Reset ALL lesson progress and skill points? This cannot be undone. Your blocks are kept.')) { setProgress({ completedLessonIds: [], lastAccessed: {}, skillPoints: {} }); setLesson({ active: null, done: false }); localStorage.removeItem(PROGRESS_KEY); } }}
        onExplainCode={async () => { setExecution(e => ({ ...e, explaining: true, modalTitle: 'Logic Insight' })); setUiState(s => ({ ...s, modal: true })); const text = await explainPythonCode(generatedCode); setExecution(e => ({ ...e, explaining: false, out: text })); }} 
        onCritiqueCode={async () => { setExecution(e => ({ ...e, explaining: true, modalTitle: 'Architect Critique' })); setUiState(s => ({ ...s, modal: true })); const text = await critiqueLogic(generatedCode); setExecution(e => ({ ...e, explaining: false, out: text })); }}
        onRunCode={run} onOpenLessons={() => setUiState(s => ({ ...s, browser: true }))}
        isLoadingAi={execution.explaining} isExecuting={execution.busy} isPyodideReady={execution.ready} isConfirmingClear={false}
      />
      <main className="flex-1 flex overflow-hidden">
        <Toolbox onBlockClick={t => setAllBlocks(b => { const n = findTopLevelBlocks(b).length; return [...b, { id: `b_${Date.now()}`, type: t, x: 100 + (n % 5) * 40, y: 100 + n * 60, inputValues: {}, inputBlocks: {}, children: {}, validationErrors: {} }]; })} />
        {uiState.code ? <CodeView code={generatedCode} /> : (
          <div ref={scrollRef} className="flex-1 relative overflow-auto scroll-container" onDrop={handleDrop} onDragOver={e => e.preventDefault()}>
            <Workspace blocks={allBlocks} onUpdatePosition={(id, x, y) => setAllBlocks(b => findAndUpdateBlock(b, id, bl => ({ ...bl, x, y })) || b)} onUpdateValue={(id, k, v) => setAllBlocks(b => findAndUpdateBlock(b, id, bl => ({ ...bl, inputValues: { ...bl.inputValues, [k]: v } })) || b)} onDelete={id => setAllBlocks(b => findAndRemoveBlock(b, id).blocks)} onDropOnBlock={handleDrop} zoom={uiState.zoom} />
            {allBlocks.length > 0 && <FlowLegend />}
            <ZoomControls zoom={uiState.zoom} onZoomIn={() => setUiState(s => ({ ...s, zoom: Math.min(2, s.zoom + 0.1) }))} onZoomOut={() => setUiState(s => ({ ...s, zoom: Math.max(0.3, s.zoom - 0.1) }))} />
          </div>
        )}
        {lesson.active && !uiState.code && <LessonOverlay lesson={lesson.active} isCompleted={lesson.done} actualBlockCount={countBlocks(allBlocks)} onQuit={() => setLesson({ active: null, done: false })} />}
      </main>
      <OutputConsole output={execution.out} error={execution.err} isOpen={uiState.console} onClose={() => setUiState(s => ({ ...s, console: false }))} onClear={() => setExecution(e => ({ ...e, out: '', err: '' }))} isExecuting={execution.busy} />
      <AiModal isOpen={uiState.modal} onClose={() => setUiState(s => ({ ...s, modal: false }))} explanation={execution.out} isLoading={execution.explaining} title={execution.modalTitle} />
      <LessonBrowser isOpen={uiState.browser} onClose={() => setUiState(s => ({ ...s, browser: false }))} onSelectLesson={l => { setAllBlocks(l.initialBlocks); setLesson({ active: l, done: false }); setUiState(s => ({ ...s, browser: false, code: false })); }} completedLessonIds={progress.completedLessonIds} lastAccessed={progress.lastAccessed} skillPoints={progress.skillPoints} />
    </div>
  );
};

export default App;
