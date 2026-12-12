import { ReactNode } from "react";

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  description?: string;
  count?: number;
}

export interface NewsAuthor {
  id: string;
  name: string;
  avatarUrl?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category?: string;
  content: string;
  coverImage: string;
  publishedAt: string;
  updatedAt?: string;
  categoryId: string;
  categoryName: string;
  author: NewsAuthor;
  readTime?: number;
  viewCount: number;
  hasVideo: boolean;
  relatedVideoId?: string;
  tags: string[];
  isFeatured: boolean;
}

export interface NewsVideo {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: number;
  publishedAt: string;
  categoryId: string;
  categoryName: string;
  viewCount: number;
  likeCount: number;
  relatedNewsId?: string;
  tags: string[];
}

export interface VideoProgressState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  progress: number;
  volume: number;
  isMuted: boolean;
  isFullscreen: boolean;
  playbackRate: number;
  buffering: boolean;
}

export interface SavedItem {
  id: string;
  type: "article" | "video";
  itemId: string;
  title: string;
  thumbnail: string;
  savedAt: string;
}

export interface NewsComment {
  id: string;
  newsId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
  likeCount: number;
  replies?: NewsComment[];
}

export interface NewsFilter {
  category?: string[];
  date?: {
    from?: string;
    to?: string;
  };
  tags?: string[];
  query?: string;
  sortBy?: "latest" | "popular" | "relevant";
}

export interface Article {
  id: number | string;
  news_id: number | string;
  content: string;
  thumbnail:  string;
  source: string;
  category: string;
  timeAgo?: string;
  date?: string;
  headline?: string;
  title?: string;
  description?: string;
  author: string;
  image: string;
  url?: string;
}

export interface TopPick {
  id: number;
  category: string;
  headline?: string;
  title?: string;
  image: string;
  description?: string;
  author?: ReactNode;
  timeAgo?: ReactNode;
}

export interface NotificationItem {
  id: number;
  title: string;
  headline?: string;
  description: string;
  image: string;
  category?: string;
  content: string;
  tags: string[];
  contentSnippet?: string;
  source?: string;
  timestamp: string;
}

export interface TrendingTopic {
  id: string;
  title: string;
  category?: string;
}

export interface NewsDataType {
  navigation: string[];
  featuredArticles: Article[];
  trendingNews: string[];
  trending: TrendingTopic[];
  notifications: NotificationItem[];
}