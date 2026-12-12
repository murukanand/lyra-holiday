import { Link } from 'react-router-dom';
import { FiAward, FiCompass, FiHeart, FiShield } from 'react-icons/fi';

const AboutPage = () => {
  return (
    <div>
      <section className="bg-navy-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
            Our Story
          </span>
          <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">
            Crafting Timeless Journeys Since 2016
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-300">
            LYRA HOLIDAYS was founded with a singular promise: to turn complex international and
            domestic travel into effortless, deeply memorable experiences.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl shadow-luxury">
            <img
              src="/uploads/seed/santorini-greece.jpg"
              alt="Lyra Holidays Experiences"
              className="h-96 w-full object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Luxury Hospitality
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-950">
              Designed Around Discerning Travellers
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Whether you envision waking up above a turquoise Maldivian lagoon, riding first-class
              across the Swiss Alps, or gliding through tranquil Kerala backwaters, our travel
              specialists design every transfer, hotel stay, and private excursion with care.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { icon: FiCompass, label: 'Curated Routes', sub: '50+ Countries & Regions' },
                { icon: FiShield, label: 'Protected Bookings', sub: 'Verified Pricing & Support' },
                { icon: FiAward, label: '5-Star Partners', sub: 'Premier Hotels & Airlines' },
                { icon: FiHeart, label: '99% Satisfaction', sub: 'Trusted by Families & Couples' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
                  <Icon className="h-5 w-5 text-gold-600" />
                  <h4 className="mt-2 font-semibold text-navy-950">{label}</h4>
                  <p className="text-xs text-slate-500">{sub}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/packages" className="btn-gold">
                Explore Travel Packages
              </Link>
              <Link to="/contact" className="btn-navy">
                Speak with Concierge
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
