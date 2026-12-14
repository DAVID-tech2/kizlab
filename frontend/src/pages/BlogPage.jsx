import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogs';
import Reveal from '../components/Reveal';

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-navy text-white py-14 border-b border-coral/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
            KIZLAB Clinical Journal
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Biomedical Insights, Equipment Guides &amp; Lab Engineering
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
            Practical technical guidance from our Uganda biomedical specialists on hospital equipment selection, CSSD sterilization, cold-chain management, and laboratory compliance.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {BLOG_POSTS.map((post, i) => (
            <Reveal key={post.slug} variant="up" delay={(i % 3) * 90}>
              <article className="h-full group rounded-2xl bg-white border border-navy/10 shadow-glass overflow-hidden flex flex-col hover:shadow-glass-lg hover:-translate-y-1 transition-all duration-300">
                <Link to={`/blog/${post.slug}`} className="block h-52 overflow-hidden bg-slate-100">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-tint text-crimson font-bold border border-coral/40">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {post.readTime}
                    </span>
                  </div>
                  <Link to={`/blog/${post.slug}`}>
                    <h2 className="text-lg font-extrabold text-navy group-hover:text-crimson transition-colors leading-snug">
                      {post.title}
                    </h2>
                  </Link>
                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    {post.excerpt}
                  </p>
                  <div className="mt-5 pt-4 border-t border-navy/10 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                      <Calendar className="w-3.5 h-3.5" /> {post.date}
                    </span>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-crimson hover:text-crimson-dark"
                    >
                      Read Article <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
