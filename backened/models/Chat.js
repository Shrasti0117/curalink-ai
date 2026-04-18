import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    detectedDisease: {
      type: String,
      default: ''
    },
    intent: {
      type: String,
      default: ''
    },
    sources: [
      {
        type: String,
        trim: true
      }
    ]
  },
  {
    timestamps: true
  }
);

const chatSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
      trim: true
    },
    detectedDisease: {
      type: String,
      default: '',
      index: true
    },
    intent: {
      type: String,
      default: ''
    },
    messages: {
      type: [messageSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export default mongoose.model('Chat', chatSchema);
