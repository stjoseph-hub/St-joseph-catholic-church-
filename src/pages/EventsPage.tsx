import { useState } from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { ParishImage } from '../components/ParishImage.tsx';
import { useParish } from '../context/ParishContext.tsx';

export function EventsPage() {
  const { data } = useParish();
  const [selectedEvent, setSelectedEvent] = useState('');

  if (!data) return null;

  function handleEnquire(eventTitle: string) {
    setSelectedEvent(eventTitle);
    document.getElementById('event-enquiry')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div>
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Parish Calendar
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            Upcoming Parish Events
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            Feast days, nights of adoration, parish retreats, harvests, and community programmes.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF8F3] py-16 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {data.events.length === 0 ? (
            <div className="p-12 bg-white border border-[#E6E0D4] rounded-lg text-center">
              <p className="font-serif text-2xl text-[#174C35]">No upcoming events posted yet</p>
              <p className="mt-2 text-sm text-[#242424]/75">
                Please check back soon or contact the Parish Office for upcoming liturgical programmes.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {data.events.map((evt) => (
                <article
                  key={evt.id}
                  className="bg-white border border-[#E6E0D4] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
                >
                  <div className="lg:col-span-4 min-h-[220px]">
                    <ParishImage
                      src={evt.imageUrl}
                      alt={evt.title}
                      fallbackTitle={evt.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-[#795238]">
                        {evt.category} <span aria-hidden="true">·</span> {evt.date}
                      </p>
                      <h2 className="font-serif text-3xl font-semibold text-[#174C35]">{evt.title}</h2>
                      <p className="text-sm sm:text-base text-[#242424]/85 leading-relaxed">
                        {evt.description}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#E6E0D4] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#242424]/80 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#795238]" />
                          {evt.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#795238]" />
                          {evt.time}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#795238]" />
                          {evt.venue}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEnquire(evt.title)}
                        className="px-4 py-2 text-xs font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors cursor-pointer"
                      >
                        Enquire About Event
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="event-enquiry" className="bg-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <EnquiryForm
            key={selectedEvent}
            defaultEnquiryType="Parish Event"
            defaultSubject={selectedEvent ? `Event Enquiry: ${selectedEvent}` : 'Parish Event Enquiry'}
            heading="Event & Programme Enquiry"
            description="Ask about participation, volunteering, or programme schedules for any parish event."
            enquiryTypes={['Parish Event', 'Retreat / Parish Mission', 'Volunteer / Sponsorship']}
          />
        </div>
      </section>
    </div>
  );
}
