const crypto = require('crypto');

const generateBookingId = () => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `LYRA-${datePart}-${randomPart}`;
};

module.exports = generateBookingId;
