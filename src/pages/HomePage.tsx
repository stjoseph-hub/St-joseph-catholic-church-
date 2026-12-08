import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronDown, Clock, MapPin } from 'lucide-react';
import { ParishImage } from '../components/ParishImage.tsx';
import { useParish } from '../context/ParishContext.tsx';

const PARISH_ACTIVITIES = [
  { name: 'Holy Mass', detail: 'Daily and Sunday Eucharistic celebration at the heart of parish life.', to: '/mass-sacraments' },
  { name: 'Eucharistic Adoration', detail: 'Quiet prayer and Benediction before the Blessed Sacrament.', to: '/mass-sacraments' },
  { name: 'Holy Rosary & Novenas', detail: 'Communal Marian devotion and seasonal parish novenas.', to: '/ministries' },
  { name: 'Stations of the Cross', detail: 'Meditative devotion on Christ’s Passion, especially during Lent.', to: '/news' },
  { name: 'Sacrament of Confession', detail: 'Regular times for Reconciliation and spiritual renewal.', to: '/mass-sacraments' },
  { name: 'Baptism & Catechism', detail: 'Faith preparation for infants, children, youth, and RCIA adults.', to: '/mass-sacraments' },
  { name: 'First Communion & Confirmation', detail: 'Sacramental initiation and ongoing Catholic formation.', to: '/mass-sacraments' },
  { name: 'Marriage Preparation', detail: 'Pre-Cana pastoral preparation for couples entering Holy Matrimony.', to: '/mass-sacraments' },
  { name: 'Catholic Retreats & Missions', detail: 'Parish spiritual renewal, Advent, and Lenten missions.', to: '/events' },
  { name: 'Bible Study & Prayer Meetings', detail: 'Weekly Scripture reflection and intercessory fellowship.', to: '/ministries' },
  { name: 'Catholic Youth Activities', detail: 'CYON leadership, worship, formation, and fellowship.', to: '/ministries' },
  { name: 'Charity, Choir & Outreach', detail: 'St. Vincent de Paul care for the vulnerable and sacred liturgical music.', to: '/ministries' },
];

