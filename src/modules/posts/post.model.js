import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  appId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'App'
  },
  authorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User'
  },
  text: { 
    type: String, 
    default: '' 
  },
  mediaUrls: [{ 
    type: String 
  }],
  likeCount: { 
    type: Number, 
    default: 0 
  },
  commentCount: { 
    type: Number, 
    default: 0 
  },
}, { timestamps: true });

export default mongoose.model('Post', postSchema);