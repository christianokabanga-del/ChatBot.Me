import User from '../models/User';
import Conversation from '../models/Conversation';
import Message from '../models/Message';
import Group from '../models/Group';
import AppError from '../utils/AppError';
import { hashPassword, comparePassword } from '../utils/hashPassword';

export const getCurrentUser = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const updateProfile = async (userId: string, updates: { displayName?: string; bio?: string; avatar?: string }) => {
  const user = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true, runValidators: true });
  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const searchUsers = async (query: string, page: number, limit: number, excludeUserId: string) => {
  const skip = (page - 1) * limit;

  const searchRegex = new RegExp(query, 'i');

  const [users, totalCount] = await Promise.all([
    User.find({
      $and: [
        {
          $or: [
            { username: searchRegex },
            { displayName: searchRegex },
          ],
        },
        { _id: { $ne: excludeUserId } },
      ],
    })
      .select('username displayName avatar bio isOnline lastSeen')
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments({
      $and: [
        {
          $or: [
            { username: searchRegex },
            { displayName: searchRegex },
          ],
        },
        { _id: { $ne: excludeUserId } },
      ],
    }),
  ]);

  return { users, totalCount, page, limit };
};

export const updateSettings = async (userId: string, settings: { theme?: string; notifications?: boolean; soundEnabled?: boolean }) => {
  const update: Record<string, unknown> = {};
  if (settings.theme !== undefined) update['settings.theme'] = settings.theme;
  if (settings.notifications !== undefined) update['settings.notifications'] = settings.notifications;
  if (settings.soundEnabled !== undefined) update['settings.soundEnabled'] = settings.soundEnabled;

  const user = await User.findByIdAndUpdate(userId, { $set: update }, { new: true });
  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const blockUser = async (userId: string, blockUserId: string) => {
  if (userId === blockUserId) {
    throw new AppError('Cannot block yourself', 400);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $addToSet: { blockedUsers: blockUserId } },
    { new: true }
  );

  if (!user) throw new AppError('User not found', 404);

  // Delete conversation between the two users
  await Conversation.deleteMany({
    isGroup: false,
    participants: { $all: [userId, blockUserId] },
  });

  return user;
};

export const unblockUser = async (userId: string, unblockUserId: string) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $pull: { blockedUsers: unblockUserId } },
    { new: true }
  );

  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const getBlockedUsers = async (userId: string, page: number, limit: number) => {
  const skip = (page - 1) * limit;

  const user = await User.findById(userId)
    .populate({
      path: 'blockedUsers',
      select: 'username displayName avatar',
      options: { skip, limit },
    })
    .lean();

  if (!user) throw new AppError('User not found', 404);

  const totalCount = user.blockedUsers?.length || 0;

  return { blockedUsers: user.blockedUsers, totalCount, page, limit };
};

export const deleteAccount = async (userId: string, password: string) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new AppError('User not found', 404);

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new AppError('Invalid password', 401);

  // Delete user data
  await Promise.all([
    Message.deleteMany({ sender: userId }),
    Conversation.deleteMany({ participants: userId }),
    Group.updateMany({}, { $pull: { members: { user: userId }, admins: userId } }),
    User.findByIdAndDelete(userId),
  ]);
};
