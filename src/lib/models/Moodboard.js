import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  userEmail: String,
  destination: String,
  description: String,
  weather: {
    temperature: Number,
    description: String,
    windspeed: Number,
    humidity: Number
  },
  photos: [String],
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Moodboard || mongoose.model('Moodboard', schema)