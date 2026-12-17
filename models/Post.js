const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Product News',
      'Program Update',
      'Education',
      'Public Safety',
      'Healthcare',
      'Wellness',
      'Community'
    ]
  },
  date: {
    type: Date,
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 10000
  },
  image: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Post', postSchema);