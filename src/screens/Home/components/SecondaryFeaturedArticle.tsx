import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { apiService } from '../../../services/apiService';
import {
  SPACING,
  FONT_SIZE,
  CARD_HEIGHT,
  RADIUS,
} from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

const FALLBACK_LOGO = require('../../../assets/images/Taaza_khabar.png');

interface Article {
  id: number | string;
  image: string;
  category: string;
  timeAgo?: string;
  date?: string;
  title?: string;
  headline?: string;
  description?: string;
  author: string;
  url?: string;
}

interface SecondaryFeaturedArticleProps {
  article?: any;
  newsId?: number;
  onPress?: (id: number | string, url?: string) => void;
}

const SecondaryFeaturedArticle: React.FC<SecondaryFeaturedArticleProps> = ({
  article: propArticle,
  onPress,
}) => {
  const theme = useTheme();
  const [fetchedArticle, setFetchedArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(!propArticle);
  const [imgError, setImgError] = useState(false);

  const handlePress = (id: number | string, url?: string) => {
    if (onPress) onPress(id, url);
  };

  useEffect(() => {
    setImgError(false);
  }, [propArticle]);

  useEffect(() => {
    if (propArticle) {
      setLoading(false);
      return;
    }

    const loadFallbackArticle = async () => {
      try {
        setLoading(true);
        const res = await apiService.getArticles('');
        if (res?.articles && res.articles.length > 1) {
          setFetchedArticle(res.articles[1]);
        } else if (res?.articles?.length > 0) {
          setFetchedArticle(res.articles[0]);
        }
      } catch (err) {
        console.error('SecondaryFeaturedArticle fallback error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadFallbackArticle();
  }, [propArticle]);

  const activeArticle = propArticle || fetchedArticle;

  if (loading && !activeArticle) {
    return (
      <View
        style={[
          styles.secondaryArticle,
          styles.loadingContainer,
          { backgroundColor: theme.colors.card },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!activeArticle) return null;

  const displayTitle =
    activeArticle.title || activeArticle.headline || 'Top Story';
  const displayTime = activeArticle.timeAgo || activeArticle.date || 'Today';
  const displayCategory = activeArticle.category || 'News';
  const hasValidImage =
    typeof activeArticle.image === 'string' &&
    activeArticle.image.trim().length > 0 &&
    !activeArticle.image.includes('via.placeholder.com') &&
    !imgError;

  return (
    <TouchableOpacity
      style={[
        styles.secondaryArticle,
        {
          backgroundColor: theme.colors.card,
          borderBottomColor: theme.colors.border,
        },
      ]}
      activeOpacity={0.95}
      onPress={() => handlePress(activeArticle.id, activeArticle.url)}
    >
      <Image
        source={hasValidImage ? { uri: activeArticle.image } : FALLBACK_LOGO}
        style={styles.secondaryImage}
        resizeMode={hasValidImage ? 'cover' : 'contain'}
        onError={() => setImgError(true)}
      />
      <View style={styles.secondaryArticleContent}>
        <View style={styles.liveIndicatorContainer}>
          {displayCategory.toLowerCase() === 'live' ? (
            <View
              style={[
                styles.liveIndicator,
                { backgroundColor: theme.colors.primary },
              ]}
            />
          ) : null}
          <Text
            style={[styles.categoryText, { color: theme.colors.primary }]}
          >
            {displayCategory}
          </Text>
          <Text style={[styles.articleTime, { color: theme.colors.text }]}>
            {displayTime}
          </Text>
        </View>
        <Text
          style={[styles.secondaryHeadline, { color: theme.colors.text }]}
          numberOfLines={3}
        >
          {displayTitle}
        </Text>
        {activeArticle.description ? (
          <Text
            style={[styles.articleDescription, { color: theme.colors.text }]}
            numberOfLines={3}
          >
            {activeArticle.description}
          </Text>
        ) : null}
        <Text style={[styles.articleAuthor, { color: theme.colors.text }]}>
          {activeArticle.author || 'News Desk'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  secondaryArticle: {
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: hp(14),
    borderBottomWidth: 1,
  },
  secondaryImage: {
    width: '100%',
    height: CARD_HEIGHT.secondaryFeatured,
    borderRadius: RADIUS.sm,
    marginBottom: hp(10),
    backgroundColor: '#121318',
  },
  secondaryArticleContent: {
    paddingBottom: hp(14),
  },
  liveIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(6),
  },
  liveIndicator: {
    width: wp(8),
    height: wp(8),
    borderRadius: RADIUS.pill,
    marginRight: wp(6),
  },
  categoryText: {
    fontWeight: '700',
    fontSize: FONT_SIZE.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  articleTime: {
    fontSize: FONT_SIZE.xs,
    opacity: 0.75,
  },
  secondaryHeadline: {
    fontSize: FONT_SIZE.lg,
    marginBottom: hp(6),
    lineHeight: ms(24),
    fontWeight: '700',
  },
  articleDescription: {
    fontSize: FONT_SIZE.sm,
    marginBottom: hp(8),
    lineHeight: ms(19),
    opacity: 0.85,
  },
  articleAuthor: {
    fontWeight: '600',
    fontSize: FONT_SIZE.xs,
    opacity: 0.7,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: CARD_HEIGHT.secondaryFeatured,
  },
});

export default SecondaryFeaturedArticle;