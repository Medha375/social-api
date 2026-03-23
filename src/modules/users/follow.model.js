import mongoose from 'mongoose';

const followSchema = new mongoose.Schema({
  appId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true 
  },
  followerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User'
  },
  followingId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User'
  },
}, { timestamps: true });

// Prevent duplicate follows
followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });

export default mongoose.model('Follow', followSchema);
