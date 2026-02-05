
import React, { useState, useEffect } from 'react';
import { Lesson } from '../types';
import { CloseIcon } from './Icons';

interface LessonOverlayProps {
  lesson: Lesson;
  isCompleted: boolean;
  actualBlockCount: number;
  onQuit: () => void;
}

const SuccessBadge = ({ actual, target }: { actual: number, target: number }) => {
    const isOptimal = actual <= target;
    return (
        <div className="flex flex-col items-center justify-center animate-pop-in mb-4">
            <div className="relative animate-shimmer">
                <svg width="80" height="80" viewBox="0 0 100 100" className="drop-shadow-lg">
                    <circle cx="50" cy="50" r="45" fill="url(#goldGradient)" stroke="#F59E0B" strokeWidth="2" />
                    <path d="M50 25 L58 42 L77 42 L62 55 L68 73 L50 62 L32 73 L38 55 L23 42 L42 42 Z" fill="white" />
                    <defs>
                        <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" style={{ stopColor: '#FDE68A', stopOpacity: 1 }} />
                            <stop offset="100%" style={{ stopColor: '#F59E0B', stopOpacity: 1 }} />
                        </linearGradient>
                    </defs>
                </svg>
                <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1 border-2 border-white">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>
            </div>
            <div className="mt-2 text-center">
                <p className="text-[10px] font-bold text-sky-400 uppercase tracking-widest">Efficiency</p>
                <p className="text-xs font-mono">
                    {actual} / {target} Blocks {isOptimal ? '✨' : '🧐'}
                </p>
            </div>
        </div>
    );
};

