const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const auth = require('../middleware/authMiddleware');

// @route   GET /api/comments/:postId
// @desc    Get all comments for a specific post (Public)
router.get('/:postId', async (req, res) => {
  try {
    // Find all comments where the 'post' field matches the ID in the URL
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username') // Only grab the username, we don't need their email/password!
      .sort({ createdAt: -1 }); // Newest comments first
    
    res.json(comments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   POST /api/comments/:postId
// @desc    Add a comment to a post (Protected)
router.post('/:postId', auth, async (req, res) => {
  try {
    // 1. Verify the post actually exists before commenting on it
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // 2. Create the comment
    const newComment = new Comment({
      content: req.body.content,
      author: req.user, // From the auth middleware
      post: req.params.postId, // From the URL
    });

    const savedComment = await newComment.save();
    
    // Populate the author so the frontend immediately knows the commenter's username
    await savedComment.populate('author', 'username');
    
    res.status(201).json(savedComment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   DELETE /api/comments/:id
// @desc    Delete a comment (Protected)
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Ensure the user deleting the comment is the one who wrote it
    if (comment.author.toString() !== req.user) {
      return res.status(401).json({ message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;