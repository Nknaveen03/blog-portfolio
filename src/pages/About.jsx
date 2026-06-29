import React from 'react';
import { motion } from 'framer-motion';
import { User, BookOpen, Award, Code, CheckCircle } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';

export const About = () => {
  const skillsList = [
    "HTML", "CSS", "JavaScript", "React.js", "Node.js", 
    "Express.js", "MongoDB", "Firebase", "GitHub", "Git"
  ];

  return (
    <div className="relative pt-28 pb-20 px-6 min-h-screen flex items-center justify-center">
      {/* Glow Orbs */}
      <div className="glow-orb glow-orb-purple top-20 right-10 w-96 h-96" />
      <div className="glow-orb glow-orb-blue bottom-10 left-10 w-80 h-80" />

      <div className="max-w-4xl mx-auto relative z-10 w-full">
        <SectionHeader title="About Me" subtitle="My Profile" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Avatar / Summary Info Left Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="md:col-span-5 glass-panel p-6 rounded-3xl text-center space-y-4 shadow-lg"
          >
            <div className="w-28 h-28 mx-auto rounded-full overflow-hidden border-4 border-brand-blue dark:border-brand-purple">
              <img
                src="/profile.jpg"
                alt="Naveenkumar S Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Naveenkumar S</h3>
              <p className="text-xs font-bold text-brand-blue dark:text-brand-purple">Aspiring MERN Stack Developer</p>
              <p className="text-[10px] text-slate-400 font-semibold mt-1">BCA Graduate</p>
            </div>
            
            <div className="pt-4 border-t border-slate-200/50 dark:border-dark-700/50 text-left space-y-2.5">
              <div className="flex items-center gap-2 text-xs">
                <BookOpen className="w-4 h-4 text-brand-blue dark:text-brand-purple" />
                <span className="font-bold text-slate-600 dark:text-slate-300">BCA Graduate</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Award className="w-4 h-4 text-brand-blue dark:text-brand-purple" />
                <span className="font-bold text-slate-600 dark:text-slate-300">Certified Full Stack Dev</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Code className="w-4 h-4 text-brand-blue dark:text-brand-purple" />
                <span className="font-bold text-slate-600 dark:text-slate-300">React & Firebase Enthusiast</span>
              </div>
            </div>
          </motion.div>

          {/* About Text & Skills Grid Right Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-7 space-y-6"
          >
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4 shadow-lg">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <User className="w-5 h-5 text-brand-blue dark:text-brand-purple" />
                Biography
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed text-justify">
                I am Naveenkumar S, a passionate aspiring MERN Stack Developer and BCA Graduate. I enjoy building modern web applications and learning new technologies. This blog portfolio is created as my Week 14 final project to showcase my learning, projects, and technical knowledge.
              </p>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed text-justify">
                Through my studies and practical bootcamp sessions, I have acquired solid concepts in responsive web layouts, database performance indices, and server-side route architecture. I enjoy bridging frontend states (React, Context Providers) with secure Firebase database structures and REST APIs.
              </p>
            </div>

            {/* Skills Capsule Layout */}
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4 shadow-lg">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Code className="w-5 h-5 text-brand-blue dark:text-brand-purple" />
                Core Technologies
              </h3>
              <div className="flex flex-wrap gap-2">
                {skillsList.map((skill, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-dark-800 border border-slate-200/50 dark:border-dark-700/50 text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default About;
