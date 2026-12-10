
import React from 'react';
import { Lesson, Skill } from '../types';
import { LESSONS } from '../constants';
import { CloseIcon } from './Icons';

interface LessonBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLesson: (lesson: Lesson) => void;
  completedLessonIds: string[];
  lastAccessed: { [id: string]: string };
  skillPoints: { [key in Skill]?: number };
}

export const LessonBrowser: React.FC<LessonBrowserProps> = ({ 
  isOpen, onClose, onSelectLesson, completedLessonIds, lastAccessed, skillPoints 
}) => {
  if (!isOpen) return null;

  const totalPoints = Object.values(skillPoints).reduce<number>((a, b) => a + (Number(b) || 0), 0);
  const masteryLevel = Math.floor(totalPoints / 100) + 1;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-[var(--toolbox-bg)] text-[var(--text-color)] rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col border border-white/10"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-8 border-b border-white/5 bg-white/5 rounded-t-2xl">
          <div className="flex items-center gap-6">
            <div>
              <h2 className="text-3xl font-black tracking-tight">Mastery Dashboard</h2>
              <p className="text-sm opacity-50 font-medium">Spaced Repetition & Skill Interleaving active.</p>
            </div>
            <div className="h-12 w-px bg-white/10" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">Mastery Lvl</span>
              <span className="text-2xl font-mono font-bold">{masteryLevel}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">Total XP</span>
              <span className="text-2xl font-mono font-bold">{totalPoints}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors border border-white/5">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 terminal-scroll bg-black/20">
          {LESSONS.map(lesson => {
            const isDone = completedLessonIds.includes(lesson.id);
            const lastTime = lastAccessed[lesson.id];
            const needsReview = isDone && lastTime && (Date.now() - new Date(lastTime).getTime() > 86400000); // > 24h
            
            return (
              <div 
                key={lesson.id}
                className={`group border ${isDone ? 'border-green-500/40 bg-green-500/5' : 'border-white/10 bg-white/5'} rounded-xl p-6 hover:scale-[1.02] transition-all cursor-pointer flex flex-col relative overflow-hidden`}
                onClick={() => onSelectLesson(lesson)}
              >
                {needsReview && (
                  <div className="absolute top-0 right-0 bg-amber-500 text-black text-[9px] font-black px-3 py-1 rounded-bl-lg animate-pulse shadow-lg z-20">
                    REVIEW RECOMMENDED ⏳
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4">
                  <div className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider ${
                    lesson.difficulty === 'Beginner' ? 'bg-green-500/20 text-green-400' : 'bg-purple-500/20 text-purple-400'
                  }`}>
                    {lesson.difficulty}
                  </div>
                  <span className="text-[10px] opacity-40 font-mono">ID: {lesson.id}</span>
                </div>

                <h3 className="text-xl font-bold mb-2 group-hover:text-sky-400 transition-colors leading-tight">
                    {lesson.title}
                    {isDone && !needsReview && <span className="ml-2 text-green-500">✓</span>}
                </h3>
                
                <p className="text-sm opacity-60 mb-6 flex-grow line-clamp-2 leading-relaxed">{lesson.description}</p>
                
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {lesson.pedagogy.skills.map(skill => (
                      <span key={skill} className="text-[9px] bg-sky-500/10 text-sky-300 border border-sky-500/20 px-2 py-0.5 rounded font-bold uppercase">
                          {skill}
                      </span>
                  ))}
                </div>

                <div className="w-full h-1 bg-white/5 rounded-full mb-4 overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-1000 ${isDone ? 'bg-green-500' : 'bg-sky-500/30'}`} 
                        style={{ width: isDone ? (needsReview ? '60%' : '100%') : '0%' }}
                    />
                </div>

                <button className={`w-full py-3 rounded-lg text-sm font-black transition-all border ${
                  isDone 
                    ? 'border-green-500/30 text-green-400 hover:bg-green-500/10' 
                    : 'bg-sky-600 hover:bg-sky-500 text-white shadow-xl shadow-sky-900/20'
                }`}>
                  {isDone ? 'REvisit mastery' : 'START PATHWAY'}
                </button>
              </div>
            );
          })}
        </div>
        
        <div className="p-6 border-t border-white/5 bg-white/5 flex justify-between items-center text-[10px] font-bold opacity-30 uppercase tracking-[0.2em]">
            <span>Cognitive Load: Balanced</span>
            <span>Retention Algorithm: V1.0 (24h Decay)</span>
        </div>
      </div>
    </div>
  );
};
