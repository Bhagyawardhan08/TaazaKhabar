// User-related types
export interface User {
    id: string;
    username: string;
    fullName: string;
    email: string;
    profilePic: string;
    followers: number;
    following: number;
    bio: string;
  }
  
  // Video-related types
  export interface Video {
    id: string;
    title: string;
    thumbnail: string;
    duration: string;
    views: number;
    likes: number;
    userId: string;
    description: string;
    url: string;
    tags: string[];
  }
  
  // Feed-related types
  export interface FeedItem {
    id: string;
    title: string;
    image: string;
    description: string;
    date: string;
    author: string;
    likes: number;
    comments: number;
  }
  
  // Notification-related types
  export interface Notification {
    id: string;
    type: 'like' | 'comment' | 'follow';
    userId: string;
    contentId: string | null;
    read: boolean;
    createdAt: string;
  }
  
  // Auth-related types
  export interface LoginCredentials {
    email: string;
    password: string;
  }
  
  export interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;
  }
  
  // API response types
  export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
  }