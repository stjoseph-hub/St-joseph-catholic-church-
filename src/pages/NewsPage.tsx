import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useParish } from '../context/ParishContext.tsx';

export function NewsPage() {
  const { data } = useParish();
  const [selectedCategory, setSelectedCategory] = useState('All');

  if (!data) return null;

  const categories = ['All', ...Array.from(new Set(data.announcements.map((a) => a.category)))];
  const visible =
    selectedCategory === 'All'
      ? data.announcements
      : data.announcements.filter((a) => a.category === selectedCategory);

  return (
    <div>
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Parish Bulletin
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            News &amp; Announcements
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            Weekly parish notices, sacramental enrollment updates, feast day preparations, and community appeals.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF8F3] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter announcements">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-bold rounded transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#174C35] text-white'
                    : 'bg-white text-[#242424] border border-[#E6E0D4] hover:border-[#174C35]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="p-10 bg-white border border-[#E6E0D4] rounded-lg text-center">
              <p className="font-serif text-2xl text-[#174C35]">No announcements in this category</p>
            </div>
          ) : (
            <div className="space-y-6">
              {visible.map((ann) => (
                <article key={ann.id} className="bg-white border border-[#E6E0D4] rounded-lg p-7 sm:p-9 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#795238]">
                    <span>
                      {ann.category} <span aria-hidden="true">·</span> {ann.publishedDate}
                    </span>
                    {ann.isUrgent && (
                      <span className="font-bold text-[#D87535]">Important Parish Notice</span>
                    )}
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#174C35]">
                    {ann.title}
                  </h2>
                  <p className="text-sm sm:text-base font-bold text-[#242424]/85">{ann.summary}</p>
                  <p className="text-sm sm:text-base text-[#242424]/80 leading-relaxed whitespace-pre-line">
                    {ann.body}
                  </p>
                </article>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-[#E6E0D4] flex flex-wrap items-center justify-between gap-4 text-sm">
            <p className="text-[#242424]/75">Have a parish notice or family thanksgiving announcement to share?</p>
            <Link to="/contact" className="font-bold text-[#174C35] hover:text-[#D87535]">
              Contact the Parish Office →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
