import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Linking,
  Alert,
  Platform,
  ToastAndroid,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import Ionicons from 'react-native-vector-icons/Ionicons';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { apiService } from '../../../services/apiService';
import {
  addBookmark,
  removeBookmark,
  isBookmarked,
} from '../../../utils/storage';
import {
  SPACING,
  FONT_SIZE,
  CARD_HEIGHT,
  RADIUS,
} from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

const FALLBACK_LOGO = require('../../../assets/images/Taaza_khabar.png');

type RootStackParamList = {
  ArticleDetail: {
    articleId: number | string;
    articleUrl?: string;
    articleData?: any;
    category?: string;
  };
};

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'ArticleDetail'
>;
type ArticleDetailRouteProp = RouteProp<RootStackParamList, 'ArticleDetail'>;

interface Article {
  id: number | string;
  title: string;
  category: string;
  image: string;
  description: string;
  source: string;
  sourceUrl?: string;
  date: string;
}

const isValidImageUrl = (uri?: string): boolean =>
  typeof uri === 'string' &&
  uri.trim().length > 0 &&
  !uri.includes('via.placeholder.com');

const cleanArticleText = (rawText?: string): string => {
  if (!rawText) return 'No description available.';
  return rawText
    .replace(/\[\s*\+?\s*\d+\s*chars?\s*\]/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const transformNewsItemToArticle = (newsItem: any): Article => {
  let sourceName = 'News Desk';
  let sourceUrl = '';

  if (typeof newsItem.url === 'string' && newsItem.url.includes('://')) {
    sourceUrl = newsItem.url;
  } else if (
    typeof newsItem.source === 'string' &&
    newsItem.source.includes('://')
  ) {
    sourceUrl = newsItem.source;
  }

  if (typeof newsItem.source === 'string') {
    if (newsItem.source.includes('://')) {
      try {
        sourceName = new URL(newsItem.source).hostname.replace(/^www\./, '');
      } catch {
        sourceName = newsItem.source;
      }
    } else {
      sourceName = newsItem.source;
    }
  } else if (newsItem.source?.name) {
    sourceName = newsItem.source.name;
  } else if (newsItem.author) {
    sourceName = newsItem.author;
  }

  const rawBody =
    newsItem.content ||
    newsItem.description ||
    newsItem.news ||
    newsItem.short_description ||
    '';

  const rawImage = newsItem.image || newsItem.ImageSrc || '';

  return {
    id: newsItem.id || 0,
    title: cleanArticleText(
      newsItem.title || newsItem.headline || 'No title available'
    ),
    category: newsItem.category || 'NEWS',
    image: isValidImageUrl(rawImage) ? rawImage : '',
    description: cleanArticleText(rawBody),
    source: sourceName,
    sourceUrl,
    date:
      newsItem.published_at ||
      newsItem.date ||
      newsItem.timeAgo ||
      newsItem.created_at ||
      'Today',
  };
};

const ArticleDetail: React.FC = () => {
  const route = useRoute<ArticleDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { articleId, articleUrl, articleData } = route.params;
  const { colors } = useTheme();

  const [article, setArticle] = useState<Article | null>(
    articleData ? transformNewsItemToArticle(articleData) : null
  );
  const [relatedArticles, setRelatedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(!articleData);
  const [error, setError] = useState<string | null>(null);
  const [isBookmarkedArticle, setIsBookmarkedArticle] = useState(false);
  const [bannerImgError, setBannerImgError] = useState(false);
  const [failedRelatedImgs, setFailedRelatedImgs] = useState<
    Record<string, boolean>
  >({});

  const showFeedback = (msg: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(msg, ToastAndroid.SHORT);
    } else {
      Alert.alert('', msg);
    }
  };

  const loadArticle = useCallback(async () => {
    setBannerImgError(false);

    if (articleData) {
      const transformed = transformNewsItemToArticle(articleData);
      setArticle(transformed);
      setLoading(false);
      const bookmarked = await isBookmarked(transformed.id);
      setIsBookmarkedArticle(bookmarked);
    } else {
      setLoading(true);
      setError(null);
      try {
        const response = await apiService.getNewsDetailsById(Number(articleId));
        if (response?.article) {
          const transformed = transformNewsItemToArticle(response.article);
          setArticle(transformed);
          const bookmarked = await isBookmarked(transformed.id);
          setIsBookmarkedArticle(bookmarked);
        } else {
          setError('Article not found');
        }
      } catch {
        setError('Failed to load article. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    try {
      const rel = await apiService.getRelatedArticles();
      const list = Array.isArray(rel?.articles) ? rel.articles : [];
      setRelatedArticles(
        list
          .filter((item: any) => String(item.id) !== String(articleId))
          .slice(0, 4)
      );
    } catch {
      setRelatedArticles([]);
    }
  }, [articleId, articleData]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  const handleBookmarkToggle = async () => {
    const targetId = article?.id ?? articleId;
    if (targetId === undefined) return;

    if (isBookmarkedArticle) {
      await removeBookmark(targetId);
      setIsBookmarkedArticle(false);
      showFeedback('Removed from saved');
    } else {
      await addBookmark({
        id: String(targetId),
        category: article?.category || 'NEWS',
        headline: article?.title || 'Saved Article',
        title: article?.title || 'Saved Article',
        description: article?.description || '',
        content: article?.description || '',
        image: article?.image || '',
        author: article?.source || 'TaazaKhabar Desk',
        timeAgo: article?.date || 'Today',
        date: article?.date || 'Today',
        url: article?.sourceUrl || articleUrl || '',
      });
      setIsBookmarkedArticle(true);
      showFeedback('Article saved');
    }
  };

  const handleOpenUrl = () => {
    const targetUrl = article?.sourceUrl || articleUrl;
    if (targetUrl && targetUrl.trim() !== '') {
      Linking.openURL(targetUrl);
    } else {
      Alert.alert(
        'Link Unavailable',
        'The source link for this article is not available.'
      );
    }
  };

  const formatDisplayDate = (rawDate: string) => {
    const parsed = new Date(rawDate);
    if (!isNaN(parsed.getTime()) && rawDate.includes('-')) {
      return parsed.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    return rawDate;
  };

  const TopHeader = () => (
    <View
      style={[
        styles.topBar,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.iconBtn}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={ms(22)} color={colors.text} />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleBookmarkToggle}
        style={styles.iconBtn}
        activeOpacity={0.7}
      >
        <Ionicons
          name={isBookmarkedArticle ? 'bookmark' : 'bookmark-outline'}
          size={ms(22)}
          color={isBookmarkedArticle ? colors.primary : colors.text}
        />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <TopHeader />
        <View style={styles.skeletonContainer}>
          <View
            style={[styles.skeletonImage, { backgroundColor: colors.border }]}
          />
          <View
            style={[styles.skeletonTitle, { backgroundColor: colors.border }]}
          />
          <View
            style={[styles.skeletonText, { backgroundColor: colors.border }]}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !article) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <TopHeader />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.text }]}>
            {error || 'Something went wrong'}
          </Text>
          <TouchableOpacity
            onPress={loadArticle}
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const hasValidBanner = isValidImageUrl(article.image) && !bannerImgError;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <TopHeader />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image
          source={hasValidBanner ? { uri: article.image } : FALLBACK_LOGO}
          style={styles.image}
          resizeMode={hasValidBanner ? 'cover' : 'contain'}
          onError={() => setBannerImgError(true)}
        />

        <View style={styles.contentContainer}>
          <View style={styles.metaContainer}>
            <Text style={[styles.source, { color: colors.primary }]}>
              {article.source}
            </Text>
            <Text style={[styles.date, { color: colors.text }]}>
              {formatDisplayDate(article.date)}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            {article.title}
          </Text>

          <Text style={[styles.description, { color: colors.text }]}>
            {article.description}
          </Text>

          <TouchableOpacity
            onPress={handleOpenUrl}
            style={[styles.readMoreButton, { backgroundColor: colors.primary }]}
            activeOpacity={0.85}
          >
            <Text style={styles.readMoreText}>Read Full Article</Text>
          </TouchableOpacity>
        </View>

        {relatedArticles.length > 0 && (
          <View
            style={[
              styles.relatedSection,
              { borderTopColor: colors.border },
            ]}
          >
            <View style={styles.relatedHeader}>
              <View
                style={[styles.accentBar, { backgroundColor: colors.primary }]}
              />
              <Text style={[styles.relatedHeading, { color: colors.text }]}>
                More Stories
              </Text>
            </View>

            {relatedArticles.map((item, idx) => {
              const relKey = `${item.id}-${idx}`;
              const hasValidRelImg =
                isValidImageUrl(item.image) && !failedRelatedImgs[relKey];

              return (
                <TouchableOpacity
                  key={relKey}
                  style={[
                    styles.relatedCard,
                    { borderBottomColor: colors.border },
                  ]}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.push('ArticleDetail', {
                      articleId: item.id,
                      articleUrl: item.url,
                      articleData: item,
                    })
                  }
                >
                  <View style={styles.relatedTextBox}>
                    <Text
                      style={[styles.relatedSource, { color: colors.primary }]}
                    >
                      {(item.category || item.source || 'NEWS').toUpperCase()}
                    </Text>
                    <Text
                      style={[styles.relatedTitle, { color: colors.text }]}
                      numberOfLines={2}
                    >
                      {item.title || item.headline}
                    </Text>
                  </View>
                  <Image
                    source={
                      hasValidRelImg ? { uri: item.image } : FALLBACK_LOGO
                    }
                    style={styles.relatedThumb}
                    resizeMode={hasValidRelImg ? 'cover' : 'contain'}
                    onError={() =>
                      setFailedRelatedImgs(prev => ({
                        ...prev,
                        [relKey]: true,
                      }))
                    }
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingVertical: hp(10),
    borderBottomWidth: 1,
  },
  iconBtn: {
    padding: wp(6),
  },
  skeletonContainer: {
    padding: SPACING.screenPadding,
  },
  skeletonImage: {
    width: '100%',
    height: CARD_HEIGHT.articleBanner,
    borderRadius: RADIUS.sm,
    marginBottom: hp(14),
  },
  skeletonTitle: {
    width: '80%',
    height: hp(24),
    borderRadius: RADIUS.xs,
    marginBottom: hp(10),
  },
  skeletonText: {
    width: '100%',
    height: hp(16),
    borderRadius: RADIUS.xs,
    marginBottom: hp(8),
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.screenPadding,
  },
  errorText: {
    fontSize: FONT_SIZE.md,
    marginBottom: hp(14),
    textAlign: 'center',
  },
  retryButton: {
    paddingVertical: hp(10),
    paddingHorizontal: wp(20),
    borderRadius: RADIUS.sm,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  image: {
    width: '100%',
    height: CARD_HEIGHT.articleBanner,
    backgroundColor: '#121318',
  },
  contentContainer: {
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: hp(14),
    paddingBottom: hp(20),
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(8),
  },
  source: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  date: {
    fontSize: FONT_SIZE.xs,
    opacity: 0.7,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '800',
    lineHeight: ms(28),
    marginBottom: hp(10),
  },
  description: {
    fontSize: FONT_SIZE.md,
    lineHeight: ms(23),
    marginBottom: hp(18),
    opacity: 0.9,
  },
  readMoreButton: {
    paddingVertical: hp(13),
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  readMoreText: {
    color: '#fff',
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  relatedSection: {
    borderTopWidth: 6,
    paddingTop: hp(14),
    paddingBottom: hp(24),
  },
  relatedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    marginBottom: hp(10),
  },
  accentBar: {
    width: wp(4),
    height: hp(16),
    borderRadius: RADIUS.xs,
    marginRight: wp(8),
  },
  relatedHeading: {
    fontSize: FONT_SIZE.md,
    fontWeight: '800',
  },
  relatedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingVertical: hp(10),
    borderBottomWidth: 1,
  },
  relatedTextBox: {
    flex: 1,
    paddingRight: wp(12),
  },
  relatedSource: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    marginBottom: hp(3),
  },
  relatedTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    lineHeight: ms(19),
  },
  relatedThumb: {
    width: wp(96),
    height: hp(64),
    borderRadius: RADIUS.sm,
    backgroundColor: '#121318',
  },
});

export default ArticleDetail;