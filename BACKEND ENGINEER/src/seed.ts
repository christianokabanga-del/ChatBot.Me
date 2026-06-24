import mongoose from 'mongoose';
import { connectDB, env } from './config';
import { hashPassword } from './utils/hashPassword';
import User from './models/User';
import Conversation from './models/Conversation';
import Message from './models/Message';

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
  ]);

  console.log('Creating seed users...');
  const password = await hashPassword('Password123');

  const alice = await User.create({
    username: 'alice',
    email: 'alice@test.com',
    password,
    displayName: 'Alice Johnson',
    isVerified: true,
  });

  const bob = await User.create({
    username: 'bob',
    email: 'bob@test.com',
    password,
    displayName: 'Bob Smith',
    isVerified: true,
  });

  const charlie = await User.create({
    username: 'charlie',
    email: 'charlie@test.com',
    password,
    displayName: 'Charlie Brown',
    isVerified: true,
  });

  console.log('Creating conversations...');
  const convAB = await Conversation.create({
    participants: [alice._id, bob._id],
    isGroup: false,
    unreadCount: [
      { userId: alice._id, count: 0 },
      { userId: bob._id, count: 0 },
    ],
  });

  const convAC = await Conversation.create({
    participants: [alice._id, charlie._id],
    isGroup: false,
    unreadCount: [
      { userId: alice._id, count: 0 },
      { userId: charlie._id, count: 0 },
    ],
  });

  console.log('Creating messages...');
  const msg1 = await Message.create({
    conversation: convAB._id,
    sender: alice._id,
    content: 'Hey Bob! How are you?',
    messageType: 'text',
  });

  const msg2 = await Message.create({
    conversation: convAB._id,
    sender: bob._id,
    content: 'Hi Alice! I am doing great, thanks!',
    messageType: 'text',
  });

  const msg3 = await Message.create({
    conversation: convAB._id,
    sender: alice._id,
    content: 'Want to grab coffee later?',
    messageType: 'text',
  });

  convAB.lastMessage = {
    content: 'Want to grab coffee later?',
    sender: alice._id,
    sentAt: (msg3 as any).createdAt,
  };
  await convAB.save();

  const msg4 = await Message.create({
    conversation: convAC._id,
    sender: charlie._id,
    content: 'Hey Alice, welcome to the chat!',
    messageType: 'text',
  });

  convAC.lastMessage = {
    content: 'Hey Alice, welcome to the chat!',
    sender: charlie._id,
    sentAt: (msg4 as any).createdAt,
  };
  await convAC.save();

  console.log('Seed complete!');
  console.log('Test users:');
  console.log('  alice@test.com / Password123');
  console.log('  bob@test.com / Password123');
  console.log('  charlie@test.com / Password123');

  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
