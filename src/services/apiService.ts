import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import latestNewsData from '../data/latestNews.json';
import topPicksData from '../data/topPicks.json';
import localVideoData from '../data/videoData.json';
import { Article } from '../types/news';

const GNEWS_BASE_URL = 'https://gnews.io/api/v4';
const GNEWS_API_KEY = 'db0fc9ae3e077f0f7d5d1577029795a6';

const PIXABAY_BASE_URL = 'https://pixabay.com/api/videos/';
const PIXABAY_API_KEY = '58929814-1ef26409a6a7e5c2027e20554';

export const LANG_STORAGE_KEY = '@taazakhabar_lang';

const gnewsApi = axios.create({
  baseURL: GNEWS_BASE_URL,
  timeout: 10000,
});

// GNews "[1058 chars]" aur NewsAPI "[+1058 chars]" dono ko clean karne ke liye
const cleanGNewsText = (raw?: string): string => {
  if (!raw) return '';
  return raw
    .replace(/\[\s*\+?\s*\d+\s*chars?\s*\]/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const responseCache: Record<string, { timestamp: number; data: Article[] } | undefined> = {};
const inFlightRequests: Record<string, Promise<Article[]> | undefined> = {};
const CACHE_TTL = 5 * 60 * 1000;

let cachedArticles: Article[] = [];
let currentNewsLang: 'en' | 'hi' = 'en';

export const getNewsLanguage = async (): Promise<'en' | 'hi'> => {
  try {
    const saved = await AsyncStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'hi' || saved === 'en') {
      currentNewsLang = saved;
    }
  } catch (e) {
    console.warn('Error reading news language:', e);
  }
  return currentNewsLang;
};

export const setNewsLanguage = async (lang: 'en' | 'hi'): Promise<void> => {
  currentNewsLang = lang;
  cachedArticles = [];
  try {
    await AsyncStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch (e) {
    console.warn('Error saving news language:', e);
  }
};

const getHindiFallbackArticles = (): Article[] => [
  {
    id: 'hi-fallback-1',
    news_id: 'hi-fallback-1',
    title: 'भारत में डिजिटल भुगतान और UPI लेनदेन ने बनाया नया रिकॉर्ड',
    headline: 'भारत में डिजिटल भुगतान और UPI लेनदेन ने बनाया नया रिकॉर्ड',
    description: 'देश भर में यूपीआई के माध्यम से होने वाले दैनिक लेनदेन में तेज़ी से बढ़ोतरी दर्ज की गई है।',
    content: 'देश भर में यूपीआई के माध्यम से होने वाले दैनिक लेनदेन में तेज़ी से बढ़ोतरी दर्ज की गई है। छोटे शहरों और ग्रामीण इलाकों में भी डिजिटल पेमेंट का उपयोग बढ़ा है।',
    image: 'https://via.placeholder.com/600x400?text=TaazaKhabar+Hindi',
    thumbnail: 'https://via.placeholder.com/600x400?text=TaazaKhabar+Hindi',
    category: 'Business',
    author: 'TaazaKhabar डेस्क',
    source: 'TaazaKhabar हिंदी',
    date: new Date().toDateString(),
    timeAgo: 'आज',
  },
  {
    id: 'hi-fallback-2',
    news_id: 'hi-fallback-2',
    title: 'भारतीय अंतरिक्ष अनुसंधान संगठन (ISRO) के आगामी मिशन की तैयारियां तेज़',
    headline: 'भारतीय अंतरिक्ष अनुसंधान संगठन (ISRO) के आगामी मिशन की तैयारियां तेज़',
    description: 'इसरो के वैज्ञानिक नए उपग्रह प्रक्षेपण और गगनयान मिशन के परीक्षणों में जुटे हैं।',
    content: 'इसरो के वैज्ञानिक नए उपग्रह प्रक्षेपण और गगनयान मिशन के परीक्षणों में जुटे हैं। आने वाले महीनों में कई महत्वपूर्ण लॉन्च किए जाएंगे।',
    image: 'https://via.placeholder.com/600x400?text=ISRO+News',
    thumbnail: 'https://via.placeholder.com/600x400?text=ISRO+News',
    category: 'Science',
    author: 'विज्ञान डेस्क',
    source: 'TaazaKhabar हिंदी',
    date: new Date().toDateString(),
    timeAgo: 'आज',
  },
  {
    id: 'hi-fallback-3',
    news_id: 'hi-fallback-3',
    title: 'टीम इंडिया की आगामी घरेलू सीरीज़ के लिए खिलाड़ियों का अभ्यास सत्र शुरू',
    headline: 'टीम इंडिया की आगामी घरेलू सीरीज़ के लिए खिलाड़ियों का अभ्यास सत्र शुरू',
    description: 'भारतीय क्रिकेट टीम के खिलाड़ियों ने आगामी मुकाबलों के लिए नेट्स में जमकर पसीना बहाया।',
    content: 'भारतीय क्रिकेट टीम के खिलाड़ियों ने आगामी मुकाबलों के लिए नेट्स में जमकर पसीना बहाया। युवा खिलाड़ियों को भी टीम में मौके मिलने की उम्मीद है।',
    image: 'https://via.placeholder.com/600x400?text=Cricket+Hindi',
    thumbnail: 'https://via.placeholder.com/600x400?text=Cricket+Hindi',
    category: 'Sports',
    author: 'खेल डेस्क',
    source: 'TaazaKhabar हिंदी',
    date: new Date().toDateString(),
    timeAgo: 'आज',
  },
];

const getFallbackArticles = (lang: 'en' | 'hi' = 'en'): Article[] => {
  if (lang === 'hi') {
    return getHindiFallbackArticles();
  }

  const staticList = Array.isArray(latestNewsData)
    ? latestNewsData
    : Array.isArray(topPicksData)
    ? topPicksData
    : [];

  return staticList.map((item: any, idx: number) => ({
    id: item.id || idx + 1,
    news_id: item.id || idx + 1,
    title: cleanGNewsText(item.title || item.headline || 'News Update'),
    headline: cleanGNewsText(item.headline || item.title || 'News Update'),
    description: cleanGNewsText(item.description || ''),
    content: cleanGNewsText(item.content || item.description || ''),
    image: item.image || 'https://via.placeholder.com/600x400?text=TaazaKhabar',
    thumbnail: item.image || 'https://via.placeholder.com/600x400?text=TaazaKhabar',
    category: item.category || 'General',
    author: item.author || 'TaazaKhabar Desk',
    source: item.author || 'TaazaKhabar Desk',
    date: item.date || item.timeAgo || new Date().toDateString(),
    timeAgo: item.timeAgo || item.date || 'Today',
  }));
};

const getFallbackVideos = () => {
  const list = Array.isArray(localVideoData)
    ? localVideoData
    : (localVideoData as any)?.videos || [];

  return list.map((item: any, idx: number) => ({
    id: String(item.id || idx + 1),
    title: item.title || 'News Video Update',
    description: item.description || 'Trending Video',
    thumbnailUrl:
      item.thumbnailUrl ||
      item.thumbnail ||
      item.image ||
      'https://via.placeholder.com/600x400?text=Video',
    thumbnail:
      item.thumbnail ||
      item.thumbnailUrl ||
      item.image ||
      'https://via.placeholder.com/600x400?text=Video',
    videoUrl:
      item.videoUrl ||
      item.url ||
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: item.duration || 30,
    publishedAt: item.publishedAt || new Date().toISOString(),
    categoryId: String(item.categoryId || '1'),
    categoryName: item.categoryName || item.category || 'Trending',
    viewCount: item.viewCount || 1200,
    likeCount: item.likeCount || 150,
    tags: item.tags || ['News', 'Trending'],
  }));
};

const mapGNewsArticle = (
  item: any,
  index: number,
  category: string = 'General',
  topicPrefix: string = 'general',
  lang: 'en' | 'hi' = 'en'
): any => {
  const uniqueId = `${topicPrefix}-${lang}-${index + 1}`;
  const formattedDate = item.publishedAt
    ? new Date(item.publishedAt).toDateString()
    : new Date().toDateString();

  const cleanedTitle = cleanGNewsText(item.title || 'Untitled News');
  const cleanedDesc = cleanGNewsText(item.description || item.content || '');
  const cleanedContent = cleanGNewsText(item.content || item.description || '');

  return {
    id: uniqueId,
    news_id: uniqueId,
    title: cleanedTitle,
    headline: cleanedTitle,
    description: cleanedDesc,
    content: cleanedContent,
    image: item.image || 'https://via.placeholder.com/600x400?text=TaazaKhabar',
    thumbnail: item.image || 'https://via.placeholder.com/600x400?text=TaazaKhabar',
    category: category.charAt(0).toUpperCase() + category.slice(1),
    author: item.source?.name || 'TaazaKhabar Desk',
    source: item.source?.name || 'TaazaKhabar Desk',
    url: item.url || '',
    date: formattedDate,
    timeAgo: formattedDate,
    published_at: item.publishedAt || new Date().toISOString(),
  };
};

const mapCategoryToGNewsTopic = (category: string): string => {
  const lower = category.toLowerCase();
  const validTopics = [
    'general',
    'world',
    'nation',
    'business',
    'technology',
    'entertainment',
    'sports',
    'science',
    'health',
  ];
  if (validTopics.includes(lower)) return lower;
  if (lower === 'politics') return 'nation';
  if (lower === 'finance') return 'business';
  return 'general';
};

const fetchGNewsTopicCached = async (topic: string, label: string): Promise<any[]> => {
  const lang = await getNewsLanguage();
  const cacheKey = `${topic}_${lang}`;
  const now = Date.now();

  const cachedEntry = responseCache[cacheKey];
  if (cachedEntry && now - cachedEntry.timestamp < CACHE_TTL) {
    return cachedEntry.data;
  }

  const existingRequest = inFlightRequests[cacheKey];
  if (existingRequest !== undefined) {
    return existingRequest;
  }

  const requestPromise = (async () => {
    try {
      const response = await gnewsApi.get('/top-headlines', {
        params: {
          category: topic,
          lang,
          country: 'in',
          max: 10,
          apikey: GNEWS_API_KEY,
        },
      });
      const mapped = (response.data?.articles || []).map((item: any, idx: number) =>
        mapGNewsArticle(item, idx, label, topic, lang)
      );
      if (mapped.length > 0) {
        responseCache[cacheKey] = { timestamp: Date.now(), data: mapped };
        // Merge new topic articles into cachedArticles for detail lookup
        const existingIds = new Set(cachedArticles.map(a => String(a.id)));
        const freshItems = mapped.filter((a: any) => !existingIds.has(String(a.id)));
        cachedArticles = [...freshItems, ...cachedArticles];
        return mapped;
      }
      return getFallbackArticles(lang);
    } catch {
      console.warn(`GNews rate limit/error for [${cacheKey}], using fallback data.`);
      if (cachedArticles.length > 0) return cachedArticles;
      const fallback = getFallbackArticles(lang);
      cachedArticles = fallback;
      return fallback;
    } finally {
      delete inFlightRequests[cacheKey];
    }
  })();

  inFlightRequests[cacheKey] = requestPromise;
  return requestPromise;
};

export const apiService = {
  getCategories: async (): Promise<any> => {
    const list = [
      'Politics',
      'Technology',
      'Sports',
      'Business',
      'Entertainment',
      'Health',
      'Science',
      'World',
      'Finance',
    ];
    return {
      CategoriesDetails: list.map((name, idx) => ({
        id: idx + 1,
        name,
        status: 1,
        image: '',
      })),
    };
  },

  _makeAxiosPostRequest: async (url: string, payload: any = {}): Promise<any> => {
    if (url.includes('getCategories')) return apiService.getCategories();
    if (url.includes('newsHeadlines')) return apiService.getNewsHeadlines(payload?.type);
    if (url.includes('getArticles')) return apiService.getArticles(payload?.category_id);
    if (url.includes('searchArticles')) return apiService.searchArticles(payload?.query);
    if (url.includes('getArticleDetails')) return apiService.getArticleDetails(payload?.article_id);
    if (url.includes('getNewsDetailsById')) return apiService.getNewsDetailsById(payload?.news_id);
    return { status: true, data: [] };
  },

  _makeAxiosGetRequest: async (url: string): Promise<any> => {
    if (url.includes('video-news')) return apiService.getVideoNews();
    return { status: true, data: [] };
  },

  getNewsHeadlines: async (
    _type: 'trending' | 'latest' | 'popular' = 'trending'
  ): Promise<any> => {
    const general = await fetchGNewsTopicCached('general', 'Trending');
    await new Promise(resolve => setTimeout(resolve, 1100));
    const tech = await fetchGNewsTopicCached('technology', 'Technology');

    const combined = [...general, ...tech];
    const seen = new Set<string>();
    const uniqueArticles = combined.filter(item => {
      if (seen.has(item.title)) return false;
      seen.add(item.title);
      return true;
    });

    cachedArticles = uniqueArticles;

    return {
      status: true,
      headlines: uniqueArticles,
      articles: uniqueArticles,
      data: uniqueArticles,
    };
  },

  getArticles: async (categoryId: string = ''): Promise<any> => {
    if (!categoryId) {
      return apiService.getNewsHeadlines('trending');
    }
    const topic = mapCategoryToGNewsTopic(categoryId);
    const mapped = await fetchGNewsTopicCached(topic, categoryId);
    return {
      status: true,
      articles: mapped,
      data: mapped,
    };
  },

  getArticleDetails: async (articleId: string | number): Promise<any> => {
    if (cachedArticles.length === 0) await apiService.getNewsHeadlines('trending');
    const found =
      cachedArticles.find(a => String(a.id) === String(articleId)) || cachedArticles[0];
    return {
      status: true,
      article: found,
      data: found,
    };
  },

  getNewsDetailsById: async (newsId: number | string): Promise<any> => {
    if (cachedArticles.length === 0) await apiService.getNewsHeadlines('trending');
    const found =
      cachedArticles.find(a => String(a.id) === String(newsId)) ||
      cachedArticles[
        (Math.max(Number(newsId) || 1, 1) - 1) % Math.max(cachedArticles.length, 1)
      ];
    return {
      status: true,
      article: found,
      data: found,
    };
  },

  getRandomNewsArticles: async (count: number): Promise<any> => {
    if (cachedArticles.length === 0) await apiService.getNewsHeadlines('trending');
    return cachedArticles.slice(0, count).map(article => ({
      status: true,
      article,
      data: article,
    }));
  },

  getRelatedArticles: async (): Promise<any> => {
    if (cachedArticles.length === 0) await apiService.getNewsHeadlines('trending');
    return {
      status: true,
      articles: cachedArticles.slice(0, 5),
      data: cachedArticles.slice(0, 5),
    };
  },

  getTopPicks: async (): Promise<any> => {
    if (cachedArticles.length === 0) await apiService.getNewsHeadlines('trending');
    return {
      status: true,
      articles: cachedArticles.slice(0, 5),
      data: cachedArticles.slice(0, 5),
    };
  },

  searchArticles: async (query: string): Promise<any> => {
    if (!query.trim()) return { status: true, articles: [], data: [] };
    const lang = await getNewsLanguage();
    try {
      const response = await gnewsApi.get('/search', {
        params: {
          q: query,
          lang,
          country: 'in',
          max: 10,
          apikey: GNEWS_API_KEY,
        },
      });
      const mapped = (response.data?.articles || []).map((item: any, idx: number) =>
        mapGNewsArticle(item, idx, 'Search', 'search', lang)
      );
      if (mapped.length > 0) cachedArticles = [...mapped, ...cachedArticles];
      return {
        status: true,
        articles: mapped,
        data: mapped,
      };
    } catch {
      return { status: true, articles: cachedArticles, data: cachedArticles };
    }
  },

  getVideoNews: async (): Promise<any> => {
    try {
      const randomPage = Math.floor(Math.random() * 10) + 1;
      const response = await axios.get(PIXABAY_BASE_URL, {
        params: {
          key: PIXABAY_API_KEY,
          order: Math.random() > 0.5 ? 'latest' : 'popular',
          page: randomPage,
          per_page: 50,
        },
        timeout: 10000,
      });

      const hits = response.data?.hits || [];

      const verticalHits = hits.filter((item: any) => {
        const v = item.videos?.small || item.videos?.medium || item.videos?.tiny;
        return v && v.height > v.width;
      });

      const selectedHits = verticalHits.length > 0 ? verticalHits : hits;

      const videos = selectedHits
        .map((item: any, idx: number) => {
          const cleanTag = (item.tags || '')
            .split(',')
            .map((t: string) => t.trim())
            .find((t: string) => t.length > 2 && !/^\d+[pk]?$/i.test(t));

          return {
            id: String(item.id || idx + 1),
            title: cleanTag
              ? `${cleanTag.toUpperCase()} Update`
              : 'Trending News Video',
            description: `Video by ${item.user || 'TaazaKhabar Desk'}`,
            thumbnailUrl:
              item.videos?.small?.thumbnail ||
              item.videos?.medium?.thumbnail ||
              item.videos?.tiny?.thumbnail ||
              '',
            thumbnail:
              item.videos?.small?.thumbnail ||
              item.videos?.medium?.thumbnail ||
              item.videos?.tiny?.thumbnail ||
              '',
            videoUrl:
              item.videos?.small?.url ||
              item.videos?.medium?.url ||
              item.videos?.tiny?.url ||
              '',
            duration: item.duration || 20,
            publishedAt: new Date().toISOString(),
            categoryId: '1',
            categoryName: 'Trending',
            viewCount: item.views || 1000,
            likeCount: item.likes || 100,
            tags: item.tags
              ? item.tags.split(',').map((t: string) => t.trim())
              : ['News'],
          };
        })
        .sort(() => Math.random() - 0.5);

      const finalVideos = videos.length > 0 ? videos : getFallbackVideos();
      return { status: true, videos: finalVideos, data: finalVideos };
    } catch {
      console.warn('Pixabay video fetch failed, using local videoData.json');
      const fallback = getFallbackVideos();
      return { status: true, videos: fallback, data: fallback };
    }
  },
  loginUser: async (): Promise<any> => ({ status: true, message: 'Local mode active' }),
  registerUser: async (): Promise<any> => ({ status: true, message: 'Local mode active' }),
  forgotPassword: async (): Promise<any> => ({ status: true }),
  resetPassword: async (): Promise<any> => ({ status: true }),
  getUserProfile: async (): Promise<any> => ({
    status: true,
    user: { name: 'Reader', email: 'reader@taazakhabar.app' },
  }),
  updateUserProfile: async (): Promise<any> => ({ status: true }),
  likeArticle: async (): Promise<any> => ({ status: true }),
  saveArticle: async (): Promise<any> => ({ status: true }),
  getSavedArticles: async (): Promise<any> => ({ status: true, articles: [] }),
  removeSavedArticle: async (): Promise<any> => ({ status: true }),
  getComments: async (): Promise<any> => ({ status: true, comments: [] }),
  addComment: async (): Promise<any> => ({ status: true }),
  getNotifications: async (): Promise<any> => ({ status: true, notifications: [] }),
  markNotificationAsRead: async (): Promise<any> => ({ status: true }),
};

export default apiService;