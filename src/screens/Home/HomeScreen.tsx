import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import TrendingNewsTicker from './components/TrendingNewsTicker';
import AppHeader from '../common/AppHeader';
import NavigationTabs from './components/NavigationTabs';
import SecondaryFeaturedArticle from './components/SecondaryFeaturedArticle';
import MainFeaturedArticle from './components/MainFeaturedArticle';
import RegularArticles from './components/RegularArticles';
import TopPicksCarousel from './components/TopPicks';
import { apiService, getNewsLanguage } from '../../services/apiService';
import {
  getReadNotificationIds,
  getUnreadNotificationCount,
  setUnreadNotificationCount,
} from '../../utils/storage';
import { setLanguage } from '../../store/languageSlice';
import { useTheme } from '../../context/ThemeContext';
import { Article } from '../../types/news';

import latestNewsFallback from '../../data/latestNews.json';
import topPicksFallback from '../../data/topPicks.json';

interface CategoryItem {
  id: number;
  name: string;
  status: number;
  image: string;
}

const DEFAULT_CATEGORIES = [
  'All',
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

const CATEGORY_EXCLUSIONS: Record<string, RegExp> = {
  technology:
    /\b(cricket|ipl|bcci|wicket|batsman|bowler|football|fifa|olympics|bollywood|box office)\b/i,
  science: /\b(cricket|ipl|bcci|wicket|bollywood|box office)\b/i,
  health: /\b(cricket|ipl|bcci|wicket|box office)\b/i,
  finance: /\b(cricket|ipl|bcci|wicket|bollywood)\b/i,
  business: /\b(cricket|ipl|wicket|bollywood)\b/i,
};

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const dispatch = useDispatch();

  const reduxLang = useSelector(
    (state: any) => state.language?.language || 'en'
  ) as 'en' | 'hi';

  const [activeTab, setActiveTab] = useState(0);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [articles, setArticles] = useState<Article[]>([]);
  const [trendingPicks, setTrendingPicks] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [newsLang, setNewsLang] = useState<'en' | 'hi'>(reduxLang);

  useEffect(() => {
    if (reduxLang && reduxLang !== newsLang) {
      setNewsLang(reduxLang);
    }
  }, [reduxLang, newsLang]);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      const syncHomeState = async () => {
        const savedLang = await getNewsLanguage();
        if (mounted) {
          setNewsLang(savedLang);
          dispatch(setLanguage(savedLang));
        }

        try {
          const [response, readIds] = await Promise.all([
            apiService.getNewsHeadlines('trending'),
            getReadNotificationIds(),
          ]);
          const readSet = new Set(readIds.map(String));
          const rawList = response?.headlines || response?.articles || [];
          const liveUnread = rawList.filter(
            (item: any, idx: number) =>
              !readSet.has(String(item.id || `notif-${idx + 1}`))
          ).length;

          await setUnreadNotificationCount(liveUnread);
          if (mounted) {
            setUnreadCount(liveUnread);
            if (Array.isArray(rawList) && rawList.length > 0) {
              setTrendingPicks(rawList);
            }
          }
        } catch {
          const stored = await getUnreadNotificationCount();
          if (mounted) setUnreadCount(stored);
        }
      };

      syncHomeState();
      return () => {
        mounted = false;
      };
    }, [dispatch])
  );

  const isRelevantToCategory = useCallback(
    (item: any, category: string): boolean => {
      const catKey = category.toLowerCase();
      if (catKey === 'all') return true;

      const exclusionRegex = CATEGORY_EXCLUSIONS[catKey];
      if (exclusionRegex) {
        const textBlob = `${item?.title || ''} ${item?.headline || ''} ${
          item?.description || ''
        }`;
        if (exclusionRegex.test(textBlob)) {
          return false;
        }
      }
      return true;
    },
    []
  );

  const filterByCategory = useCallback(
    (items: any[], category: string): Article[] => {
      if (category === 'All') return items;
      return items.filter(
        item =>
          item.category &&
          item.category.toLowerCase() === category.toLowerCase() &&
          isRelevantToCategory(item, category)
      );
    },
    [isRelevantToCategory]
  );

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true);
      try {
        const response = await apiService.getCategories();

        if (
          response?.CategoriesDetails &&
          Array.isArray(response.CategoriesDetails)
        ) {
          const categoryNames = response.CategoriesDetails.filter(
            (cat: CategoryItem) => cat.status === 1
          ).map((cat: CategoryItem) => cat.name);

          if (categoryNames.length > 0) {
            setCategories(
              categoryNames.includes('All')
                ? categoryNames
                : ['All', ...categoryNames]
            );
          }
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    let mounted = true;

    const buildRoundRobinFeed = (
      targetCats: string[],
      bucketMap: Record<string, Article[]>
    ): Article[] => {
      const buckets: Article[][] = targetCats.map(catName => {
        const liveItems = bucketMap[catName] || [];
        const fallbackItems = filterByCategory(
          latestNewsFallback as any[],
          catName
        ).map((item: any) => ({
          ...item,
          category: catName,
        }));

        const seen = new Set<string>();
        const merged: Article[] = [];

        for (const item of [...liveItems, ...fallbackItems]) {
          const key = String(item?.title || item?.headline || '').trim();
          if (!key || seen.has(key)) continue;
          seen.add(key);
          merged.push(item);
          if (merged.length >= 6) break;
        }
        return merged;
      });

      const interleaved: Article[] = [];
      const globalSeen = new Set<string>();
      const maxRounds = Math.max(...buckets.map(b => b.length), 0);

      for (let round = 0; round < maxRounds; round++) {
        for (const bucket of buckets) {
          const item = bucket[round];
          if (!item) continue;
          const key = String(item?.title || item?.headline || '').trim();
          if (!key || globalSeen.has(key)) continue;
          globalSeen.add(key);
          interleaved.push(item);
        }
      }

      return interleaved;
    };

    const fetchArticles = async () => {
      setIsLoading(true);
      const currentCategory = categories[activeTab] || 'All';

      try {
        if (currentCategory === 'All') {
          const targetCats = categories.filter(
            c => c.toLowerCase() !== 'all'
          );

          const bucketMap: Record<string, Article[]> = {};

          for (let i = 0; i < targetCats.length; i++) {
            if (!mounted) return;
            const catName = targetCats[i];
            const res = await apiService.getArticles(catName.toLowerCase());
            const list = Array.isArray(res?.articles) ? res.articles : [];

            bucketMap[catName] = list
              .filter((item: any) => isRelevantToCategory(item, catName))
              .map((item: any) => ({
                ...item,
                category: catName,
              }));

            if (i === 1 || i === 4 || i === targetCats.length - 1) {
              if (mounted) {
                setArticles(buildRoundRobinFeed(targetCats, bucketMap));
                setIsLoading(false);
              }
            }
          }
        } else {
          // Fetch top-headlines + search query for that category so both Top Picks and Bottom Feed stay full
          const [topicRes, searchRes] = await Promise.all([
            apiService.getArticles(currentCategory.toLowerCase()),
            apiService.searchArticles(`${currentCategory} India`),
          ]);

          if (mounted) {
            const rawTopicList = Array.isArray(topicRes?.articles)
              ? topicRes.articles
              : [];
            const rawSearchList = Array.isArray(searchRes?.articles)
              ? searchRes.articles
              : [];

            const cleanApiList = [...rawTopicList, ...rawSearchList]
              .filter((item: any) =>
                isRelevantToCategory(item, currentCategory)
              )
              .map((item: any) => ({
                ...item,
                category: currentCategory,
              }));

            const fallbackList = filterByCategory(
              latestNewsFallback as any[],
              currentCategory
            );

            const seen = new Set<string>();
            const finalCategoryList: Article[] = [];
            for (const item of [...cleanApiList, ...fallbackList]) {
              const key = String(item?.title || item?.headline || '').trim();
              if (!key || seen.has(key)) continue;
              seen.add(key);
              finalCategoryList.push(item);
            }

            setArticles(finalCategoryList);
          }
        }
      } catch (error) {
        console.error('Failed to fetch articles:', error);
        if (mounted) {
          setArticles(
            filterByCategory(latestNewsFallback as any[], currentCategory)
          );
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    fetchArticles();
    return () => {
      mounted = false;
    };
  }, [activeTab, categories, newsLang, filterByCategory, isRelevantToCategory]);

  const handleArticlePress = (
    id: number | string,
    url?: string,
    articleObj?: any
  ): void => {
    navigation.navigate('ArticleDetail', {
      articleId: id,
      articleUrl: url,
      articleData: articleObj,
    });
  };

  const currentCategory = categories[activeTab] || 'All';

  const filteredFeatured =
    articles.length > 0
      ? articles
      : filterByCategory(latestNewsFallback as any[], currentCategory);

  // Top Picks updates dynamically based on selected category!
  const filteredTopPicks = useMemo(() => {
    const sourcePool =
      currentCategory === 'All'
        ? trendingPicks
        : [
            ...filteredFeatured.slice(6, 13),
            ...filterByCategory(topPicksFallback as any[], currentCategory),
          ];

    const seen = new Set<string>();
    const uniquePicks: any[] = [];

    for (const item of sourcePool) {
      const titleKey = String(item?.title || item?.headline || '').trim();
      if (!titleKey || seen.has(titleKey)) continue;
      seen.add(titleKey);
      uniquePicks.push({
        ...item,
        category:
          currentCategory === 'All'
            ? item.category || 'TRENDING'
            : currentCategory,
      });
      if (uniquePicks.length >= 10) break;
    }

    if (uniquePicks.length > 0) {
      return uniquePicks;
    }

    return filterByCategory(topPicksFallback as any[], currentCategory);
  }, [trendingPicks, filteredFeatured, currentCategory, filterByCategory]);

  // Balanced split: 4 regular articles above Top Picks (2..6), and all remaining articles below Top Picks (6..end)
  const topRegularArticles = filteredFeatured.slice(2, 6);

  const bottomRegularArticles = useMemo(() => {
    const topPickTitles = new Set(
      filteredTopPicks.map(item =>
        String(item?.title || item?.headline || '').trim()
      )
    );

    const remaining = filteredFeatured.slice(6).filter(item => {
      const key = String(item?.title || item?.headline || '').trim();
      return key && !topPickTitles.has(key);
    });

    // If all remaining items went into Top Picks on a small list, still show remaining items below
    return remaining.length > 0 ? remaining : filteredFeatured.slice(6);
  }, [filteredFeatured, filteredTopPicks]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />

      <AppHeader
        notificationCount={unreadCount}
        onNotificationPress={() => {
          navigation.navigate('Notification');
        }}
        onLanguageChange={newLang => {
          setNewsLang(newLang);
        }}
      />

      <NavigationTabs
        tabs={categories}
        activeTab={activeTab}
        onTabPress={setActiveTab}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <TrendingNewsTicker articles={filteredFeatured} />

        {filteredFeatured.length > 0 && (
          <>
            <MainFeaturedArticle
              article={filteredFeatured[0]}
              onPress={(id, url) =>
                handleArticlePress(id, url, filteredFeatured[0])
              }
            />

            {filteredFeatured.length > 1 && (
              <SecondaryFeaturedArticle
                article={filteredFeatured[1]}
                onPress={(id, url) =>
                  handleArticlePress(id, url, filteredFeatured[1])
                }
              />
            )}

            {topRegularArticles.length > 0 && (
              <RegularArticles
                articles={topRegularArticles}
                onArticlePress={(id, url) => {
                  const clicked = topRegularArticles.find(
                    a => String(a.id) === String(id)
                  );
                  handleArticlePress(id, url, clicked);
                }}
              />
            )}
          </>
        )}

        {filteredTopPicks.length > 0 && (
          <TopPicksCarousel
            topPicks={filteredTopPicks}
            onPickPress={(id, url, clickedItem) => {
              handleArticlePress(id, url, clickedItem);
            }}
          />
        )}

        {bottomRegularArticles.length > 0 && (
          <RegularArticles
            articles={bottomRegularArticles}
            onArticlePress={(id, url) => {
              const clicked = bottomRegularArticles.find(
                a => String(a.id) === String(id)
              );
              handleArticlePress(id, url, clicked);
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default HomeScreen;