import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';
import env from '../config/env';
import AppError from '../utils/AppError';
import User from '../models/User';
import Group from '../models/Group';
import Message from '../models/Message';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

const uploadStream = (buffer: Buffer, folder: string, options: Record<string, unknown> = {}): Promise<any> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, ...options },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

export const uploadFile = async (file: Express.Multer.File) => {
  const typeMap: Record<string, string> = {
    'image/jpeg': 'images',
    'image/png': 'images',
    'image/gif': 'images',
    'image/webp': 'images',
    'video/mp4': 'videos',
    'video/quicktime': 'videos',
    'video/webm': 'videos',
    'audio/mpeg': 'audio',
    'audio/wav': 'audio',
    'audio/ogg': 'audio',
    'application/pdf': 'documents',
    'application/msword': 'documents',
    'text/plain': 'documents',
    'application/zip': 'documents',
  };

  const folder = typeMap[file.mimetype] || 'others';
  const result = await uploadStream(file.buffer, `chatbot/messages/${folder}`);

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format,
    bytes: result.bytes,
    width: result.width || null,
    height: result.height || null,
    duration: result.duration || null,
  };
};

export const uploadUserAvatar = async (file: Express.Multer.File, userId: string) => {
  const result = await uploadStream(file.buffer, 'chatbot/users/avatars', {
    width: 400,
    height: 400,
    crop: 'fill',
  });

  await User.findByIdAndUpdate(userId, { avatar: result.secure_url });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

export const uploadGroupAvatar = async (file: Express.Multer.File, groupId: string, userId: string) => {
  const group = await Group.findById(groupId);
  if (!group) throw new AppError('Group not found', 404);

  const isAdmin = group.admins.some((a) => a.toString() === userId) || group.owner.toString() === userId;
  if (!isAdmin) throw new AppError('Only admins can update group avatar', 403);

  const result = await uploadStream(file.buffer, 'chatbot/groups/avatars', {
    width: 400,
    height: 400,
    crop: 'fill',
  });

  group.avatar = result.secure_url;
  await group.save();

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

export const deleteMedia = async (publicId: string, userId: string) => {
  const message = await Message.findOne({ mediaPublicId: publicId });
  if (!message) throw new AppError('Media not found', 404);

  if (message.sender.toString() !== userId) {
    throw new AppError('You can only delete your own media', 403);
  }

  await cloudinary.uploader.destroy(publicId);
  message.mediaUrl = null;
  message.mediaPublicId = null;
  await message.save();

  return { message: 'Media deleted' };
};
