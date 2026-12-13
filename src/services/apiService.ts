import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GNEWS_API_KEY, PIXABAY_API_KEY } from '@env';
import latestNewsData from '../data/latestNews.json';
import topPicksData from '../data/topPicks.json';
import localVideoData from '../data/videoData.json';
import { Article } from '../types/news';

const GNEWS_BASE_URL = 'https://gnews.io/api/v4';
const PIXABAY_BASE_URL = 'https://pixabay.com/api/videos/';

export const LANG_STORAGE_KEY = '@taazakhabar_lang';

const gnewsApi = axios.create({
  baseURL: GNEWS_BASE_URL,
  timeout: 10000,
});

const cleanGNewsText = (raw?: string): string => {
  if (!raw) return '';
  return raw
    .replace(/\[\s*\+?\s*\d+\s*chars?\s*\]/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const responseCache: Record<
  string,
  { timestamp: number; data: Article[] } | undefined
> = {};
const inFlightRequests: Record<string, Promise<Article[]> | undefined> = {};
const CACHE_TTL = 10 * 60 * 1000; // 10 min cache so tab switching is instant

// Global rate-limit queue: GNews free tier allows 1 req/sec
let lastGNewsCallAt = 0;
const waitForGNewsSlot = async () => {
  const now = Date.now();
  const minGap = 1150;
  const elapsed = now - lastGNewsCallAt;
  if (elapsed < minGap) {
    await new Promise(resolve => setTimeout(resolve, minGap - elapsed));
  }
  lastGNewsCallAt = Date.now();
};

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
    description:
      'देश भर में यूपीआई के माध्यम से होने वाले दैनिक लेनदेन में तेज़ी से बढ़ोतरी दर्ज की गई है।',
    content:
      'देश भर में यूपीआई के माध्यम से होने वाले दैनिक लेनदेन में तेज़ी से बढ़ोतरी दर्ज की गई है। छोटे शहरों और ग्रामीण इलाकों में भी डिजिटल पेमेंट का उपयोग बढ़ा है।',
    image: '',
    thumbnail: '',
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
    headline:
      'भारतीय अंतरिक्ष अनुसंधान संगठन (ISRO) के आगामी मिशन की तैयारियां तेज़',
    description:
      'इसरो के वैज्ञानिक नए उपग्रह प्रक्षेपण और गगनयान मिशन के परीक्षणों में जुटे हैं।',
    content:
      'इसरो के वैज्ञानिक नए उपग्रह प्रक्षेपण और गगनयान मिशन के परीक्षणों में जुटे हैं। आने वाले महीनों में कई महत्वपूर्ण लॉन्च किए जाएंगे।',
    image: '',
    thumbnail: '',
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
    headline:
      'टीम इंडिया की आगामी घरेलू सीरीज़ के लिए खिलाड़ियों का अभ्यास सत्र शुरू',
    description:
      'भारतीय क्रिकेट टीम के खिलाड़ियों ने आगामी मुकाबलों के लिए नेट्स में जमकर पसीना बहाया।',
    content:
      'भारतीय क्रिकेट टीम के खिलाड़ियों ने आगामी मुकाबलों के लिए नेट्स में जमकर पसीना बहाया। युवा खिलाड़ियों को भी टीम में मौके मिलने की उम्मीद है।',
    image: '',
    thumbnail: '',
    category: 'Sports',
    author: 'खेल डेस्क',
    source: 'TaazaKhabar हिंदी',
    date: new Date().toDateString(),
    timeAgo: 'आज',
  },
];