export const LessonOverlay: React.FC<LessonOverlayProps> = ({ lesson, isCompleted, actualBlockCount, onQuit }) => {
  const [showHint, setShowHint] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [quizState, setQuizState] = useState<'none' | 'active' | 'solved' | 'wrong'>('none');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // If the lesson is just completed and has a quiz, show the quiz first
  useEffect(() => {
    if (isCompleted && lesson.quiz && quizState === 'none') {
        setQuizState('active');
    }
  }, [isCompleted, lesson.quiz, quizState]);

  const handleQuizSubmit = (idx: number) => {
    setSelectedOption(idx);
    if (idx === lesson.quiz?.correctIndex) {
        setQuizState('solved');
    } else {
        setQuizState('wrong');
    }
  };

  if (isMinimized) {
    return (
      <button 
        onClick={() => setIsMinimized(false)}
        className={`fixed top-20 right-4 ${isCompleted ? 'bg-green-600' : 'bg-sky-600'} text-white px-4 py-2 rounded-full shadow-lg z-30 font-bold text-xs animate-bounce`}
      >
        {isCompleted ? 'Lesson Complete! ✅' : 'Show Objective 📘'}
      </button>
    );
  }

  return (
    <div className="fixed top-20 right-4 w-72 bg-[var(--toolbox-bg)]/95 backdrop-blur-md border border-[var(--border-color)] rounded-xl shadow-2xl z-30 flex flex-col overflow-hidden max-h-[85vh]">
      <div className={`${isCompleted ? 'bg-green-600/20 border-green-600/30' : 'bg-sky-600/20 border-sky-600/30'} px-4 py-2 flex justify-between items-center border-b`}>
        <span className={`text-[10px] font-bold uppercase tracking-widest ${isCompleted ? 'text-green-400' : 'text-sky-400'}`}>
            {quizState === 'active' ? 'Knowledge Check 🧠' : isCompleted ? 'Success!' : 'Current Lesson'}
        </span>
        <div className="flex gap-2">
            <button onClick={() => setIsMinimized(true)} className="hover:text-white transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            <button onClick={onQuit} className="hover:text-red-400 transition-colors">
                <CloseIcon className="w-4 h-4" />
            </button>
        </div>
      </div>
      
      <div className="p-4 overflow-y-auto terminal-scroll">
        
        {/* QUIZ STEP (Active Recall) */}
        {quizState === 'active' || quizState === 'wrong' || quizState === 'solved' ? (
            <div className="animate-pop-in">
                <p className="text-sm font-bold mb-3">{lesson.quiz?.question}</p>
                <div className="space-y-2 mb-4">
                    {lesson.quiz?.options.map((opt, idx) => (
                        <button 
                            key={idx}
                            disabled={quizState === 'solved'}
                            onClick={() => handleQuizSubmit(idx)}
                            className={`w-full text-left p-3 rounded-lg text-xs transition-all border ${
                                selectedOption === idx 
                                ? (idx === lesson.quiz?.correctIndex ? 'bg-green-500/20 border-green-500 text-green-300' : 'bg-red-500/20 border-red-500 text-red-300') 
                                : 'bg-black/20 border-white/10 hover:border-sky-500/50'
                            }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
                {quizState === 'wrong' && <p className="text-[10px] text-red-400 mb-4 font-bold">Try again! Remember what you just built.</p>}
                {quizState === 'solved' && (
                    <div className="bg-green-500/10 border border-green-500/30 p-3 rounded-lg mb-4">
                        <p className="text-[11px] text-green-200 leading-tight">
                            <strong>Correct!</strong> {lesson.quiz?.explanation}
                        </p>
                    </div>
                )}
                
                {quizState === 'solved' && (
                     <button 
                        onClick={() => setQuizState('none')} // Progress to final screen
                        className="w-full py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-bold shadow-lg shadow-green-500/20"
                    >
                        See Final Results
                    </button>
                )}
            </div>
        ) : (
            <>
                {isCompleted && <SuccessBadge actual={actualBlockCount} target={lesson.metrics.targetBlockCount} />}
                
                <h4 className="font-bold text-lg mb-1">{lesson.title}</h4>
                <div className={`h-1 w-12 ${isCompleted ? 'bg-green-500' : 'bg-sky-500'} rounded-full mb-3`}></div>
                
                <p className="text-sm font-semibold mb-2 opacity-90 flex items-center gap-2">
                    Objective:
                    {isCompleted && <span className="text-green-400 text-xs font-bold">DONE!</span>}
                </p>
                <p className={`text-sm mb-4 p-2 rounded border-l-2 ${isCompleted ? 'bg-green-500/10 border-green-500 text-green-200 line-through opacity-60' : 'bg-black/10 border-sky-500 text-[var(--text-color)]/80'}`}>
                    {lesson.objective}
                </p>

                {isCompleted ? (
                    <div className="mb-4">
                        <p className="text-[10px] font-bold text-sky-400 uppercase tracking-widest mb-2">Elaboration Prompt</p>
                        <p className="text-[11px] opacity-70 italic mb-2">Reflect to remember:</p>
                        <textarea 
                            className="w-full bg-black/20 border border-white/10 rounded p-2 text-[11px] h-16 focus:outline-none focus:border-sky-500/50 text-white/80"
                            placeholder="Why does this work? (Optional reflection)"
                        />
                        <div className="mt-4 bg-green-500/10 border border-green-500/30 p-2 rounded text-[11px] text-green-200 italic">
                            Teacher Tip: {lesson.pedagogy.commonPitfalls?.[0] || 'Great work optimizing your logic!'}
                        </div>
                    </div>
                ) : (
                    <>
                         <div className="mb-4">
                            <p className="text-[10px] font-bold text-sky-400 uppercase tracking-widest mb-1">Learning Goals</p>
                            <ul className="text-[11px] opacity-70 space-y-1">
                                {lesson.pedagogy.learningOutcomes.map((goal, idx) => (
                                    <li key={idx} className="flex gap-2">
                                        <span className="text-sky-500">•</span>
                                        {goal}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {showHint ? (
                        <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg mb-4 text-xs italic text-amber-200">
                            <strong>Hint:</strong> {lesson.hint}
                        </div>
                        ) : (
                        <button 
                            onClick={() => setShowHint(true)}
                            className="text-xs text-sky-400 hover:text-sky-300 font-bold mb-4 flex items-center gap-1"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            Need a hint?
                        </button>
                        )}
                    </>
                )}

                <button 
                    onClick={onQuit}
                    className={`w-full py-2 border rounded-lg text-xs font-bold transition-all ${
                        isCompleted 
                        ? 'bg-green-600 border-green-500 text-white hover:bg-green-500 shadow-lg shadow-green-500/20' 
                        : 'border-sky-500/30 hover:bg-sky-500/10 text-sky-400'
                    }`}
                >
                    {isCompleted ? 'Next Lesson' : 'Exit Lesson'}
                </button>
            </>
        )}
      </div>
    </div>
  );
};
