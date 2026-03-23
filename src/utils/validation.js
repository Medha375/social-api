import { z } from 'zod';

export const registerAppSchema = z.object({
  name: z.string().min(1, 'name is required').max(100),
  owner: z.string().min(1, 'owner is required').max(100),
});

export const getTokenSchema = z.object({
  clientId: z.string().min(1, 'clientId is required'),
  clientSecret: z.string().min(1, 'clientSecret is required'),
});

export const createUserSchema = z.object({
  username: z.string().min(3, 'username must be at least 3 characters').max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'username can only contain letters, numbers and underscores'),
  displayName: z.string().min(1, 'displayName is required').max(50),
  bio: z.string().max(160).optional(),
  avatarUrl: z.string().url().optional(),
});

export const updateUserSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  bio: z.string().max(160).optional(),
  avatarUrl: z.string().url().optional(),
});

export const createPostSchema = z.object({
  authorId: z.string().min(1, 'authorId is required'),
  text: z.string().max(500).optional(),
});

export const addCommentSchema = z.object({
  authorId: z.string().min(1, 'authorId is required'),
  text: z.string().min(1, 'text is required').max(300),
});

export const likeSchema = z.object({
  userId: z.string().min(1, 'userId is required'),
});

export const followSchema = z.object({
  followerId: z.string().min(1, 'followerId is required'),
});