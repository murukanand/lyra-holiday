const Testimonial = require('../models/Testimonial');

// @desc    Get approved testimonials for public site
// @route   GET /api/testimonials
// @access  Public
const getPublicTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find({ isApproved: true }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: testimonials.length,
      testimonials,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all testimonials for Admin
// @route   GET /api/admin/testimonials
// @access  Private/Admin
const getAdminTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: testimonials.length,
      testimonials,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a testimonial (pending approval unless added by Admin)
// @route   POST /api/testimonials
// @access  Public
const submitTestimonial = async (req, res, next) => {
  try {
    const { name, location, packageTitle, rating, comment } = req.body;
    const testimonial = await Testimonial.create({
      name,
      location,
      packageTitle,
      rating: Number(rating) || 5,
      comment,
      isApproved: false,
    });
    res.status(201).json({
      success: true,
      message: 'Thank you for your review! It will be published after moderation.',
      testimonial,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin creates testimonial directly
// @route   POST /api/admin/testimonials
// @access  Private/Admin
const createAdminTestimonial = async (req, res, next) => {
  try {
    const { name, location, packageTitle, rating, comment, isApproved = true } = req.body;
    const testimonial = await Testimonial.create({
      name,
      location,
      packageTitle,
      rating: Number(rating) || 5,
      comment,
      isApproved,
    });
    res.status(201).json({
      success: true,
      message: 'Testimonial added.',
      testimonial,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update / approve testimonial
// @route   PUT /api/admin/testimonials/:id
// @access  Private/Admin
const updateTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found.' });
    }
    res.status(200).json({
      success: true,
      message: 'Testimonial updated.',
      testimonial,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete testimonial
// @route   DELETE /api/admin/testimonials/:id
// @access  Private/Admin
const deleteTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found.' });
    }
    res.status(200).json({ success: true, message: 'Testimonial deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicTestimonials,
  getAdminTestimonials,
  submitTestimonial,
  createAdminTestimonial,
  updateTestimonial,
  deleteTestimonial,
};
