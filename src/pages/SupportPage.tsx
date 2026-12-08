import { MessageCircle } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { useParish } from '../context/ParishContext.tsx';

export function SupportPage() {
  const { data } = useParish();
  if (!data) return null;
  const { content } = data;
  const whatsappClean = (content.contact.whatsappNumber || '').replace(/[^\d]/g, '');

  return (
    <div>
      <section className="bg-[#174C35] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">
            Stewardship &amp; Parish Projects
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
            {content.supportHeading}
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            {content.supportDescription}
          </p>
        </div>
      </section>

      <section className="bg-[#FAF8F3] py-16 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.donationProjects.map((proj) => (
              <div key={proj.id} className="bg-white border border-[#E6E0D4] rounded-lg p-6 space-y-3">
                <p className="text-xs font-bold text-[#795238]">{proj.statusNote}</p>
                <h2 className="font-serif text-2xl font-semibold text-[#174C35]">{proj.title}</h2>
                <p className="text-sm text-[#242424]/80 leading-relaxed">{proj.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E6E0D4] rounded-lg p-7 sm:p-9 space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#174C35]">
              Parish Giving &amp; Donation Information
            </h2>
            <p className="text-sm sm:text-base text-[#242424]/85 leading-relaxed whitespace-pre-line">
              {content.givingInstructions}
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Request Verified Giving Details via WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <EnquiryForm
            defaultEnquiryType="Parish Support & Giving"
            defaultSubject="Parish Project / Donation Enquiry"
            heading="Enquire About Supporting the Parish"
            description="Whether supporting from within Nigeria or from the diaspora, write to us to receive official parish giving details or discuss project sponsorship."
            enquiryTypes={['Parish Support & Giving', 'Harvest & Thanksgiving', 'Charity & St. Vincent de Paul']}
          />
        </div>
      </section>
    </div>
  );
}
