import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { apiService } from '../../../services/apiService';
import {
  SPACING,
  FONT_SIZE,
  CARD_HEIGHT,
  RADIUS,
} from '../../../utils/layout';
import { hp, ms } from '../../../utils/responsive';

interface Article {
  id: number;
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

interface MainFeaturedArticleProps {
  article?: any;
  onPress?: (id: number, url?: string) => void;
}

const MainFeaturedArticle: React.FC<MainFeaturedArticleProps> = ({
  article: propArticle,
  onPress,
}) => {
  const [fetchedArticle, setFetchedArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(!propArticle);

  const handlePress = (id: number, url?: string) => {
    if (onPress) onPress(id, url);
  };

  useEffect(() => {
    if (propArticle) {
      setLoading(false);
      return;
    }

    const loadDefaultArticle = async () => {
      try {
        setLoading(true);
        const res = await apiService.getArticles('');
        if (res?.articles?.length > 0) {
          setFetchedArticle(res.articles[0]);
        }
      } catch (err) {
        console.error('MainFeaturedArticle fallback error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDefaultArticle();
  }, [propArticle]);

  const activeArticle = propArticle || fetchedArticle;

  if (loading && !activeArticle) {
    return (
      <View style={[styles.mainArticle, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#DC143C" />
      </View>
    );
  }

  if (!activeArticle) return null;

  const displayTitle =
    activeArticle.title || activeArticle.headline || 'Breaking News';
  const displayTime = activeArticle.timeAgo || activeArticle.date || 'Today';
  const displayImage =
    activeArticle.image || 'https://via.placeholder.com/800x600';

  return (
    <TouchableOpacity
      style={styles.mainArticle}
      activeOpacity={0.95}
      onPress={() => handlePress(activeArticle.id, activeArticle.url)}
    >
      <Image
        source={{ uri: displayImage }}
        style={styles.mainImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.92)']}
        locations={[0, 0.55, 1]}
        style={styles.gradientOverlay}
      >
        <View style={styles.contentContainer}>
          <View style={styles.articleMetaContainer}>
            <Text style={styles.articleCategory}>
              {activeArticle.category || 'GENERAL'}
            </Text>
            <Text style={styles.articleTime}>{displayTime}</Text>
          </View>
          <Text style={styles.mainHeadline} numberOfLines={3}>
            {displayTitle}
          </Text>
          {activeArticle.description ? (
            <Text style={styles.articleDescription} numberOfLines={3}>
              {activeArticle.description}
            </Text>
          ) : null}
          <Text style={styles.articleAuthor}>
            {activeArticle.author || 'News Desk'}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  mainArticle: {
    position: 'relative',
    width: '100%',
    height: CARD_HEIGHT.mainFeatured,
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  contentContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.cardPadding,
    paddingBottom: hp(18),
  },
  articleMetaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(6),
  },
  articleCategory: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  articleTime: {
    fontSize: FONT_SIZE.xs,
    color: '#E0E0E0',
  },
  mainHeadline: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: '#fff',
    marginBottom: hp(6),
    lineHeight: ms(25),
  },
  articleDescription: {
    fontSize: FONT_SIZE.sm,
    color: '#F2F2F2',
    marginBottom: hp(8),
    lineHeight: ms(19),
  },
  articleAuthor: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: '#CCCCCC',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MainFeaturedArticle;