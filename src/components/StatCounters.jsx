import React, { useState, useEffect, useRef } from 'react';

const CounterItem = ({ targetValue, label, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const elementRef = useRef(null);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setHasStarted(true);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    let start = 0;
    const end = parseInt(targetValue, 10);
    if (start === end) return;

    // Adjust speed based on target value
    const duration = 1500; // 1.5 seconds total animation
    const incrementTime = Math.max(Math.floor(duration / end), 15);
    
    let timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [hasStarted, targetValue]);

  return (
    <div ref={elementRef} className="text-center p-6 bg-white/40 dark:bg-dark-800/30 backdrop-blur-md border border-slate-200/50 dark:border-dark-700/50 rounded-2xl shadow-sm">
      <div className="text-4xl md:text-5xl font-extrabold text-slate-800 dark:text-white mb-2 bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple dark:to-brand-magenta bg-clip-text text-transparent">
        {count}
        {suffix}
      </div>
      <p className="text-sm font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
        {label}
      </p>
    </div>
  );
};

export const StatCounters = () => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto my-12">
      <CounterItem targetValue="6" label="Projects Built" suffix="+" />
      <CounterItem targetValue="6" label="Articles Published" suffix="" />
      <CounterItem targetValue="6" label="MERN Skills Mastered" suffix="+" />
      <CounterItem targetValue="10" label="Tech Tools Mastered" suffix="+" />
    </div>
  );
};

export default StatCounters;
