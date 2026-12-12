// utils/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface BookmarkArticle {
  id: string | number;
  category: string;
  headline: string;
  title?: string;
  image: string;
  author?: string;
  timeAgo?: string;
  date?: string;
  description?: string;
  content?: string;
  url?: string;
}

const BOOKMARK_STORAGE_KEY = 'bookmarked_articles';
const LEGACY_BOOKMARK_KEY = 'bookmarks';
const READ_NOTIFICATIONS_KEY = 'read_notification_ids';
const UNREAD_COUNT_KEY = 'unread_notification_count';

// Add a bookmark
export const addBookmark = async (article: BookmarkArticle): Promise<void> => {
  try {
    if (article.id === undefined || article.id === null) {
      return;
    }

    const existingBookmarks = await getBookmarks();
    const isAlreadyBookmarked = existingBookmarks.some(
      (bookmark) =>
        bookmark.id !== undefined &&
        String(bookmark.id) === String(article.id)
    );

    if (!isAlreadyBookmarked) {
      const normalized: BookmarkArticle = {
        ...article,
        id: String(article.id),
        headline: article.headline || article.title || 'Saved Article',
        title: article.title || article.headline || 'Saved Article',
      };
      const updatedBookmarks = [normalized, ...existingBookmarks];
      await AsyncStorage.setItem(
        BOOKMARK_STORAGE_KEY,
        JSON.stringify(updatedBookmarks)
      );
    }
  } catch (error) {
    console.error('Error adding bookmark:', error);
  }
};

// Remove a bookmark
export const removeBookmark = async (articleId: number | string): Promise<void> => {
  try {
    const existingBookmarks = await getBookmarks();
    const updatedBookmarks = existingBookmarks.filter(
      (bookmark) =>
        bookmark.id !== undefined &&
        String(bookmark.id) !== String(articleId)
    );
    await AsyncStorage.setItem(
      BOOKMARK_STORAGE_KEY,
      JSON.stringify(updatedBookmarks)
    );
  } catch (error) {
    console.error('Error removing bookmark:', error);
  }
};

// Get all bookmarks
export const getBookmarks = async (): Promise<BookmarkArticle[]> => {
  try {
    const bookmarksJson = await AsyncStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (bookmarksJson) {
      const parsed = JSON.parse(bookmarksJson);
      return Array.isArray(parsed)
        ? parsed.filter((b: BookmarkArticle) => b && b.id !== undefined)
        : [];
    }
    return [];
  } catch (error) {
    console.error('Error getting bookmarks:', error);
    return [];
  }
};

// Get total saved count
export const getBookmarkCount = async (): Promise<number> => {
  const list = await getBookmarks();
  return list.length;
};

// Check if an article is bookmarked
export const isBookmarked = async (articleId: string | number): Promise<boolean> => {
  try {
    const bookmarks = await getBookmarks();
    return bookmarks.some(
      (bookmark) =>
        bookmark.id !== undefined &&
        String(bookmark.id) === String(articleId)
    );
  } catch (error) {
    console.error('Error checking bookmark status:', error);
    return false;
  }
};

// --- Real-Time Notification Read/Unread Helpers ---

export const getReadNotificationIds = async (): Promise<string[]> => {
  try {
    const raw = await AsyncStorage.getItem(READ_NOTIFICATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

export const markNotificationsAsRead = async (ids: string[]): Promise<void> => {
  try {
    const existing = await getReadNotificationIds();
    const merged = Array.from(new Set([...existing, ...ids.map(String)]));
    await AsyncStorage.setItem(READ_NOTIFICATIONS_KEY, JSON.stringify(merged));
  } catch (error) {
    console.error('Error saving read notifications:', error);
  }
};

export const setUnreadNotificationCount = async (count: number): Promise<void> => {
  try {
    await AsyncStorage.setItem(UNREAD_COUNT_KEY, String(Math.max(0, count)));
  } catch (error) {
    console.error('Error saving unread count:', error);
  }
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  try {
    const raw = await AsyncStorage.getItem(UNREAD_COUNT_KEY);
    if (raw === null) return 0;
    const parsed = Number(raw);
    return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
  } catch {
    return 0;
  }
};