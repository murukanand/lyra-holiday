require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Destination = require('./models/Destination');
const Package = require('./models/Package');
const Testimonial = require('./models/Testimonial');
const Setting = require('./models/Setting');

const futureDate = (daysFromNow) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(0, 0, 0, 0);
  return d;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // 1. Seed Initial Admin Account (NO public admin registration exists)
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@lyraholiday.com').toLowerCase();
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      await User.create({
        name: process.env.ADMIN_NAME || 'Lyra Master Admin',
        email: adminEmail,
        phone: process.env.ADMIN_PHONE || '+1-800-555-0199',
        password: process.env.ADMIN_PASSWORD || 'Admin@Lyra2026!',
        role: 'admin',
        isActive: true,
      });
      console.log(`Seeded Admin Account: ${adminEmail}`);
    } else {
      console.log(`Admin account already exists: ${adminEmail}`);
    }

    // 2. Seed Agency Settings
    const existingSettings = await Setting.findOne();
    if (!existingSettings) {
      await Setting.create({});
      console.log('Seeded default agency settings.');
    }

    // 3. Seed Popular Destinations
    const destCount = await Destination.countDocuments();
    if (destCount === 0) {
      await Destination.insertMany([
        {
          name: 'Maldives Lagoon',
          country: 'Maldives',
          description:
            'Crystal-clear turquoise lagoons, private overwater villas, and bespoke coral-reef dining experiences.',
          image: '/uploads/seed/hero-maldives.jpg',
          travelType: 'International',
          bestTimeToVisit: 'November – April',
          highlights: ['Overwater Villas', 'Sunset Yacht Cruise', 'Private Coral Snorkeling'],
          isPopular: true,
          isActive: true,
        },
        {
          name: 'Santorini',
          country: 'Greece',
          description:
            'Whitewashed cliffside suites, sapphire Aegean panoramas, and candlelit caldera sunset terraces.',
          image: '/uploads/seed/santorini-greece.jpg',
          travelType: 'International',
          bestTimeToVisit: 'May – October',
          highlights: ['Oia Sunset', 'Catamaran Caldera Tour', 'Volcanic Wine Tasting'],
          isPopular: true,
          isActive: true,
        },
        {
          name: 'Swiss Alps & Interlaken',
          country: 'Switzerland',
          description:
            'Snow-dusted Alpine peaks, panoramic glacier trains, and five-star lakeside timber chalets.',
          image: '/uploads/seed/swiss-alps.jpg',
          travelType: 'International',
          bestTimeToVisit: 'June – September & December – March',
          highlights: ['Jungfraujoch Peak', 'Glacier Express', 'Lake Brienz Cruise'],
          isPopular: true,
          isActive: true,
        },
        {
          name: 'Alleppey Backwaters',
          country: 'India',
          description:
            'Private luxury kettuvallam houseboats gliding through emerald palm-fringed lagoons and spice gardens.',
          image: '/uploads/seed/kerala-backwaters.jpg',
          travelType: 'Domestic',
          bestTimeToVisit: 'October – March',
          highlights: ['Private Luxury Houseboat', 'Ayurvedic Spa Retreat', 'Munnar Tea Estates'],
          isPopular: true,
          isActive: true,
        },
        {
          name: 'Dubai Marina & Downtown',
          country: 'UAE',
          description:
            'Architectural marvels, private Marina yacht charters, and starlit desert dune dining.',
          image: '/uploads/seed/dubai-skyline.jpg',
          travelType: 'International',
          bestTimeToVisit: 'November – March',
          highlights: ['Burj Khalifa VIP Lounge', 'Private Yacht Charter', 'Royal Desert Safari'],
          isPopular: true,
          isActive: true,
        },
        {
          name: 'Dal Lake & Gulmarg',
          country: 'India',
          description:
            'Ornate cedar shikara rides on mirror-still alpine lakes framed by the majestic Himalayas.',
          image: '/uploads/seed/kashmir-valley.jpg',
          travelType: 'Domestic',
          bestTimeToVisit: 'April – October',
          highlights: ['Heritage Houseboat Stay', 'Gulmarg Gondola', 'Mughal Gardens'],
          isPopular: true,
          isActive: true,
        },
      ]);
      console.log('Seeded 6 luxury destinations.');
    }

    // 4. Seed Published Travel Packages
    const pkgCount = await Package.countDocuments();
    if (pkgCount === 0) {
      await Package.insertMany([
        {
          title: 'Maldives Royal Overwater Retreat',
          destination: 'Maldives Lagoon',
          country: 'Maldives',
          description:
            'Indulge in five serene nights above crystal-clear waters with private seaplane transfers, glass-floor villa suites, underwater fine dining, and sunset dolphin cruises.',
          images: ['/uploads/seed/hero-maldives.jpg', '/uploads/seed/santorini-greece.jpg'],
          price: 3499,
          discountPrice: 2899,
          duration: { days: 6, nights: 5 },
          travelType: 'International',
          startingLocation: 'Male International Airport',
          endingLocation: 'Male International Airport',
          hotelDetails: '5-Star Azure Pearl Overwater Resort & Spa (Private Pool Villa)',
          transportation: 'Luxury Speedboat & Scenic Seaplane Roundtrip Transfers',
          foodFacilities: 'All-Inclusive Gourmet Breakfast, Sunset Tapas & Fine-Dining Dinners',
          amenities: [
            'Private Infinity Plunge Pool',
            '24/7 Personal Butler',
            'Complimentary Snorkeling Gear',
            'Couple Spa Session',
            'High-Speed Wi-Fi',
          ],
          maxTravellers: 10,
          availableDates: [futureDate(14), futureDate(28), futureDate(45), futureDate(60)],
          itinerary: [
            {
              day: 1,
              title: 'Arrival & Seaplane Transfer to Overwater Villa',
              description:
                'Warm champagne welcome at Male Airport followed by a scenic seaplane flight to your private overwater sanctuary.',
              meals: 'Welcome Drink & Dinner',
              stay: 'Azure Pearl Overwater Villa',
            },
            {
              day: 2,
              title: 'Coral Reef Snorkeling & Sandbank Picnic',
              description:
                'Guided marine biologist reef excursion and a private chef-curated lunch on an untouched white sandbank.',
              meals: 'Breakfast, Picnic Lunch & Dinner',
              stay: 'Azure Pearl Overwater Villa',
            },
            {
              day: 3,
              title: 'Ayurvedic Overwater Spa & Sunset Yacht Cruise',
              description:
                'Morning couple wellness ritual followed by an evening luxury catamaran sail watching spinner dolphins.',
              meals: 'Breakfast & Candlelight Dinner',
              stay: 'Azure Pearl Overwater Villa',
            },
            {
              day: 4,
              title: 'Leisure Lagoon Kayaking & Underwater Dining',
              description:
                'Full day at leisure in your plunge pool before an unforgettable five-course dinner beneath the ocean.',
              meals: 'Breakfast, Lunch & Underwater Dinner',
              stay: 'Azure Pearl Overwater Villa',
            },
            {
              day: 5,
              title: 'Island Hopping & Starlight Cinema',
              description:
                'Explore nearby local islands and end your evening with a private beachfront starlight cinema screening.',
              meals: 'Breakfast & BBQ Dinner',
              stay: 'Azure Pearl Overwater Villa',
            },
            {
              day: 6,
              title: 'Sunrise Breakfast & Departure',
              description:
                'Floating breakfast in your villa pool before seaplane transfer back to Male International Airport.',
              meals: 'Breakfast',
              stay: 'Checkout',
            },
          ],
          status: 'Published',
          isFeatured: true,
          isSpecialOffer: true,
        },
        {
          title: 'Santorini Caldera & Aegean Odyssey',
          destination: 'Santorini',
          country: 'Greece',
          description:
            'Experience the romance of the Greek Isles with cliffside suites in Oia, private catamaran voyages across the caldera, and curated Mediterranean gastronomy.',
          images: ['/uploads/seed/santorini-greece.jpg', '/uploads/seed/dubai-skyline.jpg'],
          price: 2799,
          discountPrice: 2399,
          duration: { days: 5, nights: 4 },
          travelType: 'International',
          startingLocation: 'Athens / Santorini Airport',
          endingLocation: 'Santorini Airport',
          hotelDetails: '5-Star Caldera Crown Cliffside Suites, Oia',
          transportation: 'Private Mercedes V-Class Chauffeur & Luxury Catamaran',
          foodFacilities: 'Daily Artisan Greek Breakfast & 2 Sunset Fine-Dining Experiences',
          amenities: [
            'Caldera View Heated Pool',
            'Private Airport Transfers',
            'Wine Tasting Tour',
            'Dedicated Concierge',
          ],
          maxTravellers: 12,
          availableDates: [futureDate(18), futureDate(35), futureDate(52)],
          itinerary: [
            {
              day: 1,
              title: 'Arrival in Oia & Caldera Welcome',
              description:
                'Private chauffeur pickup to Oia cliffside suite overlooking the Aegean with evening sunset champagne.',
              meals: 'Welcome Dinner',
              stay: 'Caldera Crown Suites',
            },
            {
              day: 2,
              title: 'Private Catamaran Caldera Cruise',
              description:
                'Sail past Red Beach, White Beach, and volcanic hot springs with freshly grilled seafood onboard.',
              meals: 'Breakfast & Onboard BBQ',
              stay: 'Caldera Crown Suites',
            },
            {
              day: 3,
              title: 'Ancient Akrotiri & Volcanic Vineyards',
              description:
                'Private guided historical tour followed by tasting rare Assyrtiko vintages overlooking the sea.',
              meals: 'Breakfast & Wine Pairing',
              stay: 'Caldera Crown Suites',
            },
            {
              day: 4,
              title: 'Fira Cliffs & Sunset Cliffside Dining',
              description:
                'Leisure stroll through boutique alleys and farewell gourmet dinner above the illuminated caldera.',
              meals: 'Breakfast & Farewell Dinner',
              stay: 'Caldera Crown Suites',
            },
            {
              day: 5,
              title: 'Morning Espresso & Departure',
              description: 'Private airport transfer for your onward flight.',
              meals: 'Breakfast',
              stay: 'Checkout',
            },
          ],
          status: 'Published',
          isFeatured: true,
          isSpecialOffer: false,
        },
        {
          title: 'Swiss Alps Panorama & Glacier Express',
          destination: 'Swiss Alps & Interlaken',
          country: 'Switzerland',
          description:
            'Journey across dramatic alpine valleys aboard first-class panoramic railcars, stay in lakeside heritage chalets, and ascend to Jungfraujoch Top of Europe.',
          images: ['/uploads/seed/swiss-alps.jpg', '/uploads/seed/kashmir-valley.jpg'],
          price: 3899,
          discountPrice: 3299,
          duration: { days: 7, nights: 6 },
          travelType: 'International',
          startingLocation: 'Zurich International Airport',
          endingLocation: 'Geneva / Zurich Airport',
          hotelDetails: '5-Star Grand Alpine Chalet & Spa, Interlaken & Zermatt',
          transportation: '1st Class Swiss Travel Pass, Glacier Express & Private Transfers',
          foodFacilities: 'Daily Swiss Buffet Breakfast & Traditional Alpine Fondue Evening',
          amenities: [
            '1st Class Panoramic Train',
            'Jungfraujoch Mountain Pass',
            'Thermal Spa Access',
            'English-Speaking Guide',
          ],
          maxTravellers: 16,
          availableDates: [futureDate(21), futureDate(40), futureDate(70)],
          itinerary: [
            {
              day: 1,
              title: 'Zurich Arrival & Lucerne Lakeside',
              description:
                'Private transfer to Lucerne, evening stroll across the Chapel Bridge and lakefront check-in.',
              meals: 'Dinner',
              stay: 'Lucerne Grand Hotel',
            },
            {
              day: 2,
              title: 'Interlaken & Lake Brienz Cruise',
              description:
                'Scenic train to Interlaken followed by a turquoise lake boat cruise.',
              meals: 'Breakfast',
              stay: 'Grand Alpine Chalet Interlaken',
            },
            {
              day: 3,
              title: 'Jungfraujoch – Top of Europe',
              description:
                'Cogwheel railway ascent through snow peaks to the Ice Palace and Sphinx Observatory.',
              meals: 'Breakfast & Alpine Lunch',
              stay: 'Grand Alpine Chalet Interlaken',
            },
            {
              day: 4,
              title: 'Zermatt & Matterhorn Views',
              description:
                'Travel into car-free Zermatt village with crisp views of the iconic Matterhorn.',
              meals: 'Breakfast & Fondue Dinner',
              stay: 'Matterhorn Lodge Zermatt',
            },
            {
              day: 5,
              title: 'Gornergrat Alpine Railway',
              description:
                'Morning cogwheel excursion overlooking 29 four-thousand-meter peaks.',
              meals: 'Breakfast',
              stay: 'Matterhorn Lodge Zermatt',
            },
            {
              day: 6,
              title: 'Glacier Express to St. Moritz / Zurich',
              description:
                'Full-day glass-domed train voyage crossing 291 bridges and 91 tunnels.',
              meals: 'Breakfast & 3-Course Train Lunch',
              stay: 'Zurich Luxury Hotel',
            },
            {
              day: 7,
              title: 'Swiss Chocolate Atelier & Departure',
              description: 'Morning artisanal chocolatier visit before airport transfer.',
              meals: 'Breakfast',
              stay: 'Checkout',
            },
          ],
          status: 'Published',
          isFeatured: true,
          isSpecialOffer: true,
        },
        {
          title: 'Kerala Emerald Backwaters & Spice Hills',
          destination: 'Alleppey Backwaters',
          country: 'India',
          description:
            'Glide across tranquil palm-fringed lagoons aboard a private luxury houseboat, unwind in Munnar misty tea plantations, and rejuvenate with authentic Ayurveda.',
          images: ['/uploads/seed/kerala-backwaters.jpg', '/uploads/seed/kashmir-valley.jpg'],
          price: 899,
          discountPrice: 749,
          duration: { days: 5, nights: 4 },
          travelType: 'Domestic',
          startingLocation: 'Cochin International Airport',
          endingLocation: 'Cochin International Airport',
          hotelDetails: '5-Star Spice Mist Resort Munnar & Private Gold-Class Houseboat',
          transportation: 'Private Chauffeur-Driven Luxury SUV & Private Houseboat',
          foodFacilities: 'Daily Breakfast + All Traditional Kerala Meals Onboard Houseboat',
          amenities: [
            'Private Air-Conditioned Houseboat',
            'Ayurvedic Wellness Massage',
            'Kathakali Cultural Show',
            'Tea Estate Guided Walk',
          ],
          maxTravellers: 14,
          availableDates: [futureDate(10), futureDate(22), futureDate(38)],
          itinerary: [
            {
              day: 1,
              title: 'Cochin Arrival to Munnar Misty Hills',
              description:
                'Scenic drive past cascading waterfalls to your luxury tea-plantation sanctuary.',
              meals: 'Dinner',
              stay: 'Spice Mist Resort Munnar',
            },
            {
              day: 2,
              title: 'Munnar Tea Museum & Echo Point',
              description:
                'Guided plantation walk, Eravikulam National Park views, and serene mountain sunset.',
              meals: 'Breakfast',
              stay: 'Spice Mist Resort Munnar',
            },
            {
              day: 3,
              title: 'Thekkady Spice Plantations',
              description:
                'Aromatic cardamom & pepper plantation tour and Periyar lake boat ride.',
              meals: 'Breakfast & Dinner',
              stay: 'Thekkady Heritage Villa',
            },
            {
              day: 4,
              title: 'Alleppey Luxury Houseboat Cruise',
              description:
                'Board your private crewed kettuvallam houseboat for sunset backwater cruising.',
              meals: 'Breakfast, Lunch & Dinner',
              stay: 'Private Gold-Class Houseboat',
            },
            {
              day: 5,
              title: 'Fort Kochi & Departure',
              description:
                'Disembark after breakfast for a brief Fort Kochi heritage stop before departure.',
              meals: 'Breakfast',
              stay: 'Checkout',
            },
          ],
          status: 'Published',
          isFeatured: true,
          isSpecialOffer: false,
        },
        {
          title: 'Dubai Royal Marina & Desert Escape',
          destination: 'Dubai Marina & Downtown',
          country: 'UAE',
          description:
            'Experience ultra-modern Arabian luxury with private yacht cruising in Dubai Marina, VIP Burj Khalifa At The Top access, and gourmet twilight dining in the desert dunes.',
          images: ['/uploads/seed/dubai-skyline.jpg', '/uploads/seed/hero-maldives.jpg'],
          price: 1999,
          discountPrice: 1649,
          duration: { days: 4, nights: 3 },
          travelType: 'International',
          startingLocation: 'Dubai International Airport (DXB)',
          endingLocation: 'Dubai International Airport (DXB)',
          hotelDetails: '5-Star Address Marina & Downtown Palace Hotel',
          transportation: 'Private Luxury Sedan Transfers & 60ft Private Yacht Charter',
          foodFacilities: 'Daily International Breakfast & Royal Desert BBQ Gala Dinner',
          amenities: [
            'Private Yacht Sunset Sail',
            'Burj Khalifa 148th Floor VIP',
            'Private 4x4 Desert Safari',
            'Airport Meet & Greet',
          ],
          maxTravellers: 12,
          availableDates: [futureDate(12), futureDate(26), futureDate(48)],
          itinerary: [
            {
              day: 1,
              title: 'DXB VIP Arrival & Marina Yacht Cruise',
              description:
                'Chauffeur check-in followed by an illuminated evening yacht sail along Palm Jumeirah.',
              meals: 'Welcome Yacht Canapes & Dinner',
              stay: 'Address Marina Hotel',
            },
            {
              day: 2,
              title: 'Downtown Icons & Royal Desert Safari',
              description:
                'Morning Burj Khalifa VIP lounge visit followed by an exclusive vintage Land Rover desert dinner.',
              meals: 'Breakfast & Desert Gala Dinner',
              stay: 'Address Marina Hotel',
            },
            {
              day: 3,
              title: 'Museum of the Future & Gold Souk',
              description:
                'Explore futuristic Dubai architecture and historic creekside heritage markets.',
              meals: 'Breakfast',
              stay: 'Address Marina Hotel',
            },
            {
              day: 4,
              title: 'Luxury Shopping & Departure',
              description: 'Leisure morning before private transfer to Dubai International Airport.',
              meals: 'Breakfast',
              stay: 'Checkout',
            },
          ],
          status: 'Published',
          isFeatured: false,
          isSpecialOffer: true,
        },
        {
          title: 'Kashmir Paradise Dal Lake & Gulmarg',
          destination: 'Dal Lake & Gulmarg',
          country: 'India',
          description:
            'Wake up to misty Himalayan reflections aboard a cedarwood heritage houseboat on Dal Lake, ride the Gulmarg Gondola above pine forests, and explore Pahalgam valleys.',
          images: ['/uploads/seed/kashmir-valley.jpg', '/uploads/seed/swiss-alps.jpg'],
          price: 999,
          discountPrice: 829,
          duration: { days: 6, nights: 5 },
          travelType: 'Domestic',
          startingLocation: 'Srinagar Airport',
          endingLocation: 'Srinagar Airport',
          hotelDetails: 'Luxury Cedarwood Heritage Houseboat & 5-Star Khyber Alpine Resort',
          transportation: 'Private Innova Crysta & Traditional Ornate Shikara',
          foodFacilities: 'Daily Breakfast & Authentic Kashmiri Wazwan Dinner',
          amenities: [
            'Sunset Shikara Ride',
            'Gulmarg Phase 2 Gondola Tickets',
            'Mughal Gardens Tour',
            'Heated Luxury Suites',
          ],
          maxTravellers: 15,
          availableDates: [futureDate(15), futureDate(30), futureDate(55)],
          itinerary: [
            {
              day: 1,
              title: 'Srinagar Arrival & Dal Lake Shikara',
              description:
                'Check into your carved cedarwood houseboat and glide across Dal Lake at sunset.',
              meals: 'Kahwa Welcome & Dinner',
              stay: 'Heritage Luxury Houseboat',
            },
            {
              day: 2,
              title: 'Mughal Gardens & Old Srinagar',
              description:
                'Visit Nishat Bagh, Shalimar Bagh, and artisan Kashmiri pashmina workshops.',
              meals: 'Breakfast & Wazwan Dinner',
              stay: 'Srinagar Grand Palace',
            },
            {
              day: 3,
              title: 'Gulmarg Alpine Meadows & Gondola',
              description:
                'Ascend above snow-dusted pine peaks on one of the highest cable cars in the world.',
              meals: 'Breakfast & Dinner',
              stay: 'Khyber Alpine Resort Gulmarg',
            },
            {
              day: 4,
              title: 'Pahalgam Valley of Shepherds',
              description:
                'Drive past saffron fields to Aru and Betaab valleys along the Lidder River.',
              meals: 'Breakfast & Dinner',
              stay: 'Pahalgam Riverside Resort',
            },
            {
              day: 5,
              title: 'Sonamarg Golden Meadow Excursion',
              description:
                'Day trip to the Glacier Valley before returning to Srinagar.',
              meals: 'Breakfast & Farewell Dinner',
              stay: 'Srinagar Grand Palace',
            },
            {
              day: 6,
              title: 'Morning Lakeside Tea & Departure',
              description: 'Private airport drop-off for your flight home.',
              meals: 'Breakfast',
              stay: 'Checkout',
            },
          ],
          status: 'Published',
          isFeatured: false,
          isSpecialOffer: true,
        },
      ]);
      console.log('Seeded 6 published holiday packages.');
    }

    // 5. Seed Approved Customer Testimonials
    const testCount = await Testimonial.countDocuments();
    if (testCount === 0) {
      await Testimonial.insertMany([
        {
          name: 'Elena & Marcus Vance',
          location: 'London, UK',
          packageTitle: 'Maldives Royal Overwater Retreat',
          rating: 5,
          comment:
            'Every single transfer, seaplane flight, and private dinner was choreographed to perfection. Lyra Holiday made our anniversary truly unforgettable.',
          isApproved: true,
        },
        {
          name: 'Aarav Mehta',
          location: 'Mumbai, India',
          packageTitle: 'Swiss Alps Panorama & Glacier Express',
          rating: 5,
          comment:
            'Seamless first-class rail passes, gorgeous chalet rooms, and instant concierge support whenever we had a question. Worth every penny.',
          isApproved: true,
        },
        {
          name: 'Sophia Laurent',
          location: 'Paris, France',
          packageTitle: 'Santorini Caldera & Aegean Odyssey',
          rating: 5,
          comment:
            'The private catamaran sunset sail across the caldera was pure magic. Best travel agency experience we have ever booked.',
          isApproved: true,
        },
        {
          name: 'Priya & Karthik Nair',
          location: 'Bengaluru, India',
          packageTitle: 'Kashmir Paradise Dal Lake & Gulmarg',
          rating: 5,
          comment:
            'From the carved houseboat on Dal Lake to the Gulmarg resort, Lyra Holiday delivered warmth, safety, and five-star comfort.',
          isApproved: true,
        },
      ]);
      console.log('Seeded 4 customer testimonials.');
    }

    console.log('LYRA HOLIDAY database seeding complete.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
