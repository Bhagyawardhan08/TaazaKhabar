import axios from 'axios';

const BASE_URL = 'https://gnews.io/api/v4';

// Define types for the API response
export interface ApiArticle {
  id: number;
  category: string;
  headline: string;
  subheadline?: string;
  content?: string;
  image: string;
  author?: string;
  timeAgo: string;
  readTime?: string;
  trending?: boolean;
  featured?: boolean;
  topPick?: boolean;
}

export interface NewsApiResponse {
  featuredArticles: ApiArticle[];
  trending: ApiArticle[];
  topPicks: ApiArticle[];
  regularArticles: ApiArticle[];
}

// Create API client
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fetch all news
export const fetchAllNews = async (): Promise<NewsApiResponse> => {
  try {
    const response = await apiClient.get('/');
    return response.data;
  } catch (error) {
    console.error('Error fetching news:', error);
    throw error;
  }
};

// Fetch news by category
export const fetchNewsByCategory = async (category: string): Promise<NewsApiResponse> => {
  try {
    const response = await apiClient.get(`/category/${category.toLowerCase()}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${category} news:`, error);
    throw error;
  }
};

// Fetch article by ID
export const fetchArticleById = async (id: number): Promise<ApiArticle> => {
  try {
    const response = await apiClient.get(`/article/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching article ${id}:`, error);
    throw error;
  }
};

// lib/api.ts - Add these functions to your existing API file

// Define the article interface
export interface ApiArticle {
  id: number;
  headline: string;
  subheadline?: string;
  image: string;
  category: string;
  author?: string;
  timeAgo: string;
  readTime?: string;
  content?: string;
}

export interface NewsApiResponse {
  featuredArticles: ApiArticle[];
  trending: ApiArticle[];
  regularArticles: ApiArticle[];
  topPicks: ApiArticle[];
}
