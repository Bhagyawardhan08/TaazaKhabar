import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import TrendingNewsTicker from './components/TrendingNewsTicker';
import AppHeader from '../common/AppHeader';
import NavigationTabs from './components/NavigationTabs';
import SecondaryFeaturedArticle from './components/SecondaryFeaturedArticle';
import MainFeaturedArticle from './components/MainFeaturedArticle';
import RegularArticles from './components/RegularArticles';
import TopPicksCarousel from './components/TopPicks';
import { apiService, getNewsLanguage } from '../../services/apiService';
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

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const theme = useTheme();

  const [activeTab, setActiveTab] = useState(0);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(5);
  const [newsLang, setNewsLang] = useState<'en' | 'hi'>('en');

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      getNewsLanguage().then((lang) => {
        if (mounted && lang !== newsLang) {
          setNewsLang(lang);
        }
      });
      return () => {
        mounted = false;
      };
    }, [newsLang])
  );

  const filterByCategory = (items: any[], category: string): Article[] => {
    if (category === 'All') return items;
    return items.filter(
      (item) =>
        item.category &&
        item.category.toLowerCase() === category.toLowerCase()
    );
  };

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true);
      try {
        const response = await apiService.getCategories();

        if (
          response?.CategoriesDetails &&
          Array.isArray(response.CategoriesDetails)
        ) {
          const categoryNames = response.CategoriesDetails
            .filter((cat: CategoryItem) => cat.status === 1)
            .map((cat: CategoryItem) => cat.name);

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
    const fetchArticles = async () => {
      setIsLoading(true);
      const currentCategory = categories[activeTab] || 'All';
      try {
        const categoryId =
          currentCategory === 'All' ? '' : currentCategory.toLowerCase();

        const articlesData = await apiService.getArticles(categoryId);

        if (articlesData && Array.isArray(articlesData.articles)) {
          setArticles(articlesData.articles);
        } else {
          setArticles(
            filterByCategory(latestNewsFallback as any[], currentCategory)
          );
        }
      } catch (error) {
        console.error('Failed to fetch articles:', error);
        setArticles(
          filterByCategory(latestNewsFallback as any[], currentCategory)
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [activeTab, categories, newsLang]);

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

  const liveTopPicks =
    filteredFeatured.length > 6
      ? filteredFeatured.slice(6, 11)
      : filteredFeatured.slice(0, 5);

  const filteredTopPicks =
    liveTopPicks.length > 0
      ? liveTopPicks
      : filterByCategory(topPicksFallback as any[], currentCategory);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />

      <AppHeader
        notificationCount={unreadCount}
        onNotificationPress={() => {
          setUnreadCount(0);
          navigation.navigate('Notification');
        }}
        onLanguageChange={(newLang) => {
          setNewsLang(newLang);
        }}
      />

      <NavigationTabs
        tabs={categories}
        activeTab={activeTab}
        onTabPress={setActiveTab}
      />

      <TrendingNewsTicker />

      <ScrollView showsVerticalScrollIndicator={false}>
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

            {filteredFeatured.length > 2 && (
              <RegularArticles
                articles={filteredFeatured.slice(2, 8)}
                onArticlePress={(id, url) => {
                  const clicked = filteredFeatured.find(
                    (a) => String(a.id) === String(id)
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
            onPickPress={(id, url) => {
              const clicked = filteredTopPicks.find(
                (a) => String(a.id) === String(id)
              );
              handleArticlePress(id, url, clicked);
            }}
          />
        )}

        {filteredFeatured.length > 8 && (
          <RegularArticles
            articles={filteredFeatured.slice(8)}
            onArticlePress={(id, url) => {
              const clicked = filteredFeatured.find(
                (a) => String(a.id) === String(id)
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