import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ParishImage } from '../components/ParishImage.tsx';

const INTENTION_CATEGORIES = [
  'Thanksgiving & Praise',
  'Family Peace & Protection',
  'Healing & Recovery',
  'Employment & Provision',
  'Repose of the Faithful Departed',
  'Guidance & Spiritual Strength',
];

export function PrayerRequestsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(INTENTION_CATEGORIES[0]);
  const [intention, setIntention] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmittedMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/prayer-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, category, intention, isAnonymous }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Unable to submit prayer request.');
      }
      setSubmittedMsg(json.message || 'Your prayer intention has been received.');
      setName('');
      setEmail('');
      setIntention('');
      setIsAnonymous(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send prayer intention.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Intercession &amp; Hope
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            Prayer Requests
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            “Bear one another’s burdens, and so fulfil the law of Christ.” Share your intentions so our parish priests and prayer groups can lift them before the Lord.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF8F3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#E6E0D4]">
              <ParishImage
                src="/src/assets/images/eucharistic_adoration_monstrance_1796539139172.jpg"
                alt="Blessed Sacrament in candlelit adoration chapel"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 bg-white border border-[#E6E0D4] rounded-lg space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#174C35]">
                Prayer to St. Joseph
              </h2>
              <p className="text-sm italic text-[#242424]/85 leading-relaxed">
                O blessed Saint Joseph, faithful guardian of the Redeemer and protector of the Holy Family, present our needs and intentions before Jesus your Foster-Son. Obtain for our families peace, courage, purity of heart, and steadfast trust in God’s loving providence. Amen.
              </p>
              <p className="text-xs text-[#795238]">
                Note: Submitted prayer intentions are kept confidentially by the Parish Office and remembered in parish prayer.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E6E0D4] rounded-lg p-6 sm:p-9">
            <h2 className="font-serif text-3xl font-semibold text-[#174C35]">
              Submit a Prayer Intention
            </h2>
            <p className="mt-1.5 text-sm text-[#242424]/75">
              Whether you are in Nigeria or joining us in spirit from abroad, you are welcome to share your intention.
            </p>

            {submittedMsg ? (
              <div className="mt-6 p-6 bg-[#FAF8F3] border border-[#174C35]/25 rounded-md flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#174C35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#174C35]">Intention Received</p>
                  <p className="text-sm text-[#242424]/85 mt-1">{submittedMsg}</p>
                  <button
                    type="button"
                    onClick={() => setSubmittedMsg(null)}
                    className="mt-3 text-xs font-bold text-[#795238] hover:text-[#174C35] underline underline-offset-4 cursor-pointer"
                  >
                    Submit another prayer intention
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <input
                    id="pr-anon"
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 accent-[#174C35]"
                  />
                  <label htmlFor="pr-anon" className="text-sm text-[#242424]">
                    Submit my prayer request anonymously
                  </label>
                </div>

                {!isAnonymous && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pr-name" className="block text-xs font-bold text-[#795238] mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="pr-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pr-email" className="block text-xs font-bold text-[#795238] mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        id="pr-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Optional, if you wish a reply"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="pr-cat" className="block text-xs font-bold text-[#795238] mb-1.5">
                    Intention Category
                  </label>
                  <select
                    id="pr-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
                  >
                    {INTENTION_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pr-text" className="block text-xs font-bold text-[#795238] mb-1.5">
                    Prayer Intention *
                  </label>
                  <textarea
                    id="pr-text"
                    required
                    rows={5}
                    value={intention}
                    onChange={(e) => setIntention(e.target.value)}
                    placeholder="Write your prayer intention here..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3.5 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-[#D87535] hover:bg-[#c36428] disabled:opacity-60 rounded transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting Intention...' : 'Send Prayer Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
