import React from 'react';
import { motion } from 'framer-motion';

export const SectionHeader = ({ title, subtitle, align = 'center' }) => {
  const isLeft = align === 'left';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`mb-12 max-w-3xl ${isLeft ? 'text-left' : 'mx-auto text-center'}`}
    >
      <span className="text-sm font-bold tracking-widest uppercase bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple dark:to-brand-magenta bg-clip-text text-transparent mb-2 inline-block">
        {subtitle}
      </span>
      <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 dark:text-white mt-1">
        {title}
      </h2>
      <div className={`h-1.5 w-20 bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple dark:to-brand-magenta rounded-full mt-4 ${isLeft ? 'mr-auto' : 'mx-auto'}`} />
    </motion.div>
  );
};

export default SectionHeader;
