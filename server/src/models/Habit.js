const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name must be at most 60 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Description must be at most 200 characters'],
      default: '',
    },
    color: {
      type: String,
      match: [/^#[0-9a-fA-F]{6}$/, 'Color must be a hex value like #4f46e5'],
      default: '#4f46e5',
    },
    // Completed days as YYYY-MM-DD strings. Strings avoid timezone drift
    // between the user's local day and the server's UTC day.
    completions: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Habit', habitSchema);
