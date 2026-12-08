import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface EnquiryFormProps {
  defaultEnquiryType?: string;
  defaultSubject?: string;
  heading?: string;
  description?: string;
  enquiryTypes?: string[];
}

const DEFAULT_TYPES = [
  'Baptism Preparation',
  'First Holy Communion',
  'Confirmation',
  'Marriage Preparation',
  'Ministry & Society',
  'Parish Event',
  'Parish Support & Giving',
  'General Enquiry',
];

export function EnquiryForm({
  defaultEnquiryType = 'General Enquiry',
  defaultSubject = '',
  heading = 'Send a Parish Enquiry',
  description = 'Complete the form below and our Parish Office will respond to you.',
  enquiryTypes = DEFAULT_TYPES,
}: EnquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [enquiryType, setEnquiryType] = useState(defaultEnquiryType);
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          enquiryType,
          subject: subject || enquiryType,
          message,
        }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Unable to submit enquiry.');
      }
      setSuccessMsg(json.message || 'Thank you. Your enquiry has been received by the Parish Office.');
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject(defaultSubject);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your enquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white border border-[#E6E0D4] rounded-lg p-6 sm:p-8">
      <h3 className="font-serif text-2xl font-semibold text-[#174C35]">{heading}</h3>
      <p className="mt-1.5 text-sm text-[#242424]/75">{description}</p>

      {successMsg ? (
        <div className="mt-6 p-5 bg-[#FAF8F3] border border-[#174C35]/25 rounded-md flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#174C35] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-[#174C35]">Enquiry Submitted</p>
            <p className="text-sm text-[#242424]/85 mt-1">{successMsg}</p>
            <button
              type="button"
              onClick={() => setSuccessMsg(null)}
              className="mt-3 text-xs font-bold text-[#795238] hover:text-[#174C35] underline underline-offset-4"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="enq-name" className="block text-xs font-bold text-[#795238] mb-1.5">
                Full Name *
              </label>
              <input
                id="enq-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Chukwuemeka Adeyemi"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
              />
            </div>
            <div>
              <label htmlFor="enq-email" className="block text-xs font-bold text-[#795238] mb-1.5">
                Email Address *
              </label>
              <input
                id="enq-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="enq-phone" className="block text-xs font-bold text-[#795238] mb-1.5">
                Phone / WhatsApp Number
              </label>
              <input
                id="enq-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 ..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
              />
            </div>
            <div>
              <label htmlFor="enq-type" className="block text-xs font-bold text-[#795238] mb-1.5">
                Enquiry Area *
              </label>
              <select
                id="enq-type"
                value={enquiryType}
                onChange={(e) => setEnquiryType(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
              >
                {enquiryTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="enq-subject" className="block text-xs font-bold text-[#795238] mb-1.5">
              Subject
            </label>
            <input
              id="enq-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief subject of your enquiry"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
            />
          </div>

          <div>
            <label htmlFor="enq-message" className="block text-xs font-bold text-[#795238] mb-1.5">
              Message &amp; Details *
            </label>
            <textarea
              id="enq-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your questions, preferred dates, or parish details..."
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
            className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-white bg-[#D87535] hover:bg-[#c36428] disabled:opacity-60 rounded transition-colors cursor-pointer"
          >
            {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
          </button>
        </form>
      )}
    </div>
  );
}
