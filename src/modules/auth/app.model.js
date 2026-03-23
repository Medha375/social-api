import mongoose from 'mongoose';

const appSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  clientId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  clientSecret: { 
    type: String, 
    required: true 
  },
  owner: { 
    type: String, 
    required: true 
  },
}, { timestamps: true });

export default mongoose.model('App', appSchema);