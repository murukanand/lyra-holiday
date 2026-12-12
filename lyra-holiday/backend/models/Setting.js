const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    agencyName: { type: String, default: 'LYRA HOLIDAY' },
    tagline: { type: String, default: 'Explore the World, Create Memories.' },
    email: { type: String, default: 'concierge@lyraholiday.com' },
    phone: { type: String, default: '+1 (800) 555-0199' },
    whatsappNumber: { type: String, default: '18005550199' },
    address: {
      type: String,
      default: '742 Sapphire Boulevard, Suite 1200, Marina District, NY 10004',
    },
    bankDetails: {
      type: String,
      default:
        'Bank: Royal Meridian Bank | Account Name: Lyra Holiday Pvt Ltd | Account No: 409281746502 | IFSC/SWIFT: RMBLUS33',
    },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com' },
      facebook: { type: String, default: 'https://facebook.com' },
      twitter: { type: String, default: 'https://x.com' },
      youtube: { type: String, default: 'https://youtube.com' },
    },
    childPriceRatio: {
      type: Number,
      default: 0.7, // Children priced at 70% of adult fare by default
      min: 0,
      max: 1,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Setting', settingSchema);
