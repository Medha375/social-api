import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema({
  appId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User'
  },
  targetId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true 
  },
  targetType: { 
    type: String, 
    enum: ['post', 'comment'],
    required: true 
  },
}, { timestamps: true });

// Prevent duplicate likes
likeSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true });

export default mongoose.model('Like', likeSchema);