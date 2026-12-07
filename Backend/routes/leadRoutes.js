const express = require('express');
const Lead = require('../models/Lead');

const router = express.Router();

// GET /api/leads - Fetch all enquiry leads from MongoDB
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: leads.length,
      data: leads,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leads from database.',
      error: error.message,
    });
  }
});

// POST /api/leads - Save a new enquiry lead to MongoDB
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.',
      });
    }

    const lead = await Lead.create({ name, email, phone, message });

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully!',
      data: lead,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to save enquiry.',
      error: error.message,
    });
  }
});

// DELETE /api/leads/:id - Delete a lead by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Lead.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found.',
      });
    }
    res.json({
      success: true,
      message: 'Lead deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete lead.',
      error: error.message,
    });
  }
});

module.exports = router;

