import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Platform,
  ToastAndroid,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { addBookmark, removeBookmark, isBookmarked } from '../../utils/storage';
import { HomeStackParamList } from '../../navigation/types';
import NavigationTabs from './components/NavigationTabs';
import { apiService } from '../../services/apiService';
import { SPACING, FONT_SIZE, RADIUS } from '../../utils/layout';
import { hp, wp, ms } from '../../utils/responsive';

interface CategoryItem {
  id: number;
  name: string;
  status: number;
  image: string;
}

interface Article {
  id: string;
  image: string;
  category: string;
  timeAgo: string;
  headline: string;
  author: string;
  url: string;
  rawItem: any;
}

const DiscoverScreen = () => {
  const theme = useTheme();
  const { colors, dark: isDark } = theme;
  const [articles, setArticles] = useState<Article[]>([]);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<{ [key: string]: boolean }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<string[]>([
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
  ]);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const { t } = useTranslation();

  const showFeedback = (message: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert('', message);
    }
  };

  const mapToDiscoverArticle = (item: any, index: number): Article => ({
    id: String(item?.id || `discover-${index + 1}`),
    image: item?.image || item?.thumbnail || 'https://via.placeholder.com/800x600',
    category: item?.category || t('News'),
    timeAgo: item?.date || item?.timeAgo || t('Today'),
    headline: item?.title || item?.headline || t('Breaking News'),
    author: item?.author || item?.source || t('News Desk'),
    url: item?.url || '',
    rawItem: item,
  });

  const fetchCategories = useCallback(async () => {
    try {
      const response = await apiService.getCategories();
      if (response?.CategoriesDetails?.length) {
        const activeCategories = response.CategoriesDetails
          .filter((cat: CategoryItem) => cat.status === 1)
          .map((cat: CategoryItem) => cat.name);

        if (activeCategories.length > 0) {
          if (!activeCategories.includes('All')) {
            setCategories(['All', ...activeCategories]);
          } else {
            setCategories(activeCategories);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }, []);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let response;
      if (searchQuery.trim() !== '') {
        response = await apiService.searchArticles(searchQuery.trim());
      } else {
        const categoryId = activeCategory === 'All' ? '' : activeCategory.toLowerCase();
        response = await apiService.getArticles(categoryId);
      }

      const rawList = response?.articles || response?.data || [];
      const mapped: Article[] = Array.isArray(rawList)
        ? rawList.map((item: any, idx: number) => mapToDiscoverArticle(item, idx))
        : [];

      setArticles(mapped);

      const bookmarkStatus: { [key: string]: boolean } = {};
      for (const article of mapped) {
        bookmarkStatus[article.id] = await isBookmarked(article.id as any);
      }
      setBookmarkedArticles(bookmarkStatus);
    } catch (err: any) {
      console.error('Discover fetch error:', err);
      setError(t('Failed to load articles'));
    } finally {
      setLoading(false);
    }
  }, [activeCategory, searchQuery, t]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadArticles();
    }, searchQuery.trim() !== '' ? 450 : 0);

    return () => clearTimeout(timer);
  }, [loadArticles, searchQuery]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadArticles();
    setRefreshing(false);
  }, [loadArticles]);

  const handleTabPress = (index: number) => {
    setActiveCategoryIndex(index);
    setActiveCategory(categories[index]);
  };

  const toggleBookmark = async (articleId: string) => {
    try {
      const isCurrentlyBookmarked = !!bookmarkedArticles[articleId];
      if (isCurrentlyBookmarked) {
        await removeBookmark(articleId);
        showFeedback(t('Removed from saved') || 'Removed from saved');
      } else {
        const article = articles.find(a => a.id === articleId);
        if (article) {
          await addBookmark({
            id: article.id,
            category: article.category,
            headline: article.headline,
            title: article.headline,
            description: article.rawItem?.description || '',
            content: article.rawItem?.content || article.rawItem?.description || '',
            image: article.image,
            author: article.author,
            timeAgo: article.timeAgo,
            date: article.timeAgo,
            url: article.url,
          });
          showFeedback(t('Article saved') || 'Article saved');
        }
      }
      setBookmarkedArticles(prev => ({
        ...prev,
        [articleId]: !isCurrentlyBookmarked,
      }));
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  const shareToWhatsApp = (headline: string, url: string) => {
    const message = url ? `${headline}\n${url}` : headline;
    const whatsappURL = `whatsapp://send?text=${encodeURIComponent(message)}`;
    Linking.openURL(whatsappURL).catch(err => {
      console.log('Error opening WhatsApp:', err);
    });
  };

  const screenBg = isDark ? colors.background : '#F6F7FB';
  const surfaceBg = isDark ? colors.card : '#FFFFFF';

  const renderArticleItem = ({ item }: { item: Article }) => (
    <TouchableOpacity
      style={[
        styles.articleCard,
        {
          backgroundColor: surfaceBg,
          shadowOpacity: isDark ? 0.22 : 0.06,
        },
      ]}
      activeOpacity={0.85}
      onPress={() =>
        navigation.navigate('ArticleDetail' as any, {
          articleId: item.id,
          articleUrl: item.url,
          articleData: item.rawItem,
        })
      }
    >
      <View style={styles.articleTopRow}>
        <View style={styles.articleTextCol}>
          <View style={styles.metaRow}>
            <Text style={[styles.articleCategory, { color: colors.primary }]}>
              {item.category.toUpperCase()}
            </Text>
            <Text style={[styles.articleTime, { color: colors.text }]}>
              • {item.timeAgo}
            </Text>
          </View>

          <Text
            style={[styles.headline, { color: colors.text }]}
            numberOfLines={3}
          >
            {item.headline}
          </Text>
        </View>

        <Image
          source={{ uri: item.image }}
          style={styles.thumbnail}
          resizeMode="cover"
        />
      </View>

      <View
        style={[
          styles.cardFooter,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.03)'
              : 'rgba(0,0,0,0.025)',
          },
        ]}
      >
        <Text
          style={[styles.articleAuthor, { color: colors.text }]}
          numberOfLines={1}
        >
          {item.author}
        </Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionPill}
            activeOpacity={0.7}
            onPress={() => shareToWhatsApp(item.headline, item.url)}
          >
            <Icon name="logo-whatsapp" size={ms(15)} color="#25D366" />
            <Text style={styles.shareText}>{t('Share') || 'Share'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionPill}
            activeOpacity={0.7}
            onPress={() => toggleBookmark(item.id)}
          >
            <Icon
              name={bookmarkedArticles[item.id] ? 'bookmark' : 'bookmark-outline'}
              size={ms(15)}
              color={bookmarkedArticles[item.id] ? colors.primary : colors.text}
            />
            <Text
              style={[
                styles.bookmarkText,
                {
                  color: bookmarkedArticles[item.id]
                    ? colors.primary
                    : colors.text,
                },
              ]}
            >
              {bookmarkedArticles[item.id] ? (t('Saved') || 'Saved') : (t('Save') || 'Save')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: screenBg }]}>
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backBtn,
            {
              backgroundColor: surfaceBg,
              shadowOpacity: isDark ? 0.2 : 0.05,
            },
          ]}
          activeOpacity={0.75}
        >
          <Icon name="arrow-back" size={ms(20)} color={colors.text} />
        </TouchableOpacity>

        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: surfaceBg,
              shadowOpacity: isDark ? 0.2 : 0.05,
            },
          ]}
        >
          <Icon
            name="search"
            size={ms(18)}
            color={colors.text}
            style={{ opacity: 0.55 }}
          />
          <TextInput
            placeholder={t('Search news') || 'Search topics, headlines...'}
            placeholderTextColor={isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon
                name="close-circle"
                size={ms(18)}
                color={colors.text}
                style={{ opacity: 0.55 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <NavigationTabs
        tabs={categories}
        activeTab={activeCategoryIndex}
        onTabPress={handleTabPress}
      />

      {loading && articles.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error && articles.length === 0 ? (
        <View style={styles.emptyResultContainer}>
          <Text style={[styles.emptyResultText, { color: colors.text }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryPill, { backgroundColor: colors.primary }]}
            onPress={handleRefresh}
          >
            <Text style={styles.retryText}>{t('Try Again') || 'Retry'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderArticleItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.sectionHeader}>
              <View
                style={[styles.accentDot, { backgroundColor: colors.primary }]}
              />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {searchQuery.trim()
                  ? `Results for "${searchQuery.trim()}"`
                  : activeCategory === 'All'
                  ? t('Latest News') || 'Latest News'
                  : `${activeCategory} News`}
              </Text>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyResultContainer}>
              <Icon
                name="search-outline"
                size={ms(38)}
                color={colors.text}
                style={{ opacity: 0.35, marginBottom: hp(8) }}
              />
              <Text style={[styles.emptyResultText, { color: colors.text }]}>
                {t('No articles found') || 'No matching articles found'}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const cardShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 10,
  },
  android: {
    elevation: 2,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: hp(10),
    paddingBottom: hp(8),
    gap: wp(10),
  },
  backBtn: {
    width: wp(40),
    height: wp(40),
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    ...cardShadow,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: wp(40),
    paddingHorizontal: wp(12),
    borderRadius: RADIUS.md,
    ...cardShadow,
  },
  searchInput: {
    flex: 1,
    marginLeft: wp(8),
    fontSize: FONT_SIZE.sm,
    paddingVertical: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: SPACING.screenPadding,
    paddingBottom: hp(28),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: hp(10),
    paddingBottom: hp(12),
  },
  accentDot: {
    width: wp(4),
    height: hp(16),
    borderRadius: RADIUS.xs,
    marginRight: wp(8),
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '800',
  },
  articleCard: {
    borderRadius: RADIUS.md,
    marginBottom: hp(12),
    overflow: 'hidden',
    ...cardShadow,
  },
  articleTopRow: {
    flexDirection: 'row',
    padding: wp(12),
  },
  articleTextCol: {
    flex: 1,
    paddingRight: wp(10),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(5),
  },
  articleCategory: {
    fontSize: ms(10.5),
    fontWeight: '800',
    letterSpacing: 0.4,
    marginRight: wp(5),
  },
  articleTime: {
    fontSize: ms(10.5),
    opacity: 0.55,
  },
  headline: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    lineHeight: ms(19),
  },
  thumbnail: {
    width: wp(104),
    height: hp(76),
    borderRadius: RADIUS.sm,
    backgroundColor: '#1f1f1f',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(12),
    paddingVertical: hp(8),
  },
  articleAuthor: {
    flex: 1,
    fontSize: ms(11),
    fontWeight: '600',
    opacity: 0.65,
    marginRight: wp(8),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(14),
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(4),
  },
  shareText: {
    fontSize: ms(11.5),
    fontWeight: '700',
    color: '#25D366',
  },
  bookmarkText: {
    fontSize: ms(11.5),
    fontWeight: '700',
  },
  emptyResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: hp(50),
  },
  emptyResultText: {
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
    opacity: 0.65,
  },
  retryPill: {
    marginTop: hp(12),
    paddingHorizontal: wp(18),
    paddingVertical: hp(8),
    borderRadius: RADIUS.pill,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
  },
});

export default DiscoverScreen;