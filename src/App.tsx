/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  ChevronLeft, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Star, 
  BookOpen, 
  Gamepad2, 
  Info,
  ShieldCheck,
  Medal,
  Award
} from 'lucide-react';
import { levels } from './data';
import { Level, Question } from './types';

// Types for Game State
type GameState = 'intro' | 'levelSelect' | 'quiz' | 'levelSummary' | 'finalWin';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('intro');
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);

  // Function to start a level
  const startLevel = (level: Level) => {
    setCurrentLevel(level);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setGameState('quiz');
  };

  // Function to handle answer selection
  const handleAnswer = (optionIndex: number) => {
    if (showExplanation) return;
    
    setSelectedOption(optionIndex);
    if (optionIndex === currentLevel!.questions[currentQuestionIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
    setShowExplanation(true);
  };

  // Function to move to next question or end level
  const nextQuestion = () => {
    if (currentQuestionIndex < currentLevel!.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      if (!completedLevels.includes(currentLevel!.id)) {
        setCompletedLevels(prev => [...prev, currentLevel!.id]);
      }
      setGameState('levelSummary');
    }
  };

  // Main Render Logic
  return (
    <div className="min-h-screen bg-sky-50 text-slate-900 font-sans selection:bg-sky-100">
      <AnimatePresence mode="wait">
        {gameState === 'intro' && (
          <IntroScreen onStart={() => setGameState('levelSelect')} key="intro" />
        )}

        {gameState === 'levelSelect' && (
          <LevelSelectScreen 
            onSelectLevel={startLevel} 
            completedLevels={completedLevels}
            key="levelSelect" 
          />
        )}

        {gameState === 'quiz' && currentLevel && (
          <QuizScreen 
            level={currentLevel}
            currentIndex={currentQuestionIndex}
            score={score}
            selectedOption={selectedOption}
            showExplanation={showExplanation}
            onAnswer={handleAnswer}
            onNext={nextQuestion}
            onExit={() => setGameState('levelSelect')}
            key="quiz"
          />
        )}

        {gameState === 'levelSummary' && currentLevel && (
          <LevelSummaryScreen 
            level={currentLevel}
            score={score}
            onContinue={() => {
              if (completedLevels.length === levels.length) {
                setGameState('finalWin');
              } else {
                setGameState('levelSelect');
              }
            }}
            key="summary"
          />
        )}

        {gameState === 'finalWin' && (
          <FinalWinScreen onRestart={() => {
            setCompletedLevels([]);
            setGameState('levelSelect');
          }} key="finalWin" />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Screens ---

function IntroScreen({ onStart }: { onStart: () => void, key?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto px-6 py-20 flex flex-col items-center text-center justify-center min-h-screen"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8 w-24 h-24 bg-amber-400 rounded-3xl flex items-center justify-center shadow-[0_8px_0_0_rgba(180,83,9,1)] text-5xl"
      >
        🎮
      </motion.div>
      
      <motion.h1 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-6xl md:text-8xl font-black mb-6 text-sky-900 leading-tight tracking-tight"
      >
        أبطال الإعراب
        <span className="block text-sky-600 text-3xl md:text-4xl mt-2 font-bold italic">رحلة العلامات الأصلية</span>
      </motion.h1>

      <motion.p 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-xl text-sky-800/70 max-w-2xl mb-12 leading-relaxed font-bold"
      >
        هل أنت مستعد لتصبح بطلاً في النحو؟ انطلق في رحلة مشوقة عبر 3 مراحل متدرجة لتعلم وإتقان علامات الإعراب الأصلية.
      </motion.p>

      <motion.button
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8 }}
        whileHover={{ scale: 1.05, translateY: -4 }}
        whileTap={{ scale: 0.95, translateY: 4 }}
        onClick={onStart}
        className="group relative flex items-center gap-4 px-12 py-6 bg-emerald-500 text-white text-3xl font-black rounded-3xl shadow-[0_10px_0_0_rgba(6,95,70,1)] hover:bg-emerald-400 transition-all active:shadow-none"
      >
        <span>ابدأ الرحلة الآن</span>
        <Gamepad2 className="group-hover:rotate-12 transition-transform" size={32} />
      </motion.button>
    </motion.div>
  );
}

function LevelSelectScreen({ onSelectLevel, completedLevels }: { onSelectLevel: (level: Level) => void, completedLevels: number[], key?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="max-w-5xl mx-auto px-6 py-16"
    >
      <div className="text-center mb-16">
        <h2 className="text-5xl font-black mb-4 text-sky-900 leading-tight">اختر المرحلة</h2>
        <p className="text-sky-600 font-bold text-lg">أكمل كل مرحلة لفتح التحديات التالية</p>
      </div>

      <div className="grid md:grid-cols-3 gap-10">
        {levels.map((level, index) => {
          const isCompleted = completedLevels.includes(level.id);
          const isPreviousCompleted = index === 0 || completedLevels.includes(levels[index - 1].id);
          const isLocked = !isPreviousCompleted;

          return (
            <motion.div
              key={level.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={!isLocked ? { y: -10 } : {}}
              className={`relative overflow-hidden p-10 rounded-[3rem] border-4 transition-all ${
                isLocked 
                  ? 'bg-sky-100 border-sky-200 opacity-70 grayscale cursor-not-allowed' 
                  : `bg-white border-white shadow-2xl shadow-sky-200 cursor-pointer`
              }`}
              onClick={() => !isLocked && onSelectLevel(level)}
            >
              <div className="flex justify-between items-start mb-8">
                <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl ${
                  isLocked ? 'bg-sky-200 text-sky-400' : 'bg-amber-400 text-white shadow-[0_6px_0_0_rgba(180,83,9,1)]'
                }`}>
                  {index === 0 ? <BookOpen /> : index === 1 ? <ShieldCheck /> : <Trophy />}
                </div>
                {isCompleted && (
                  <div className="bg-emerald-500 text-white p-2 rounded-full shadow-lg">
                    <CheckCircle2 size={28} />
                  </div>
                )}
              </div>

              <h3 className={`text-3xl font-black mb-4 ${isLocked ? 'text-sky-400' : 'text-sky-900'}`}>
                {level.title}
              </h3>
              <p className={`text-base font-bold leading-relaxed mb-10 ${isLocked ? 'text-sky-300' : 'text-sky-600'}`}>
                {level.description}
              </p>

              {!isLocked ? (
                <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl font-black bg-sky-50 ${isCompleted ? 'text-emerald-600' : 'text-sky-600'}`}>
                  <span>{isCompleted ? 'إعادة التحدي' : 'ابدأ التحدي'}</span>
                  <ArrowRight size={20} className={isCompleted ? 'text-emerald-500' : 'text-sky-500'} />
                </div>
              ) : (
                <div className="flex items-center gap-3 font-black text-sky-400">
                  <div className="w-8 h-8 rounded-full bg-sky-200 flex items-center justify-center text-sm">🔒</div>
                  <span>المرحلة مغلقة</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

function QuizScreen({ 
  level, 
  currentIndex, 
  score, 
  selectedOption, 
  showExplanation, 
  onAnswer, 
  onNext,
  onExit
}: { 
  level: Level, 
  currentIndex: number, 
  score: number,
  selectedOption: number | null,
  showExplanation: boolean,
  onAnswer: (idx: number) => void,
  onNext: () => void,
  onExit: () => void,
  key?: string
}) {
  const question = level.questions[currentIndex];
  const progress = ((currentIndex + 1) / level.questions.length) * 100;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto px-6 py-12"
    >
      {/* Header info */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
        <button 
          onClick={onExit}
          className="flex items-center gap-3 px-5 py-2 bg-white rounded-full border-4 border-sky-100 text-sky-700 font-black hover:bg-sky-50 transition-colors shadow-sm"
        >
          <ChevronLeft size={24} />
          <span>الخروج للقائمة</span>
        </button>
        
        <div className="flex gap-6">
          <div className="bg-white px-6 py-2 rounded-full border-4 border-sky-200 flex items-center gap-3 shadow-sm">
            <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            <span className="font-black text-sky-900 truncate max-w-[200px]">{level.title}</span>
          </div>
          <div className="bg-white px-6 py-3 rounded-full border-4 border-amber-200 flex items-center gap-3 shadow-sm">
            <span className="text-amber-500 text-xl font-bold">⭐</span>
            <span className="font-black text-sky-900">{score * 100} نقطة</span>
          </div>
        </div>
      </div>

      {/* Main Container Wrapper */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
        {/* Progress sidebar desktop */}
        <div className="hidden md:flex md:col-span-2 flex-col gap-4">
          <div className="bg-emerald-500 text-white p-6 rounded-[2.5rem] shadow-[0_8px_0_0_rgba(6,95,70,1)] text-center">
            <div className="text-xs uppercase tracking-wider opacity-80 mb-2 font-black">السؤال الحالي</div>
            <div className="text-5xl font-black">{String(currentIndex + 1).padStart(2, '0')}</div>
            <div className="text-sm font-bold opacity-70">/ {level.questions.length}</div>
          </div>
          <div className="flex-1 bg-sky-100 rounded-[2.5rem] border-4 border-dashed border-sky-200 p-6 flex flex-col gap-4 items-center justify-center">
             {[...Array(3)].map((_, i) => (
                <div key={i} className="w-12 h-12 bg-white rounded-full flex items-center justify-center opacity-40 shadow-sm">🔒</div>
             ))}
             <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-2xl shadow-md border-2 border-emerald-200">👑</div>
          </div>
        </div>

        {/* Question Area */}
        <div className="md:col-span-10 lg:col-span-7 flex flex-col">
          <motion.div 
            key={currentIndex}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            className="bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl border-4 border-white relative overflow-hidden flex-1 min-h-[500px] flex flex-col"
          >
            {/* Inner Progress Bar */}
            <div className="absolute top-0 left-0 w-full h-3 bg-sky-50">
              <motion.div 
                className="h-full bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.6)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-6 mb-10">
              <span className="bg-sky-100 text-sky-700 px-5 py-2 rounded-xl text-sm font-black mb-6 inline-block">سؤال {currentIndex + 1}</span>
              <h4 className="text-3xl md:text-4xl font-black text-slate-800 leading-snug">
                {question.text}
              </h4>
            </div>

            <div className="grid gap-5 flex-1 content-start">
              {question.options.map((option, idx) => {
                const isCorrect = idx === question.correctAnswer;
                const isSelected = idx === selectedOption;
                
                let style = 'bg-slate-50 border-slate-200 hover:bg-sky-50 text-slate-700 shadow-[0_4px_0_0_rgba(226,232,240,1)] active:translate-y-[2px] active:shadow-none';
                if (showExplanation) {
                  if (isSelected && isCorrect) style = 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-[0_6px_0_0_rgba(16,185,129,1)] scale-[1.02] ring-4 ring-emerald-100';
                  else if (isCorrect) style = 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-[0_4px_0_0_rgba(16,185,129,1)]';
                  else if (isSelected) style = 'bg-rose-50 border-rose-500 text-rose-700 opacity-80';
                  else style = 'bg-slate-100 border-slate-200 opacity-40 grayscale pointer-events-none';
                }

                return (
                  <motion.button
                    key={idx}
                    onClick={() => onAnswer(idx)}
                    disabled={showExplanation}
                    className={`group flex items-center justify-between p-6 rounded-3xl border-4 text-right text-xl font-black transition-all ${style}`}
                  >
                    <span>{option}</span>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      showExplanation ? (isCorrect ? 'bg-emerald-500 text-white border-none' : (isSelected ? 'bg-rose-500 text-white border-none' : 'bg-slate-200')) : 'bg-white border-2 border-slate-200 group-hover:border-sky-300'
                    }`}>
                      {showExplanation && isCorrect && <CheckCircle2 size={24} />}
                      {showExplanation && isSelected && !isCorrect && <XCircle size={24} />}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Explanation box style for character like area */}
            <AnimatePresence>
              {showExplanation && (
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 lg:hidden"
                >
                  <div className="bg-amber-50 rounded-3xl p-6 border-4 border-amber-200 relative">
                     <div className="absolute -top-3 right-8 w-6 h-6 bg-amber-50 rotate-45 border-t-4 border-r-4 border-amber-200"></div>
                     <p className="text-amber-900 font-black leading-relaxed text-lg">
                        {question.explanation}
                     </p>
                  </div>
                  <button
                    onClick={onNext}
                    className="w-full mt-6 py-6 bg-emerald-500 text-white text-2xl font-black rounded-3xl shadow-[0_8px_0_0_rgba(6,95,70,1)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3"
                  >
                    <span>{currentIndex < level.questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}</span>
                    <ArrowRight size={28} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Sidebar Feedback desktop */}
        <div className="hidden lg:flex lg:col-span-3 flex-col">
          <div className="flex-1 bg-amber-50 rounded-[3.5rem] p-8 border-4 border-amber-200 flex flex-col items-center text-center shadow-xl">
            <div className="w-40 h-40 bg-white rounded-full mb-8 border-8 border-amber-200 overflow-hidden flex items-center justify-center text-8xl shadow-lg">
              {showExplanation ? (selectedOption === question.correctAnswer ? '🦁' : '🧐') : '🎮'}
            </div>
            
            <div className={`bg-white p-6 rounded-3xl border-4 border-amber-100 relative transition-all duration-500 ${showExplanation ? 'scale-100 opacity-100' : 'scale-95 opacity-50 blur-[2px]'}`}>
              {showExplanation && <div className="absolute -top-3 right-8 w-6 h-6 bg-white rotate-45 border-t-4 border-r-4 border-amber-100"></div>}
              <p className="text-amber-900 font-black leading-relaxed text-lg">
                {showExplanation ? question.explanation : 'اضغط على الإجابة الصحيحة للتقدم في الرحلة!'}
              </p>
            </div>

            {showExplanation && (
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.02 }}
                onClick={onNext}
                className="mt-10 w-full py-6 bg-emerald-500 text-white text-2xl font-black rounded-3xl shadow-[0_8px_0_0_rgba(6,95,70,1)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3"
              >
                <span>{currentIndex < level.questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}</span>
                <ArrowRight size={28} />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function LevelSummaryScreen({ level, score, onContinue }: { level: Level, score: number, onContinue: () => void, key?: string }) {
  const percentage = (score / level.questions.length) * 100;
  
  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="max-w-xl mx-auto px-6 py-20 text-center"
    >
      <div className="mb-12 inline-flex p-10 bg-amber-400 rounded-[2.5rem] text-white shadow-[0_10px_0_0_rgba(180,83,9,1)]">
        <Trophy size={100} />
      </div>
      
      <h2 className="text-6xl font-black mb-4 text-sky-900">أحسنت يا بطل!</h2>
      <p className="text-sky-600 mb-12 font-bold text-2xl tracking-wide">لقد أتممت بنجاح: {level.title}</p>
      
      <div className="bg-white p-12 rounded-[4rem] shadow-2xl border-4 border-white mb-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-4 bg-sky-50">
           <motion.div className="h-full bg-emerald-500" initial={{width: 0}} animate={{width: `${percentage}%`}} />
        </div>
        <div className="text-8xl font-black text-sky-900 mb-4 mt-4">
          {score} / {level.questions.length}
        </div>
        <p className="text-2xl text-sky-600 font-bold mb-10">إنجاز رائع!</p>
        
        <div className="grid grid-cols-3 gap-6">
           {[...Array(3)].map((_, i) => (
              <div key={i} className={`p-4 rounded-2xl bg-sky-50 flex items-center justify-center text-4xl shadow-inner ${i < Math.ceil(score/3.3) ? 'grayscale-0 opacity-100 animate-bounce' : 'grayscale opacity-30 text-sky-300'}`}>⭐</div>
           ))}
        </div>
      </div>

      <button
        onClick={onContinue}
        className="w-full p-8 bg-emerald-500 text-white text-3xl font-black rounded-3xl shadow-[0_10px_0_0_rgba(6,95,70,1)] hover:bg-emerald-400 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-4"
      >
        <span>استمر في المغامرة</span>
        <ArrowRight size={32} />
      </button>
    </motion.div>
  );
}

function FinalWinScreen({ onRestart }: { onRestart: () => void, key?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-6 py-20 text-center flex flex-col items-center justify-center min-h-screen"
    >
      <motion.div
        initial={{ rotate: -10, scale: 0.5 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', damping: 12 }}
        className="mb-16 relative"
      >
        <div className="w-64 h-64 bg-amber-400 rounded-[3.5rem] flex items-center justify-center shadow-[0_15px_0_0_rgba(180,83,9,1)] text-[10rem]">
           👑
        </div>
        <motion.div 
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          className="absolute inset-0 bg-sky-400 blur-[80px] -z-10"
        />
      </motion.div>

      <h1 className="text-7xl md:text-9xl font-black mb-8 text-sky-900 leading-tight">ملك الإعراب!</h1>
      <p className="text-2xl text-sky-800/80 font-bold max-w-3xl mb-16 leading-relaxed">
        لقد أثبتّ جدارتك وأتممت رحلة العلامات الأصلية بنجاح باهر. باجتيازك لـ 30 تحدياً، أنت الآن تتقن استخدام (الضمة والفتحة والكسرة والسكون) كخبير حقيقي في اللغة العربية!
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20 w-full">
        {['الضمة', 'الفتحة', 'الكسرة', 'السكون'].map((label, i) => (
          <motion.div
            key={label}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
            className="p-10 bg-white rounded-[2.5rem] border-4 border-white shadow-2xl font-black text-3xl text-sky-900 flex flex-col items-center gap-4"
          >
            <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center text-4xl">✨</div>
            {label}
          </motion.div>
        ))}
      </div>

      <button
        onClick={onRestart}
        className="p-8 px-16 bg-sky-900 text-white text-3xl font-black rounded-3xl shadow-[0_10px_0_0_rgba(15,23,42,1)] hover:bg-slate-800 transition-all flex items-center justify-center gap-4 group"
      >
        <span>ابدأ المغامرة من جديد</span>
        <ArrowRight className="group-hover:translate-x-2 transition-transform" />
      </button>
    </motion.div>
  );
}
