import { useState } from 'react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { useParish } from '../context/ParishContext.tsx';
import type { ParishMinistry } from '../types/parish.ts';

const CATEGORIES: Array<'All' | ParishMinistry['category']> = [
  'All',
  'Liturgical',
  'Parish Organisation',
  'Pious Society & Devotion',
  'Formation & Charity',
];

export function MinistriesPage() {
  const { data } = useParish();
  const [filter, setFilter] = useState<'All' | ParishMinistry['category']>('All');
  const [selectedMinistry, setSelectedMinistry] = useState('');

  if (!data) return null;
  const filtered =
    filter === 'All' ? data.ministries : data.ministries.filter((m) => m.category === filter);

  function handleEnquire(name: string) {
    setSelectedMinistry(name);
    document.getElementById('ministry-enquiry')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div>
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Parish Societies &amp; Service
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            Ministries &amp; Societies
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            Discover our parish liturgical groups, pious societies, and lay organisations serving God and our community.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF8F3] py-14 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter parish ministries">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 text-xs font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  filter === cat
                    ? 'bg-[#174C35] text-white'
                    : 'bg-white text-[#242424] border border-[#E6E0D4] hover:border-[#174C35]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((min) => (
              <article
                key={min.id}
                className="bg-white border border-[#E6E0D4] rounded-lg p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2.5">
                  <p className="text-xs text-[#795238] font-bold">
                    {min.category} <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{min.meetingSchedule}</span>
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#174C35]">{min.name}</h2>
                  <p className="text-sm text-[#242424]/80 leading-relaxed">{min.description}</p>
                </div>

                <div className="pt-4 border-t border-[#E6E0D4] space-y-2 text-xs text-[#242424]/75">
                  <p>
                    <span className="font-bold text-[#795238]">Coordinator:</span> {min.coordinator}
                  </p>
                  {min.contactInfo && <p>{min.contactInfo}</p>}
                  <button
                    type="button"
                    onClick={() => handleEnquire(min.name)}
                    className="pt-1 font-bold text-[#174C35] hover:text-[#D87535] underline underline-offset-4 cursor-pointer"
                  >
                    Enquire to join {min.name} →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="ministry-enquiry" className="bg-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <EnquiryForm
            key={selectedMinistry}
            defaultEnquiryType="Ministry & Society"
            defaultSubject={selectedMinistry ? `Joining Ministry: ${selectedMinistry}` : 'Parish Ministry Enquiry'}
            heading="Join a Parish Ministry or Society"
            description="Let us know which ministry or society you would like to join or learn more about."
            enquiryTypes={['Ministry & Society', 'Catechism & Faith Formation', 'Youth & Choir', 'Charity & Outreach']}
          />
        </div>
      </section>
    </div>
  );
}
