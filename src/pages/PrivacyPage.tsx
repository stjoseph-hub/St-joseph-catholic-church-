import { useParish } from '../context/ParishContext.tsx';

export function PrivacyPage() {
  const { data } = useParish();
  const parishName = data?.content.parishName || 'St. Joseph Guardian of the Redeemer Catholic Church';

  return (
    <div>
      <section className="bg-[#174C35] text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="text-xs font-bold tracking-widest uppercase text-[#F3B082]">Legal &amp; Pastoral Care</p>
          <h1 className="font-serif text-4xl font-semibold text-white">Privacy Policy</h1>
        </div>
      </section>

      <section className="bg-[#FAF8F3] py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-[#E6E0D4] rounded-lg p-8 sm:p-10 space-y-6 text-sm sm:text-base text-[#242424]/85 leading-relaxed">
          <p>
            {parishName} respects the privacy and dignity of every parishioner, visitor, and friend who interacts with our digital home.
          </p>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Information You Share</h2>
            <p>
              When you submit a prayer request, sacrament preparation enquiry, ministry registration, or general parish message, your details are used solely by the Parish Priest and authorised Parish Office staff to pray for your intentions or respond to your pastoral request.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Confidentiality of Prayer Intentions</h2>
            <p>
              Anonymous prayer requests contain no personal identifiers. Personal prayer intentions and sacramental enquiries are never sold, published publicly without consent, or shared outside legitimate pastoral care.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Questions &amp; Updates</h2>
            <p>
              If you would like to update or remove any contact details submitted to the parish, please reach out through our Contact Us page.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
