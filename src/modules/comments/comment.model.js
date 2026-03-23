import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  appId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true 
  },
  postId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'Post'
  },
  authorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User'
  },
  text: { 
    type: String, 
    required: true 
  },
  likeCount: { 
    type: Number, 
    default: 0 
  },
}, { timestamps: true });

export default mongoose.model('Comment', commentSchema);