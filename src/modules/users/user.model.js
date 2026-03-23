import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  appId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'App'
  },
  username: { 
    type: String, 
    required: true,
  },
  displayName: { 
    type: String, 
    required: true 
  },
  bio: { 
    type: String, 
    default: '' 
  },
  avatarUrl: { 
    type: String, 
    default: '' 
  },
  followerCount: { 
    type: Number, 
    default: 0 
  },
  followingCount: { 
    type: Number, 
    default: 0 
  },
}, { timestamps: true });

// Username must be unique per app
userSchema.index({ appId: 1, username: 1 }, { unique: true });

export default mongoose.model('User', userSchema);