const getFallbackArticles = (
  lang: 'en' | 'hi' = 'en',
  categoryFilter?: string
): Article[] => {
  const baseList =
    lang === 'hi'
      ? getHindiFallbackArticles()
      : (Array.isArray(latestNewsData)
          ? latestNewsData
          : Array.isArray(topPicksData)
          ? topPicksData
          : []
        ).map((item: any, idx: number) => ({
          id: item.id || idx + 1,
          news_id: item.id || idx + 1,
          title: cleanGNewsText(item.title || item.headline || 'News Update'),
          headline: cleanGNewsText(item.headline || item.title || 'News Update'),
          description: cleanGNewsText(item.description || ''),
          content: cleanGNewsText(item.content || item.description || ''),
          image: item.image || '',
          thumbnail: item.image || '',
          category: item.category || 'General',
          author: item.author || 'TaazaKhabar Desk',
          source: item.author || 'TaazaKhabar Desk',
          date: item.date || item.timeAgo || new Date().toDateString(),
          timeAgo: item.timeAgo || item.date || 'Today',
        }));

  if (
    categoryFilter &&
    categoryFilter.toLowerCase() !== 'all' &&
    categoryFilter.toLowerCase() !== 'general' &&
    categoryFilter.toLowerCase() !== 'trending'
  ) {
    const filtered = baseList.filter(
      item =>
        item.category &&
        item.category.toLowerCase() === categoryFilter.toLowerCase()
    );
    return filtered.length > 0 ? filtered : baseList;
  }

  return baseList;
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
      item.thumbnailUrl || item.thumbnail || item.image || '',
    thumbnail:
      item.thumbnail || item.thumbnailUrl || item.image || '',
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
  const formattedCategory =
    category.charAt(0).toUpperCase() + category.slice(1);

  return {
    id: uniqueId,
    news_id: uniqueId,
    title: cleanedTitle,
    headline: cleanedTitle,
    description: cleanedDesc,
    content: cleanedContent,
    image: item.image || '',
    thumbnail: item.image || '',
    category: formattedCategory,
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

const fetchGNewsTopicCached = async (
  topic: string,
  label: string
): Promise<any[]> => {
  const lang = await getNewsLanguage();
  const cacheKey = `${topic}_${lang}`;
  const now = Date.now();

  const cachedEntry = responseCache[cacheKey];
  if (cachedEntry && now - cachedEntry.timestamp < CACHE_TTL) {
    const formattedLabel = label.charAt(0).toUpperCase() + label.slice(1);
    return cachedEntry.data.map(item => ({
      ...item,
      category: formattedLabel,
    }));
  }

  const existingRequest = inFlightRequests[cacheKey];
  if (existingRequest !== undefined) {
    const res = await existingRequest;
    const formattedLabel = label.charAt(0).toUpperCase() + label.slice(1);
    return res.map(item => ({ ...item, category: formattedLabel }));
  }

  const requestPromise = (async () => {
    try {
      await waitForGNewsSlot();
      const response = await gnewsApi.get('/top-headlines', {
        params: {
          category: topic,
          lang,
          country: 'in',
          max: 10,
          apikey: GNEWS_API_KEY,
        },
      });
      const mapped = (response.data?.articles || []).map(
        (item: any, idx: number) =>
          mapGNewsArticle(item, idx, label, topic, lang)
      );
      if (mapped.length > 0) {
        responseCache[cacheKey] = { timestamp: Date.now(), data: mapped };
        const existingIds = new Set(cachedArticles.map(a => String(a.id)));
        const freshItems = mapped.filter(
          (a: any) => !existingIds.has(String(a.id))
        );
        cachedArticles = [...freshItems, ...cachedArticles];
        return mapped;
      }
      return getFallbackArticles(lang, label);
    } catch {
      console.warn(
        `GNews rate limit/error for [${cacheKey}], using category-scoped fallback.`
      );
      return getFallbackArticles(lang, label);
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

  _makeAxiosPostRequest: async (
    url: string,
    payload: any = {}
  ): Promise<any> => {
    if (url.includes('getCategories')) return apiService.getCategories();
    if (url.includes('newsHeadlines'))
      return apiService.getNewsHeadlines(payload?.type);
    if (url.includes('getArticles'))
      return apiService.getArticles(payload?.category_id);
    if (url.includes('searchArticles'))
      return apiService.searchArticles(payload?.query);
    if (url.includes('getArticleDetails'))
      return apiService.getArticleDetails(payload?.article_id);
    if (url.includes('getNewsDetailsById'))
      return apiService.getNewsDetailsById(payload?.news_id);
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
    if (cachedArticles.length === 0)
      await apiService.getNewsHeadlines('trending');
    const found =
      cachedArticles.find(a => String(a.id) === String(articleId)) ||
      cachedArticles[0];
    return {
      status: true,
      article: found,
      data: found,
    };
  },

  getNewsDetailsById: async (newsId: number | string): Promise<any> => {
    if (cachedArticles.length === 0)
      await apiService.getNewsHeadlines('trending');
    const found =
      cachedArticles.find(a => String(a.id) === String(newsId)) ||
      cachedArticles[
        (Math.max(Number(newsId) || 1, 1) - 1) %
          Math.max(cachedArticles.length, 1)
      ];
    return {
      status: true,
      article: found,
      data: found,
    };
  },

  getRandomNewsArticles: async (count: number): Promise<any> => {
    if (cachedArticles.length === 0)
      await apiService.getNewsHeadlines('trending');
    return cachedArticles.slice(0, count).map(article => ({
      status: true,
      article,
      data: article,
    }));
  },

  getRelatedArticles: async (): Promise<any> => {
    if (cachedArticles.length === 0)
      await apiService.getNewsHeadlines('trending');
    return {
      status: true,
      articles: cachedArticles.slice(0, 5),
      data: cachedArticles.slice(0, 5),
    };
  },

  getTopPicks: async (): Promise<any> => {
    if (cachedArticles.length === 0)
      await apiService.getNewsHeadlines('trending');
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
      await waitForGNewsSlot();
      const response = await gnewsApi.get('/search', {
        params: {
          q: query,
          lang,
          country: 'in',
          max: 10,
          apikey: GNEWS_API_KEY,
        },
      });
      const mapped = (response.data?.articles || []).map(
        (item: any, idx: number) =>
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
    const soundEnabledClips = [
      {
        id: 'sound-news-1',
        title: 'BREAKING TECH & AI BRIEFING',
        description: 'Latest AI & Tech headlines — TaazaKhabar Desk',
        thumbnailUrl:
          'https://images.pexels.com/photos/546819/pexels-photo-546819.jpeg?auto=compress&cs=tinysrgb&w=600',
        thumbnail:
          'https://images.pexels.com/photos/546819/pexels-photo-546819.jpeg?auto=compress&cs=tinysrgb&w=600',
        videoUrl:
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        duration: 15,
        publishedAt: new Date().toISOString(),
        categoryId: '1',
        categoryName: 'Technology',
        viewCount: 3420,
        likeCount: 410,
        tags: ['Tech', 'AI', 'News'],
      },
      {
        id: 'sound-news-2',
        title: 'GLOBAL & NATIONAL HEADLINES',
        description: 'Top stories from around the world — TaazaKhabar Desk',
        thumbnailUrl:
          'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=600',
        thumbnail:
          'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=600',
        videoUrl:
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        duration: 15,
        publishedAt: new Date().toISOString(),
        categoryId: '1',
        categoryName: 'World',
        viewCount: 2890,
        likeCount: 320,
        tags: ['World', 'Trending', 'Headlines'],
      },
      {
        id: 'sound-news-3',
        title: 'AUTO & INNOVATION SPOTLIGHT',
        description: 'Next-gen mobility & EV updates — TaazaKhabar Desk',
        thumbnailUrl:
          'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=600',
        thumbnail:
          'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=600',
        videoUrl:
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
        duration: 47,
        publishedAt: new Date().toISOString(),
        categoryId: '1',
        categoryName: 'Business',
        viewCount: 4150,
        likeCount: 510,
        tags: ['Auto', 'Business', 'EV'],
      },
    ];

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

      const pixabayVideos = selectedHits.map((item: any, idx: number) => {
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
      });

      // Pehli reel sound-enabled rakhi hai taaki open karte hi audio aur timer dono test hon
      const shuffledPixabay = pixabayVideos.sort(() => Math.random() - 0.5);
      const finalVideos =
        shuffledPixabay.length > 0
          ? [soundEnabledClips[0], ...shuffledPixabay.slice(0, 6), soundEnabledClips[1], ...shuffledPixabay.slice(6, 12), soundEnabledClips[2]]
          : [...soundEnabledClips, ...getFallbackVideos()];

      return { status: true, videos: finalVideos, data: finalVideos };
    } catch {
      console.warn('Pixabay video fetch failed, using fallback videos');
      const fallback = [...soundEnabledClips, ...getFallbackVideos()];
      return { status: true, videos: fallback, data: fallback };
    }
  },
  loginUser: async (): Promise<any> => ({
    status: true,
    message: 'Local mode active',
  }),
  registerUser: async (): Promise<any> => ({
    status: true,
    message: 'Local mode active',
  }),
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
  getNotifications: async (): Promise<any> => ({
    status: true,
    notifications: [],
  }),
  markNotificationAsRead: async (): Promise<any> => ({ status: true }),
};

export default apiService;