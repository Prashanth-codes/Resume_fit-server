const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  suggestions: [{
    type: String
  }],
  matchPercentage: {
    type: Number,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);