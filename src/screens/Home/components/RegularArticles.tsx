import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../../context/ThemeContext';
import { addBookmark, removeBookmark, isBookmarked } from '../../../utils/storage';
import { apiService } from '../../../services/apiService';
import { Article } from '../../../types/news';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

const FALLBACK_LOGO = require('../../../assets/images/Taaza_khabar.png');

interface RegularArticlesProps {
  articles?: Article[];
  onArticlePress: (id: number | string, url?: string) => void;
  onBookmarkChange?: () => void;
}

const RegularArticles: React.FC<RegularArticlesProps> = ({
  articles: propArticles,
  onArticlePress,
  onBookmarkChange,
}) => {
  const theme = useTheme();
  const [fetchedArticles, setFetchedArticles] = useState<Article[]>([]);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(!propArticles);

  useEffect(() => {
    if (propArticles && propArticles.length > 0) {
      setLoading(false);
      return;
    }

    const loadDefaultArticles = async () => {
      try {
        setLoading(true);
        const res = await apiService.getArticles('');
        if (res?.articles && Array.isArray(res.articles)) {
          setFetchedArticles(res.articles.slice(2));
        }
      } catch (err) {
        console.error('RegularArticles fallback error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDefaultArticles();
  }, [propArticles]);

  const activeArticles =
    propArticles && propArticles.length > 0 ? propArticles : fetchedArticles;

  const syncBookmarkStatuses = useCallback(async () => {
    if (activeArticles.length === 0) return;
    const bookmarkStatus: Record<string, boolean> = {};
    for (const article of activeArticles) {
      const key = String(article.id);
      bookmarkStatus[key] = await isBookmarked(key);
    }
    setBookmarkedArticles(bookmarkStatus);
  }, [activeArticles]);

  useEffect(() => {
    syncBookmarkStatuses();
  }, [syncBookmarkStatuses]);

  useFocusEffect(
    useCallback(() => {
      syncBookmarkStatuses();
    }, [syncBookmarkStatuses])
  );

  const toggleBookmark = async (article: Article) => {
    const key = String(article.id);
    const isCurrentlyBookmarked = !!bookmarkedArticles[key];
    const displayHeadline = article.title || article.headline || 'News Update';
    const displayTime = article.timeAgo || article.date || 'Today';

    if (isCurrentlyBookmarked) {
      await removeBookmark(key);
      Toast.show('Removed from saved', Toast.SHORT);
    } else {
      await addBookmark({
        id: key,
        url: article.url,
        category: article.category || 'NEWS',
        headline: displayHeadline,
        title: displayHeadline,
        description: article.description || '',
        content: article.content || article.description || '',
        image: article.image || '',
        author: article.author || 'TaazaKhabar Desk',
        timeAgo: displayTime,
        date: displayTime,
      });
      Toast.show('Story saved', Toast.SHORT);
    }

    setBookmarkedArticles(prev => ({
      ...prev,
      [key]: !isCurrentlyBookmarked,
    }));

    if (onBookmarkChange) {
      onBookmarkChange();
    }
  };

  const shareToWhatsApp = (headline: string, url?: string) => {
    const message = url ? `${headline}\n${url}` : headline;
    const whatsappURL = `whatsapp://send?text=${encodeURIComponent(message)}`;
    Linking.openURL(whatsappURL).catch(error => {
      console.log('Error opening WhatsApp:', error);
    });
  };

  if (loading && activeArticles.length === 0) {
    return (
      <View
        style={[
          styles.noArticlesContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!activeArticles || activeArticles.length === 0) {
    return (
      <View
        style={[
          styles.noArticlesContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Text style={[styles.noArticlesText, { color: theme.colors.text }]}>
          No articles available
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {activeArticles.map((item, index) => {
        const key = String(item.id);
        const imgKey = `${key}-${index}`;
        const isSaved = !!bookmarkedArticles[key];
        const displayHeadline = item.title || item.headline || 'Breaking News';
        const displayTime = item.timeAgo || item.date || 'Today';
        const hasValidImage =
          typeof item.image === 'string' &&
          item.image.trim().length > 0 &&
          !item.image.includes('via.placeholder.com') &&
          !failedImages[imgKey];

        return (
          <TouchableOpacity
            key={imgKey}
            style={[
              styles.regularArticle,
              {
                backgroundColor: theme.colors.background,
                borderBottomColor: theme.colors.border,
              },
            ]}
            activeOpacity={0.95}
            onPress={() => onArticlePress(item.id, item.url)}
          >
            <View style={styles.regularArticleContent}>
              <View style={styles.articleMetaContainer}>
                <Text
                  style={[
                    styles.articleCategory,
                    { color: theme.colors.primary },
                  ]}
                >
                  {(item.category || 'NEWS').toUpperCase()}
                </Text>
                <Text style={[styles.articleTime, { color: theme.colors.text }]}>
                  {displayTime}
                </Text>
              </View>
              <Text
                style={[styles.regularHeadline, { color: theme.colors.text }]}
                numberOfLines={3}
                ellipsizeMode="tail"
              >
                {displayHeadline}
              </Text>
              <Text
                style={[styles.articleAuthor, { color: theme.colors.text }]}
                numberOfLines={1}
              >
                {item.author || 'TaazaKhabar Desk'}
              </Text>
            </View>

            <View style={styles.imageContainer}>
              <Image
                source={hasValidImage ? { uri: item.image } : FALLBACK_LOGO}
                style={styles.regularImage}
                resizeMode={hasValidImage ? 'cover' : 'contain'}
                onError={() =>
                  setFailedImages(prev => ({ ...prev, [imgKey]: true }))
                }
              />
              <View style={styles.buttonsContainer}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => shareToWhatsApp(displayHeadline, item.url)}
                >
                  <Icon name="logo-whatsapp" size={ms(14)} color="#25D366" />
                  <Text style={styles.shareText}>Share</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => toggleBookmark(item)}
                >
                  <Icon
                    name={isSaved ? 'bookmark' : 'bookmark-outline'}
                    size={ms(14)}
                    color={isSaved ? theme.colors.primary : theme.colors.text}
                  />
                  <Text
                    style={[
                      styles.bookmarkText,
                      {
                        color: isSaved
                          ? theme.colors.primary
                          : theme.colors.text,
                      },
                    ]}
                  >
                    Save
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: hp(8),
  },
  regularArticle: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.screenPadding,
    paddingVertical: hp(14),
    borderBottomWidth: 1,
  },
  regularArticleContent: {
    flex: 1,
    paddingRight: wp(12),
    justifyContent: 'space-between',
  },
  articleMetaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(5),
  },
  articleCategory: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    marginRight: wp(8),
    letterSpacing: 0.3,
  },
  articleTime: {
    fontSize: FONT_SIZE.xs,
    opacity: 0.7,
  },
  regularHeadline: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    marginBottom: hp(6),
    lineHeight: ms(19),
  },
  articleAuthor: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
    opacity: 0.7,
  },
  imageContainer: {
    width: wp(122),
    alignItems: 'center',
  },
  regularImage: {
    width: '100%',
    height: hp(78),
    borderRadius: RADIUS.sm,
    backgroundColor: '#121318',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp(8),
    width: '100%',
    paddingHorizontal: wp(2),
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(2),
  },
  shareText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: '#25D366',
    marginLeft: wp(4),
  },
  bookmarkText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    marginLeft: wp(4),
  },
  noArticlesContainer: {
    padding: wp(20),
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  noArticlesText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
});

export default RegularArticles;