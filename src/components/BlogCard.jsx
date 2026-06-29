import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowUpRight, Eye, Heart, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export const BlogCard = ({ blog }) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      className="flex flex-col h-full rounded-2xl overflow-hidden glass-panel glass-panel-hover group"
    >
      {/* Blog Image */}
      <div className="relative overflow-hidden h-48 md:h-52 w-full">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 opacity-70 group-hover:opacity-40 transition-opacity duration-300" />
        <img
          src={blog.image}
          alt={blog.title}
          className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {/* Category capsule */}
        <span className="absolute top-4 left-4 z-20 px-3 py-1 text-xs font-semibold rounded-full bg-slate-900/80 text-brand-cyan dark:text-brand-magenta border border-brand-cyan/20 dark:border-brand-magenta/20 backdrop-blur-md">
          {blog.category}
        </span>
      </div>

      {/* Blog Content */}
      <div className="flex flex-col flex-grow p-6">
        {/* Meta data */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {blog.date}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {blog.readTime}
          </span>
          <span className="flex items-center gap-1" title="Views">
            <Eye className="w-3.5 h-3.5" />
            {blog.viewsCount || 0}
          </span>
          <span className="flex items-center gap-1" title="Likes">
            <Heart className="w-3.5 h-3.5" />
            {blog.likesCount || 0}
          </span>
          <span className="flex items-center gap-1" title="Comments">
            <MessageSquare className="w-3.5 h-3.5" />
            {blog.commentsCount || 0}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 leading-snug hover:text-brand-blue dark:hover:text-brand-purple transition-colors duration-200">
          <Link to={`/blog/${blog.id}`}>{blog.title}</Link>
        </h3>

        {/* Excerpt */}
        <p className="text-slate-600 dark:text-slate-300 text-sm mb-4 line-clamp-3 leading-relaxed flex-grow">
          {blog.excerpt}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {blog.tags.map((tag, index) => (
            <span
              key={index}
              className="text-[10px] tracking-wider uppercase font-semibold text-slate-500 dark:text-slate-400 px-2 py-0.5 bg-slate-100 dark:bg-dark-800 border border-slate-200/50 dark:border-dark-700/50 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="pt-4 border-t border-slate-200/50 dark:border-dark-700/50 flex justify-between items-center mt-auto">
          <span className="text-xs font-medium text-slate-400">By {blog.author}</span>
          <Link
            to={`/blog/${blog.id}`}
            className="flex items-center gap-1 text-sm font-bold text-brand-blue dark:text-brand-purple group-hover:gap-1.5 transition-all duration-300"
          >
            Read More
            <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default BlogCard;
