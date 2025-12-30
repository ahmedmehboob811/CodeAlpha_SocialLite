import { User, Post, Comment, ApiResponse } from '../types';

// Keys for localStorage
const USERS_KEY = 'social_lite_users';
const POSTS_KEY = 'social_lite_posts';

// Helper to generate IDs (simulating ObjectId)
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- Database Simulation ---

const getDB = () => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const posts = JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
  return { users, posts };
};

const saveDB = (users: User[], posts: Post[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
};

// --- API Simulation ---

export const api = {
  // Auth Routes
  register: async (username: string, email: string, password: string): Promise<ApiResponse<User>> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const { users, posts } = getDB();
    if (users.find((u: User) => u.email === email)) {
      return { success: false, message: 'User already exists' };
    }

    const newUser: User = {
      _id: generateId(),
      username,
      email,
      password, // Store password (in a real app, this would be hashed)
      followers: [],
      following: [],
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveDB(users, posts);
    return { success: true, data: newUser };
  },

  login: async (email: string, password: string): Promise<ApiResponse<User>> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const { users } = getDB();
    const user = users.find((u: User) => u.email === email);
    
    if (!user) {
      return { success: false, message: 'User not found' };
    }

    // Basic password check (in a real app, verify hash)
    if (user.password && user.password !== password) {
      return { success: false, message: 'Invalid password' };
    }
    
    return { success: true, data: user };
  },

  updateUser: async (userId: string, updates: Partial<User>): Promise<ApiResponse<User>> => {
    const { users, posts } = getDB();
    const index = users.findIndex((u: User) => u._id === userId);
    if (index === -1) return { success: false, message: 'User not found' };

    users[index] = { ...users[index], ...updates };
    saveDB(users, posts);
    return { success: true, data: users[index] };
  },

  // User Routes
  toggleFollow: async (currentUserId: string, targetUserId: string): Promise<ApiResponse<User>> => {
    const { users, posts } = getDB();
    const currentUserIdx = users.findIndex((u: User) => u._id === currentUserId);
    const targetUserIdx = users.findIndex((u: User) => u._id === targetUserId);

    if (currentUserIdx === -1 || targetUserIdx === -1) return { success: false, message: 'User not found' };

    const currentUser = users[currentUserIdx];
    const targetUser = users[targetUserIdx];

    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      currentUser.following = currentUser.following.filter((id: string) => id !== targetUserId);
      targetUser.followers = targetUser.followers.filter((id: string) => id !== currentUserId);
    } else {
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
    }

    saveDB(users, posts);
    return { success: true, data: currentUser };
  },

  getProfile: async (userId: string): Promise<ApiResponse<User>> => {
    const { users } = getDB();
    const user = users.find((u: User) => u._id === userId);
    return user ? { success: true, data: user } : { success: false, message: 'User not found' };
  },

  // Post Routes
  getFeed: async (): Promise<ApiResponse<Post[]>> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const { posts } = getDB();
    // Return all posts sorted by date (newest first)
    return { 
      success: true, 
      data: posts.sort((a: Post, b: Post) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) 
    };
  },

  createPost: async (userId: string, username: string, content: string): Promise<ApiResponse<Post>> => {
    const { users, posts } = getDB();
    const newPost: Post = {
      _id: generateId(),
      userId,
      username,
      content,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    posts.unshift(newPost);
    saveDB(users, posts);
    return { success: true, data: newPost };
  },

  toggleLike: async (postId: string, userId: string): Promise<ApiResponse<Post>> => {
    const { users, posts } = getDB();
    const postIndex = posts.findIndex((p: Post) => p._id === postId);
    if (postIndex === -1) return { success: false, message: 'Post not found' };

    const post = posts[postIndex];
    const hasLiked = post.likes.includes(userId);

    if (hasLiked) {
      post.likes = post.likes.filter((id: string) => id !== userId);
    } else {
      post.likes.push(userId);
    }

    saveDB(users, posts);
    return { success: true, data: post };
  },

  addComment: async (postId: string, userId: string, username: string, content: string): Promise<ApiResponse<Post>> => {
    const { users, posts } = getDB();
    const postIndex = posts.findIndex((p: Post) => p._id === postId);
    if (postIndex === -1) return { success: false, message: 'Post not found' };

    const newComment: Comment = {
      _id: generateId(),
      userId,
      username,
      content,
      createdAt: new Date().toISOString(),
    };

    posts[postIndex].comments.push(newComment);
    saveDB(users, posts);
    return { success: true, data: posts[postIndex] };
  }
};