import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { useParish } from '../context/ParishContext.tsx';

export function ContactPage() {
  const { data } = useParish();
  if (!data) return null;
  const { contact, parishName } = data.content;
  const whatsappClean = (contact.whatsappNumber || '').replace(/[^\d]/g, '');

  return (
    <div>
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Parish Office &amp; Pastoral Care
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            Contact Us
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            Reach out to {parishName} for sacramental arrangements, Mass intentions, pastoral visits, or parish enquiries.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF8F3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E6E0D4] rounded-lg p-7 space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Parish Information</h2>

              <div className="space-y-4 text-sm text-[#242424]/85">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#795238] shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-[#174C35]">Location</p>
                    <p>{contact.address}</p>
                    <p className="text-xs text-[#795238] mt-0.5">{contact.dioceseNote}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#795238] shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-[#174C35]">Telephone &amp; Office Hours</p>
                    <p className="tabular-nums">{contact.phone}</p>
                    <p className="text-xs text-[#242424]/70 mt-0.5">{contact.officeHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#795238] shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-[#174C35]">Email</p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="break-all hover:text-[#D87535] underline underline-offset-2"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>
              </div>

              {whatsappClean && (
                <div className="pt-4 border-t border-[#E6E0D4]">
                  <p className="text-xs text-[#795238] mb-3">
                    Need a quick answer from the Parish Office? Message us directly on WhatsApp.
                  </p>
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* General Enquiry Form */}
          <div className="lg:col-span-7">
            <EnquiryForm
              defaultEnquiryType="General Enquiry"
              heading="Write to the Parish Office"
              description="Send a message regarding Mass bookings, sacraments, parish registration, or diaspora connection."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
