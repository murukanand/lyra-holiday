const Setting = require('../models/Setting');

// @desc    Get agency settings (public contact & brand info)
// @route   GET /api/settings
// @access  Public
const getSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update agency settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
const updateSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting();
    }

    const fields = [
      'agencyName',
      'tagline',
      'email',
      'phone',
      'whatsappNumber',
      'address',
      'bankDetails',
      'socialLinks',
      'childPriceRatio',
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    await settings.save();

    res.status(200).json({
      success: true,
      message: 'Agency settings updated successfully.',
      settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSettings, updateSettings };
