import { Link } from 'react-router-dom';
import { MessageCircle, Shield } from 'lucide-react';
import { useParish } from '../context/ParishContext.tsx';

export function SiteFooter() {
  const { data } = useParish();
  const content = data?.content;
  const whatsappClean = (content?.contact.whatsappNumber || '').replace(/[^\d]/g, '');
  const whatsappHref = whatsappClean ? `https://wa.me/${whatsappClean}` : '/contact';

  return (
    <footer className="bg-[#174C35] text-white border-t border-[#23643F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Column 1: Parish Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              {content?.logoUrl ? (
                <img
                  src={content.logoUrl}
                  alt={content.parishName}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 object-contain rounded bg-white/95 p-0.5 shrink-0"
                />
              ) : (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FAF8F3"
                  strokeWidth="1.75"
                  className="shrink-0"
                  aria-hidden="true"
                >
                  <path d="M12 3v18M7 8.5h10" strokeLinecap="round" />
                </svg>
              )}
              <h2 className="font-serif text-xl font-semibold text-white leading-tight">
                {content?.parishName || 'St. Joseph Guardian of the Redeemer Catholic Church'}
              </h2>
            </div>
            <p className="text-sm text-white/80 leading-relaxed">
              A Catholic parish community of faith, prayer, worship, and Christian service rooted in
              the Holy Eucharist and the timeless tradition of the Church.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-white/75">
              {content?.contact.facebookUrl && (
                <a
                  href={content.contact.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Facebook
                </a>
              )}
              {content?.contact.instagramUrl && (
                <a
                  href={content.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Instagram
                </a>
              )}
              {content?.contact.youtubeUrl && (
                <a
                  href={content.contact.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#FAF8F3] mb-4">Parish Pages</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us &amp; Our Patron
                </Link>
              </li>
              <li>
                <Link to="/mass-sacraments" className="hover:text-white transition-colors">
                  Mass &amp; Sacraments
                </Link>
              </li>
              <li>
                <Link to="/ministries" className="hover:text-white transition-colors">
                  Ministries &amp; Societies
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-white transition-colors">
                  Upcoming Events
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-white transition-colors">
                  News &amp; Announcements
                </Link>
              </li>
              <li>
                <Link to="/prayer-requests" className="hover:text-white transition-colors">
                  Submit a Prayer Request
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-white transition-colors">
                  Support Our Parish
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Mass Schedule Summary */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#FAF8F3] mb-4">Holy Mass Schedule</h3>
            <ul className="space-y-2.5 text-sm text-white/80 tabular-nums">
              {(content?.massSchedules ?? []).slice(0, 4).map((m) => (
                <li key={m.id} className="flex justify-between gap-3 border-b border-white/10 pb-2">
                  <span>{m.dayOrFrequency}</span>
                  <span className="font-bold text-[#FAF8F3]">{m.time}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/mass-sacraments"
              className="inline-block mt-4 text-xs font-bold tracking-wide text-[#F3B082] hover:text-white transition-colors"
            >
              View Confession &amp; Adoration Times →
            </Link>
          </div>

          {/* Column 4: Contact & WhatsApp */}
          <div className="space-y-3 text-sm text-white/80">
            <h3 className="font-serif text-lg font-semibold text-[#FAF8F3] mb-4">Parish Office</h3>
            <p className="leading-relaxed">{content?.contact.address}</p>
            <p className="text-xs text-white/65">{content?.contact.officeHours}</p>
            {content?.contact.phone && <p className="tabular-nums">Tel: {content.contact.phone}</p>}
            {content?.contact.email && (
              <p className="break-all">
                <a href={`mailto:${content.contact.email}`} className="hover:text-white underline underline-offset-2">
                  {content.contact.email}
                </a>
              </p>
            )}
            <div className="pt-2">
              {whatsappClean ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#D87535] hover:bg-[#c36428] text-white text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#D87535] hover:bg-[#c36428] text-white text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Contact Parish Office</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Copyright & Legal Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>
            © {new Date().getFullYear()} {content?.parishName || 'St. Joseph Guardian of the Redeemer Catholic Church'}.
            All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Parish Contact
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              aria-label="Parish Admin Dashboard"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
