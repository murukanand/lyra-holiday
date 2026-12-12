const Enquiry = require('../models/Enquiry');

// @desc    Submit a contact enquiry
// @route   POST /api/enquiries
// @access  Public
const createEnquiry = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !phone || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'All enquiry fields are required.',
      });
    }

    const enquiry = await Enquiry.create({ name, email, phone, subject, message });

    res.status(201).json({
      success: true,
      message: 'Thank you for contacting Lyra Holiday. Our travel concierge will respond shortly.',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all enquiries for Admin
// @route   GET /api/admin/enquiries
// @access  Private/Admin
const getAdminEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update enquiry status / admin note
// @route   PUT /api/admin/enquiries/:id
// @access  Private/Admin
const updateEnquiry = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status, adminNote },
      { new: true, runValidators: true }
    );
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }
    res.status(200).json({
      success: true,
      message: 'Enquiry updated successfully.',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete enquiry
// @route   DELETE /api/admin/enquiries/:id
// @access  Private/Admin
const deleteEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }
    res.status(200).json({ success: true, message: 'Enquiry deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEnquiry,
  getAdminEnquiries,
  updateEnquiry,
  deleteEnquiry,
};
