const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Please add some content'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // This tells Mongoose that this ID belongs to the User collection
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Post', postSchema);