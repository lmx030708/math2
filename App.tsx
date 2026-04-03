/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Question {
  num1: number;
  num2: number;
  answer: number;
  options: number[];
}

export default function App() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [score, setScore] = useState(0);

  const generateQuestion = useCallback(() => {
    const n1 = Math.floor(Math.random() * 90) + 10; // 10-99
    const n2 = Math.floor(Math.random() * 8) + 2;   // 2-9
    const ans = n1 * n2;

    // Generate 3 unique distractors
    const distractors = new Set<number>();
    while (distractors.size < 3) {
      const offset = (Math.floor(Math.random() * 20) - 10) || (Math.random() > 0.5 ? 1 : -1);
      const dist = ans + offset;
      if (dist > 0 && dist !== ans) {
        distractors.add(dist);
      }
    }

    const opts = [...Array.from(distractors), ans].sort(() => Math.random() - 0.5);

    setQuestion({
      num1: n1,
      num2: n2,
      answer: ans,
      options: opts
    });
    setFeedback(null);
  }, []);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleOptionClick = (selected: number) => {
    if (!question) return;

    if (selected === question.answer) {
      setFeedback('太棒了！');
      setScore(s => s + 1);
      // Auto next question after a short delay
      setTimeout(() => {
        generateQuestion();
      }, 800);
    } else {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  if (!question) return null;

  return (
    <div className="min-h-screen bg-[#F0FDF4] flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed top-[-10%] left-[-10%] w-64 h-64 bg-[#FFEDD5] rounded-full blur-3xl opacity-50 pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-80 h-80 bg-[#E0F2FE] rounded-full blur-3xl opacity-50 pointer-events-none" />

      <motion.div 
        animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white/80 backdrop-blur-md rounded-[40px] shadow-2xl p-8 border-8 border-[#BBF7D0] relative z-10"
      >
        {/* Score Badge */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-[#FDE68A] px-6 py-2 rounded-full shadow-md border-4 border-white font-bold text-[#92400E]">
          得分: {score}
        </div>

        {/* Question Box */}
        <div className="text-center mb-12 mt-4">
          <motion.div 
            key={`${question.num1}-${question.num2}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-7xl md:text-8xl font-black text-[#166534] tracking-tighter"
          >
            {question.num1} <span className="text-[#F87171]">×</span> {question.num2}
          </motion.div>
          <div className="h-8 mt-4">
            <AnimatePresence>
              {feedback && (
                <motion.p
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-2xl font-bold text-[#059669]"
                >
                  {feedback}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-2 gap-4">
          {question.options.map((opt, idx) => {
            const colors = [
              'bg-[#FECACA] hover:bg-[#FCA5A5] border-[#F87171]', // Soft Red
              'bg-[#BFDBFE] hover:bg-[#93C5FD] border-[#60A5FA]', // Soft Blue
              'bg-[#FDE68A] hover:bg-[#FCD34D] border-[#FBBF24]', // Soft Yellow
              'bg-[#DDD6FE] hover:bg-[#C4B5FD] border-[#A78BFA]', // Soft Purple
            ];
            return (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOptionClick(opt)}
                className={`
                  ${colors[idx % colors.length]}
                  text-3xl font-bold py-6 rounded-[24px] border-b-8 
                  transition-colors duration-200 text-gray-800
                  shadow-lg active:border-b-0 active:translate-y-2
                `}
              >
                {opt}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Footer Instruction */}
      <p className="mt-8 text-[#166534]/60 font-medium text-lg">
        加油！你是最棒的数学小天才！
      </p>
    </div>
  );
}
