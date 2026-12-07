const express = require('express');
const Career = require('../models/Career');

const router = express.Router();

// GET /api/careers - Fetch all career entries from MongoDB
router.get('/', async (req, res) => {
  try {
    const entries = await Career.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: entries.length,
      data: entries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch career entries from database.',
      error: error.message,
    });
  }
});

// POST /api/careers - Save a new career entry to MongoDB
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, city, message } = req.body;

    if (!name || !email || !city || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, city, and message are required.',
      });
    }

    const entry = await Career.create({ name, email, phone, city, message });

    res.status(201).json({
      success: true,
      message: 'Career application submitted successfully!',
      data: entry,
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
      message: 'Failed to save career application.',
      error: error.message,
    });
  }
});

// DELETE /api/careers/:id - Delete a career entry by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Career.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Career entry not found.',
      });
    }
    res.json({
      success: true,
      message: 'Career entry deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete career entry.',
      error: error.message,
    });
  }
});

module.exports = router;

