import mongoose, { Schema, Document } from 'mongoose';

export interface IGroupDocument extends Document {
  name: string;
  description: string;
  avatar: string | null;
  owner: mongoose.Types.ObjectId;
  admins: mongoose.Types.ObjectId[];
  members: {
    user: mongoose.Types.ObjectId;
    role: 'owner' | 'admin' | 'member';
    joinedAt: Date;
  }[];
  inviteLink: string | null;
  isPublic: boolean;
}

const groupSchema = new Schema<IGroupDocument>(
  {
    name: {
      type: String,
      required: true,
      maxlength: 100,
      trim: true,
    },
    description: {
      type: String,
      maxlength: 500,
      default: '',
    },
    avatar: {
      type: String,
      default: null,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    admins: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        role: {
          type: String,
          enum: ['owner', 'admin', 'member'],
          default: 'member',
        },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    inviteLink: {
      type: String,
      unique: true,
      sparse: true,
      default: null,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

groupSchema.index({ name: 'text' });
groupSchema.index({ inviteLink: 1 }, { unique: true, sparse: true });

const Group = mongoose.model<IGroupDocument>('Group', groupSchema);
export default Group;
