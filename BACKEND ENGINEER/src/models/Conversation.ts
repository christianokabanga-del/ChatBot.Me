import mongoose, { Schema, Document } from 'mongoose';

export interface IConversationDocument extends Document {
  participants: mongoose.Types.ObjectId[];
  isGroup: boolean;
  group: mongoose.Types.ObjectId | null;
  lastMessage: {
    content: string;
    sender: mongoose.Types.ObjectId;
    sentAt: Date;
  } | null;
  unreadCount: { userId: mongoose.Types.ObjectId; count: number }[];
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversationDocument>(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    isGroup: {
      type: Boolean,
      default: false,
    },
    group: {
      type: Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
    },
    lastMessage: {
      content: { type: String },
      sender: { type: Schema.Types.ObjectId, ref: 'User' },
      sentAt: { type: Date },
    },
    unreadCount: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        count: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });
conversationSchema.index({ 'lastMessage.sentAt': -1 });

const Conversation = mongoose.model<IConversationDocument>('Conversation', conversationSchema);
export default Conversation;