export function HomePage() {
  const { data, loading, error, refresh } = useParish();

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <p className="font-serif text-2xl text-[#174C35]">Loading parish information...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <p className="font-serif text-2xl text-[#174C35]">Unable to load parish content</p>
        <p className="text-sm text-[#242424]/75">{error}</p>
        <button
          type="button"
          onClick={() => refresh()}
          className="px-5 py-2.5 text-sm font-bold text-white bg-[#174C35] rounded hover:bg-[#23643F]"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;
  const { content, events, announcements, ministries } = data;

  return (
    <div>
      {/* B. Hero Section */}
      <section className="relative min-h-[78vh] flex items-center bg-[#174C35] text-white overflow-hidden">
        <ParishImage
          src={content.heroImageUrl}
          alt="Congregation and altar during Holy Mass at St. Joseph Guardian of the Redeemer Catholic Church"
          fallbackTitle={content.parishName}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0e3222]/90 via-[#0e3222]/65 to-[#0e3222]/35"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-[#F3B082]">
              {content.parishName}
            </p>
            <h1
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-white"
              style={{ textWrap: 'balance' }}
            >
              {content.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {content.heroSubtext}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to="/mass-sacraments"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#D87535] hover:bg-[#c36428] rounded transition-colors"
              >
                <span>Join Us for Mass</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white border border-white/50 hover:bg-white/10 rounded transition-colors"
              >
                <span>Explore Our Parish</span>
              </Link>
            </div>
          </div>
        </div>

        <a
          href="#welcome"
          aria-label="Scroll to parish welcome"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-1 text-white/75 hover:text-white transition-colors"
        >
          <span className="text-[11px] tracking-widest uppercase">Scroll</span>
          <ChevronDown className="w-4 h-4" />
        </a>
      </section>

      {/* C. Welcome Section */}
      <section id="welcome" className="bg-[#FAF8F3] py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                A Home of Faith &amp; Hospitality
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]" style={{ textWrap: 'balance' }}>
                Welcome to Our Parish
              </h2>
              <div className="space-y-4 text-base text-[#242424]/85 leading-relaxed whitespace-pre-line">
                {content.welcomeText}
              </div>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#174C35] hover:text-[#D87535] transition-colors"
                >
                  <span>Read About Our Parish &amp; Patron</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="h-full flex flex-col">
                <div className="flex-1 min-h-[300px] overflow-hidden rounded-lg border border-[#E6E0D4] bg-white">
                  <ParishImage
                    src={content.welcomeImageUrl}
                    alt="Nigerian Catholic parish families greeting one another outside church after Mass"
                    fallbackTitle="Our Parish Community"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#795238]">
                  Fellowship and warm Nigerian Catholic hospitality after Sunday Holy Mass.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* D. Mass Schedule Section */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E0D4]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                Holy Eucharist
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
                Parish Mass Schedule
              </h2>
              <p className="text-sm text-[#242424]/75">
                Join us around the altar of the Lord. Current times serve as parish placeholders and can be updated anytime by the Parish Administrator.
              </p>
            </div>
            <Link
              to="/mass-sacraments"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors shrink-0 self-start md:self-auto"
            >
              <span>View Mass &amp; Sacraments</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.massSchedules.map((item) => (
              <div
                key={item.id}
                className="p-6 bg-[#FAF8F3] border border-[#E6E0D4] rounded-lg flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-bold tracking-wider uppercase text-[#795238]">
                    {item.dayOrFrequency}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#174C35]">
                    {item.label}
                  </h3>
                </div>
                <div>
                  <p className="text-2xl font-serif font-bold text-[#242424] tabular-nums">
                    {item.time}
                  </p>
                  {item.notes && (
                    <p className="mt-1 text-xs text-[#242424]/70">{item.notes}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E & F. Eucharistic Adoration & Confession */}
      <section className="bg-[#FAF8F3] py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Adoration Block */}
          <div className="lg:col-span-7 bg-white border border-[#E6E0D4] rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 min-h-[240px]">
              <ParishImage
                src="/src/assets/images/eucharistic_adoration_monstrance_1796539139172.jpg"
                alt="Gold Eucharistic monstrance with the Blessed Sacrament and glowing altar candles"
                fallbackTitle="Eucharistic Adoration"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                  Eucharistic Adoration
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#174C35]">
                  Come Before the Lord
                </h2>
                <p className="text-sm text-[#242424]/80 leading-relaxed">
                  {content.adorationDescription}
                </p>
                <div className="pt-2 space-y-2 border-t border-[#E6E0D4]">
                  {content.adorationSchedules.map((a) => (
                    <div key={a.id} className="flex items-baseline justify-between gap-3 text-sm tabular-nums">
                      <span className="font-bold text-[#174C35]">{a.dayOrFrequency}</span>
                      <span className="text-[#242424]/85">{a.time}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Link
                  to="/mass-sacraments#adoration"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors"
                >
                  <span>View Adoration Schedule</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Confession Block */}
          <div className="lg:col-span-5 bg-[#174C35] text-white rounded-lg p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
                Sacrament of Reconciliation
              </p>
              <h2 className="font-serif text-3xl font-semibold text-white">
                Receive the Mercy of God
              </h2>
              <p className="text-sm text-white/85 leading-relaxed">
                Experience the healing grace and forgiveness of Christ through the Sacrament of Reconciliation. Come with an open heart and encounter the mercy of God.
              </p>
              <div className="pt-3 space-y-2.5 border-t border-white/15">
                {content.confessionSchedules.map((c) => (
                  <div key={c.id} className="flex items-baseline justify-between gap-3 text-sm tabular-nums">
                    <span className="font-bold text-[#FAF8F3]">{c.dayOrFrequency}</span>
                    <span className="text-white/90">{c.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Link
                to="/mass-sacraments#confession"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#D87535] hover:bg-[#c36428] rounded transition-colors"
              >
                <span>Confession Information</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* G. Parish Activities */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
              Liturgical &amp; Community Rhythm
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
              Sacraments, Devotions &amp; Parish Life
            </h2>
            <p className="text-sm text-[#242424]/75">
              From daily Mass and devotions to youth formation and charitable outreach, discover how our parish lives the Catholic faith together.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {PARISH_ACTIVITIES.map((act, idx) => (
              <Link
                key={act.name}
                to={act.to}
                className="group py-4 border-t border-[#E6E0D4] flex flex-col justify-between hover:border-[#174C35] transition-colors"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-[#174C35] group-hover:text-[#D87535] transition-colors">
                      {String(idx + 1).padStart(2, '0')}. {act.name}
                    </h3>
                    <ArrowRight className="w-4 h-4 text-[#795238] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                  <p className="mt-1.5 text-sm text-[#242424]/75 leading-relaxed">{act.detail}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* H. Upcoming Events */}
      <section className="bg-[#FAF8F3] py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                Parish Calendar
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
                Upcoming Parish Events
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#174C35] hover:text-[#D87535] transition-colors"
            >
              <span>View All Events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {events.slice(0, 3).map((evt) => (
              <article
                key={evt.id}
                className="bg-white border border-[#E6E0D4] rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E6E0D4]">
                  <ParishImage
                    src={evt.imageUrl}
                    alt={evt.title}
                    fallbackTitle={evt.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#795238] font-bold">
                      {evt.category} <span aria-hidden="true">·</span> {evt.date}
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-[#174C35] leading-snug">
                      {evt.title}
                    </h3>
                    <p className="text-sm text-[#242424]/80 leading-relaxed line-clamp-3">
                      {evt.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E6E0D4] space-y-2 text-xs text-[#242424]/75">
                    <div className="flex items-center gap-2 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#795238]" />
                      <span>{evt.date}</span>
                      <span aria-hidden="true">·</span>
                      <Clock className="w-3.5 h-3.5 text-[#795238]" />
                      <span>{evt.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#795238]" />
                      <span>{evt.venue}</span>
                    </div>
                    <div className="pt-2">
                      <Link
                        to="/events"
                        className="inline-flex items-center gap-1.5 font-bold text-[#174C35] hover:text-[#D87535] transition-colors"
                      >
                        <span>Event Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* I. Parish Ministries Preview */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                Serve &amp; Belong
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
                Parish Ministries &amp; Societies
              </h2>
              <p className="text-sm sm:text-base text-[#242424]/80 leading-relaxed">
                Every member of the Body of Christ has a gift to share. Whether serving at the altar, singing in the choir, supporting families through CWO and CMO, or caring for neighbours with St. Vincent de Paul, there is a place for you.
              </p>
              <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#E6E0D4]">
                <ParishImage
                  src="/src/assets/images/catholic_youth_choir_nigeria_1796539140565.jpg"
                  alt="Nigerian Catholic parish choir and altar servers in liturgical vestments"
                  fallbackTitle="Parish Ministries"
                  className="w-full h-full object-cover"
                />
              </div>
              <Link
                to="/ministries"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors"
              >
                <span>Explore All Ministries</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              {ministries.slice(0, 8).map((min) => (
                <div key={min.id} className="pb-5 border-b border-[#E6E0D4]">
                  <p className="text-xs text-[#795238] font-bold">
                    {min.category} <span aria-hidden="true">·</span> <span className="tabular-nums">{min.meetingSchedule}</span>
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#174C35]">
                    {min.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#242424]/75 leading-relaxed">
                    {min.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* J. Scripture & Spiritual Reflection + K. Parish News */}
      <section className="bg-[#FAF8F3] py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Scripture Reflection */}
          <div className="lg:col-span-6 bg-white border border-[#E6E0D4] rounded-lg p-7 sm:p-10 space-y-5">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
              {content.dailyReflection.dateLabel}
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#174C35]">
              Scripture &amp; Spiritual Reflection
            </h2>
            <blockquote className="py-4 border-y border-[#E6E0D4] space-y-2">
              <p className="font-serif italic text-xl sm:text-2xl text-[#242424] leading-snug">
                “{content.dailyReflection.verseText}”
              </p>
              <footer className="text-xs font-bold text-[#795238]">
                — {content.dailyReflection.verseReference}
              </footer>
            </blockquote>
            <p className="text-sm text-[#242424]/85 leading-relaxed">
              {content.dailyReflection.reflection}
            </p>
            <div className="pt-3 border-t border-[#E6E0D4] space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#174C35]">
                Prayer of the Day
              </p>
              <p className="text-sm italic text-[#242424]/85 leading-relaxed">
                {content.dailyReflection.prayerOfTheDay}
              </p>
            </div>
            <p className="text-[11px] text-[#795238]/85">{content.dailyReflection.note}</p>
          </div>

          {/* News & Announcements */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                Parish Bulletin
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#174C35]">
                News &amp; Announcements
              </h2>
            </div>

            <div className="space-y-4 flex-1">
              {announcements.slice(0, 3).map((ann) => (
                <article key={ann.id} className="p-5 bg-white border border-[#E6E0D4] rounded-lg space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#795238]">
                    <span>
                      {ann.category} <span aria-hidden="true">·</span> {ann.publishedDate}
                    </span>
                    {ann.isUrgent && (
                      <span className="font-bold text-[#D87535]">Important Notice</span>
                    )}
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#174C35]">
                    {ann.title}
                  </h3>
                  <p className="text-sm text-[#242424]/80 leading-relaxed">{ann.summary}</p>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <Link
                to="/news"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#174C35] hover:text-[#D87535] transition-colors"
              >
                <span>Read All Announcements</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/prayer-requests"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#795238] hover:text-[#174C35] transition-colors"
              >
                <span>Submit a Prayer Intention</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* L. Support Our Parish */}
      <section className="bg-[#23643F] text-white py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Stewardship &amp; Generosity
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white" style={{ textWrap: 'balance' }}>
            {content.supportHeading}
          </h2>
          <p className="text-base text-white/90 max-w-2xl mx-auto leading-relaxed">
            {content.supportDescription}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/support"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#D87535] hover:bg-[#c36428] rounded transition-colors"
            >
              <span>Support Parish Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white border border-white/45 hover:bg-white/10 rounded transition-colors"
            >
              <span>Contact Parish for Giving Info</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
