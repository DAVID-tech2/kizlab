import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogs';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-navy">Article Not Found</h1>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-surface pb-16">
      <div className="bg-navy text-white py-12 border-b border-coral/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-coral hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Articles
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="px-2.5 py-0.5 rounded-full bg-crimson text-white font-bold">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {post.date}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {post.readTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> {post.author}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">{post.title}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="rounded-3xl overflow-hidden shadow-glass-lg border border-navy/10 bg-white">
          <img src={post.image} alt={post.title} className="w-full h-64 sm:h-96 object-cover" />
          <div className="p-6 sm:p-10 space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
            {post.content.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            <div className="mt-8 pt-6 border-t border-navy/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold text-navy">Need Technical Sizing or a Quotation?</p>
                <p className="text-xs text-slate-600">
                  Our Uganda biomedical team can recommend certified systems tailored to your facility.
                </p>
              </div>
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold text-center shrink-0"
              >
                Request Quotation
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
