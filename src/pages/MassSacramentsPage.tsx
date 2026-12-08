import { useState } from 'react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { ParishImage } from '../components/ParishImage.tsx';
import { useParish } from '../context/ParishContext.tsx';

export function MassSacramentsPage() {
  const { data } = useParish();
  const [selectedSacrament, setSelectedSacrament] = useState('Baptism Preparation');

  if (!data) return null;
  const { content } = data;

  const sacraments = [
    {
      id: 'baptism',
      title: 'Baptism',
      enquiryType: 'Baptism Preparation',
      body: content.sacramentDetails.baptism,
    },
    {
      id: 'first-communion',
      title: 'First Holy Communion',
      enquiryType: 'First Holy Communion',
      body: content.sacramentDetails.firstCommunion,
    },
    {
      id: 'confirmation',
      title: 'Confirmation',
      enquiryType: 'Confirmation',
      body: content.sacramentDetails.confirmation,
    },
    {
      id: 'marriage',
      title: 'Holy Matrimony (Marriage)',
      enquiryType: 'Marriage Preparation',
      body: content.sacramentDetails.marriage,
    },
    {
      id: 'anointing',
      title: 'Anointing of the Sick',
      enquiryType: 'Anointing of the Sick / Pastoral Visit',
      body: content.sacramentDetails.anointingOfSick,
    },
  ];

  function handleSelectSacrament(type: string) {
    setSelectedSacrament(type);
    const el = document.getElementById('sacrament-enquiry');
    el?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Worship &amp; Grace
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            Mass &amp; Sacraments
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            Schedules for Holy Mass, Confession, Eucharistic Adoration, and sacramental preparation at {content.parishName}.
          </p>
        </div>
      </section>

      {/* Mass Schedule */}
      <section className="bg-white py-16 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
              Liturgical Schedule
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
              Holy Mass Times
            </h2>
            <p className="text-sm text-[#242424]/75">
              Special Masses and Holy Days of Obligation are announced in the Sunday bulletin and on our News &amp; Announcements page. All times can be updated by the Parish Administrator.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#E6E0D4] rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F3] border-b border-[#E6E0D4] text-xs font-bold uppercase tracking-wider text-[#795238]">
                  <th className="py-3.5 px-5">Celebration</th>
                  <th className="py-3.5 px-5">Day / Frequency</th>
                  <th className="py-3.5 px-5">Time</th>
                  <th className="py-3.5 px-5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E0D4] text-sm">
                {content.massSchedules.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="py-4 px-5 font-serif text-lg font-semibold text-[#174C35]">{m.label}</td>
                    <td className="py-4 px-5 text-[#242424]">{m.dayOrFrequency}</td>
                    <td className="py-4 px-5 font-bold text-[#242424] tabular-nums">{m.time}</td>
                    <td className="py-4 px-5 text-[#242424]/75">{m.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Confession & Eucharistic Adoration */}
      <section className="bg-[#FAF8F3] py-16 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Confession */}
          <div id="confession" className="bg-white border border-[#E6E0D4] rounded-lg p-7 sm:p-9 space-y-5">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
              Sacrament of Reconciliation
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#174C35]">Confession</h2>
            <p className="text-sm text-[#242424]/85 leading-relaxed">{content.confessionGuide}</p>
            <div className="pt-2 space-y-2.5 border-t border-[#E6E0D4]">
              {content.confessionSchedules.map((c) => (
                <div key={c.id} className="flex flex-wrap justify-between gap-2 text-sm tabular-nums">
                  <div>
                    <span className="font-bold text-[#174C35]">{c.label}</span>
                    <span className="text-[#242424]/70"> · {c.dayOrFrequency}</span>
                  </div>
                  <span className="font-bold text-[#242424]">{c.time}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleSelectSacrament('Confession / Spiritual Direction')}
              className="text-xs font-bold text-[#D87535] hover:text-[#174C35] underline underline-offset-4 cursor-pointer"
            >
              Request an appointment with a priest →
            </button>
          </div>

          {/* Adoration */}
          <div id="adoration" className="bg-white border border-[#E6E0D4] rounded-lg overflow-hidden flex flex-col">
            <div className="h-52 overflow-hidden">
              <ParishImage
                src="/src/assets/images/eucharistic_adoration_monstrance_1796539139172.jpg"
                alt="Blessed Sacrament in a gold monstrance during Eucharistic Adoration"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 sm:p-9 space-y-4 flex-1">
              <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
                Devotion to the Blessed Sacrament
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#174C35]">
                Eucharistic Adoration
              </h2>
              <p className="text-sm text-[#242424]/85 leading-relaxed">{content.adorationDescription}</p>
              <div className="pt-2 space-y-2.5 border-t border-[#E6E0D4]">
                {content.adorationSchedules.map((a) => (
                  <div key={a.id} className="flex flex-wrap justify-between gap-2 text-sm tabular-nums">
                    <div>
                      <span className="font-bold text-[#174C35]">{a.label}</span>
                      <span className="text-[#242424]/70"> · {a.dayOrFrequency}</span>
                    </div>
                    <span className="font-bold text-[#242424]">{a.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sacraments Preparation Guide */}
      <section className="bg-white py-16 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold tracking-widest uppercase text-[#795238]">
              Sacramental Life
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#174C35]">
              Preparing for the Sacraments
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sacraments.map((sac) => (
              <div key={sac.id} id={sac.id} className="p-6 sm:p-7 bg-[#FAF8F3] border border-[#E6E0D4] rounded-lg flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#174C35]">{sac.title}</h3>
                  <p className="text-sm text-[#242424]/85 leading-relaxed">{sac.body}</p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => handleSelectSacrament(sac.enquiryType)}
                    className="text-xs font-bold text-[#174C35] hover:text-[#D87535] underline underline-offset-4 cursor-pointer"
                  >
                    Enquire about {sac.title} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sacrament Enquiry Form */}
      <section id="sacrament-enquiry" className="bg-[#FAF8F3] py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <EnquiryForm
            key={selectedSacrament}
            defaultEnquiryType={selectedSacrament}
            defaultSubject={`Sacrament Enquiry: ${selectedSacrament}`}
            heading="Sacramental Preparation Enquiry"
            description="Reach out to the Parish Office or Catechism Desk for Baptism, First Communion, Confirmation, Marriage, or Sick Calls."
            enquiryTypes={[
              'Baptism Preparation',
              'First Holy Communion',
              'Confirmation',
              'Marriage Preparation',
              'Anointing of the Sick / Pastoral Visit',
              'Confession / Spiritual Direction',
            ]}
          />
        </div>
      </section>
    </div>
  );
}
