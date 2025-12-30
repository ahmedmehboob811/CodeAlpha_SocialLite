export interface User {
  _id: string;
  username: string;
  email: string;
  password?: string;
  bio?: string;
  followers: string[]; // Array of User IDs
  following: string[]; // Array of User IDs
  createdAt: string;
}

export interface Comment {
  _id: string;
  userId: string;
  username: string; // Denormalized for simpler display
  content: string;
  createdAt: string;
}

export interface Post {
  _id: string;
  userId: string;
  username: string; // Denormalized for simpler display
  content: string;
  likes: string[]; // Array of User IDs
  comments: Comment[];
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null; // Simulated JWT
  isAuthenticated: boolean;
}

// Helper for our mock backend response format
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}