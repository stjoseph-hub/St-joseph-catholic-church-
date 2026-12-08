import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Shield, X } from 'lucide-react';
import { useParish } from '../context/ParishContext.tsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/mass-sacraments', label: 'Mass & Sacraments' },
  { to: '/ministries', label: 'Ministries' },
  { to: '/events', label: 'Events' },
  { to: '/news', label: 'News' },
  { to: '/prayer-requests', label: 'Prayers' },
  { to: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const { data } = useParish();
  const [mobileOpen, setMobileOpen] = useState(false);
  const logoUrl = data?.content.logoUrl;
  const parishName = data?.content.parishName || 'St. Joseph Guardian of the Redeemer Catholic Church';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E6E0D4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#174C35] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C35] rounded"
          aria-label={parishName}
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={parishName}
              referrerPolicy="no-referrer"
              className="h-8 w-8 object-contain rounded"
            />
          ) : (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#174C35"
              strokeWidth="1.75"
              className="shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path d="M12 5.5v13M8.5 9.5h7" strokeLinecap="round" />
            </svg>
          )}
          <span className="font-serif text-base sm:text-lg font-semibold tracking-tight text-[#174C35]">
            <span className="hidden 2xl:inline">{parishName}</span>
            <span className="2xl:hidden">St. Joseph Guardian of the Redeemer</span>
          </span>
        </Link>

        {/* Zone 2: Single-line Text Navigation Links */}
        <nav className="hidden xl:flex items-center gap-5 text-[13.5px] font-normal text-[#242424]" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#174C35] font-bold border-[#D87535]'
                    : 'text-[#242424]/85 border-transparent hover:text-[#174C35] hover:border-[#174C35]/40'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Primary Action + Discreet Admin Shield + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/support"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-bold tracking-wide text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D87535]"
          >
            Support Our Parish
          </Link>

          <Link
            to="/admin"
            title="Parish Admin Dashboard"
            aria-label="Parish Admin Dashboard"
            className="inline-flex items-center justify-center w-9 h-9 rounded text-[#795238] hover:text-[#174C35] hover:bg-[#FAF8F3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C35]"
          >
            <Shield className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded text-[#174C35] hover:bg-[#FAF8F3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C35]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-b border-[#E6E0D4] px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded text-sm transition-colors ${
                  isActive
                    ? 'bg-[#FAF8F3] text-[#174C35] font-bold'
                    : 'text-[#242424] hover:bg-[#FAF8F3]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-[#E6E0D4] flex items-center justify-between gap-3">
            <Link
              to="/support"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-4 py-2.5 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors"
            >
              Support Our Parish
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="px-4 py-2.5 text-sm font-bold text-[#174C35] border border-[#174C35]/30 rounded hover:bg-[#FAF8F3] transition-colors"
            >
              Contact
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
