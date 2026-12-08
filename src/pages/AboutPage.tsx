import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ParishImage } from '../components/ParishImage.tsx';
import { useParish } from '../context/ParishContext.tsx';

const CATHOLIC_PILLARS = [
  { title: 'The Holy Eucharist', body: 'The source and summit of our Christian life, uniting us with Christ and one another.' },
  { title: 'The Seven Sacraments', body: 'Celebrating God’s grace across every stage of life from Baptism to Anointing of the Sick.' },
  { title: 'Sacred Scripture', body: 'Listening to the living Word of God proclaimed in the liturgy and studied in community.' },
  { title: 'Apostolic Tradition', body: 'Handing down the authentic faith of the Catholic Church with reverence and fidelity.' },
  { title: 'A Life of Prayer', body: 'Nurturing personal devotion, the Holy Rosary, Eucharistic Adoration, and parish novenas.' },
  { title: 'Mary & the Saints', body: 'Honouring Our Blessed Mother and St. Joseph, Guardian of the Redeemer, as models of holiness.' },
  { title: 'Evangelisation', body: 'Sharing the joy of the Gospel warmly with neighbours, families, and the wider society.' },
  { title: 'Christian Service', body: 'Practising active charity toward the poor, sick, elderly, and vulnerable in our midst.' },
];

export function AboutPage() {
  const { data } = useParish();
  if (!data) return null;
  const { content } = data;

  return (
    <div>
      {/* Page Banner */}
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            {content.parishName}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            About Our Parish
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            Rooted in the Catholic faith, anchored in the Holy Eucharist, and growing together under the patronage of Saint Joseph.
          </p>
        </div>
      </section>

      {/* Our Parish + Mission & Vision */}
      <section className="bg-[#FAF8F3] py-16 lg:py-20 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">Our Identity</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
              Our Parish
            </h2>
            <div className="space-y-4 text-base text-[#242424]/85 leading-relaxed whitespace-pre-line">
              {content.aboutIntro}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-white border border-[#E6E0D4] rounded-lg space-y-2">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">Our Mission</p>
              <p className="text-sm sm:text-base text-[#242424]/85 leading-relaxed">{content.mission}</p>
            </div>
            <div className="p-6 bg-white border border-[#E6E0D4] rounded-lg space-y-2">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">Our Vision</p>
              <p className="text-sm sm:text-base text-[#242424]/85 leading-relaxed">{content.vision}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Patron: St. Joseph */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <figure>
              <div className="aspect-[3/4] max-w-md mx-auto overflow-hidden rounded-lg border border-[#E6E0D4]">
                <ParishImage
                  src={content.patronImageUrl}
                  alt="Sacred art of Saint Joseph Guardian of the Redeemer holding a lily and carpenter square"
                  fallbackTitle="St. Joseph Guardian of the Redeemer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="mt-2.5 text-center text-xs font-serif italic text-[#795238]">
                St. Joseph, Guardian of the Redeemer &amp; Patron of the Universal Church
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
              Our Patron Saint
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
              St. Joseph, Guardian of the Redeemer
            </h2>
            <p className="text-base text-[#242424]/85 leading-relaxed whitespace-pre-line">
              {content.patronDescription}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-[#E6E0D4] text-sm">
              <div>
                <p className="font-serif font-bold text-lg text-[#174C35]">Obedience</p>
                <p className="text-xs text-[#242424]/70">Prompt fidelity to God’s call</p>
              </div>
              <div>
                <p className="font-serif font-bold text-lg text-[#174C35]">Humility</p>
                <p className="text-xs text-[#242424]/70">Quiet, selfless stewardship</p>
              </div>
              <div>
                <p className="font-serif font-bold text-lg text-[#174C35]">Faithfulness</p>
                <p className="text-xs text-[#242424]/70">Guardian of the Holy Family</p>
              </div>
              <div>
                <p className="font-serif font-bold text-lg text-[#174C35]">Service</p>
                <p className="text-xs text-[#242424]/70">Dignity of daily labour</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Catholic Faith */}
      <section className="bg-[#FAF8F3] py-16 lg:py-20 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
              What We Believe &amp; Live
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
              Our Catholic Faith
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CATHOLIC_PILLARS.map((item) => (
              <div key={item.title} className="p-6 bg-white border border-[#E6E0D4] rounded-lg space-y-2">
                <h3 className="font-serif text-xl font-semibold text-[#174C35]">{item.title}</h3>
                <p className="text-sm text-[#242424]/80 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Parish Priest & Parish History */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Parish Priest */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4">
              <div className="aspect-[3/4] max-w-sm mx-auto overflow-hidden rounded-lg border border-[#E6E0D4]">
                <ParishImage
                  src={content.priest.photoUrl}
                  alt={content.priest.name}
                  fallbackTitle={content.priest.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                {content.priest.title}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
                {content.priest.name}
              </h2>
              <p className="text-sm sm:text-base text-[#242424]/80 leading-relaxed">
                {content.priest.biography}
              </p>
              <blockquote className="p-6 bg-[#FAF8F3] border border-[#E6E0D4] rounded-lg space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#174C35]">
                  Pastoral Message to Parishioners
                </p>
                <p className="font-serif italic text-xl text-[#242424] leading-relaxed">
                  “{content.priest.messageToParishioners}”
                </p>
              </blockquote>
            </div>
          </div>

          {/* Parish History */}
          <div className="pt-12 border-t border-[#E6E0D4] grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">Heritage</p>
              <h2 className="font-serif text-3xl font-semibold text-[#174C35]">Parish History</h2>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <p className="text-base text-[#242424]/85 leading-relaxed whitespace-pre-line">
                {content.parishHistory}
              </p>
              <p className="text-xs text-[#795238]">
                Diocese / Location Note: {content.contact.dioceseNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Community Gallery */}
      <section className="bg-[#FAF8F3] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">Fellowship</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
                Our Parish Community
              </h2>
            </div>
            <Link
              to="/ministries"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#174C35] hover:text-[#D87535]"
            >
              <span>Join a Parish Ministry</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#E6E0D4]">
              <ParishImage
                src={content.welcomeImageUrl}
                alt="Parish families greeting each other in the courtyard"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#E6E0D4]">
              <ParishImage
                src="/src/assets/images/catholic_youth_choir_nigeria_1796539140565.jpg"
                alt="Parish choir and altar servers during liturgy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#E6E0D4]">
              <ParishImage
                src={content.heroImageUrl}
                alt="Parish congregation gathered for Holy Mass"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
