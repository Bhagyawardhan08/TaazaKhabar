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

interface MainFeaturedArticleProps {
  article?: any;
  onPress?: (id: number | string, url?: string) => void;
}

const MainFeaturedArticle: React.FC<MainFeaturedArticleProps> = ({
  article: propArticle,
  onPress,
}) => {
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
        <ActivityIndicator size="large" color="#DC2626" />
      </View>
    );
  }

  if (!activeArticle) return null;

  const displayTitle =
    activeArticle.title || activeArticle.headline || 'Top Story';
  const displayTime = activeArticle.timeAgo || activeArticle.date || 'Today';
  const displayCategory = (activeArticle.category || 'GENERAL').toUpperCase();
  const hasValidImage =
    typeof activeArticle.image === 'string' &&
    activeArticle.image.trim().length > 0 &&
    !activeArticle.image.includes('via.placeholder.com') &&
    !imgError;

  return (
    <TouchableOpacity
      style={styles.mainArticle}
      activeOpacity={0.93}
      onPress={() => handlePress(activeArticle.id, activeArticle.url)}
    >
      <Image
        source={hasValidImage ? { uri: activeArticle.image } : FALLBACK_LOGO}
        style={styles.mainImage}
        resizeMode={hasValidImage ? 'cover' : 'contain'}
        onError={() => setImgError(true)}
      />
      <LinearGradient
        colors={['rgba(0,0,0,0.12)', 'rgba(0,0,0,0.52)', 'rgba(0,0,0,0.94)']}
        locations={[0, 0.5, 1]}
        style={styles.gradientOverlay}
      >
        {/* Top Row: Category Pill + Lead Tag */}
        <View style={styles.topBadgeRow}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>{displayCategory}</Text>
          </View>
          <View style={styles.leadTag}>
            <Text style={styles.leadTagText}>TOP STORY</Text>
          </View>
        </View>

        {/* Bottom Editorial Content */}
        <View style={styles.contentContainer}>
          <Text style={styles.mainHeadline} numberOfLines={3}>
            {displayTitle}
          </Text>

          {activeArticle.description ? (
            <Text style={styles.articleDescription} numberOfLines={2}>
              {activeArticle.description}
            </Text>
          ) : null}

          <View style={styles.metaFooter}>
            <Text style={styles.articleAuthor} numberOfLines={1}>
              {activeArticle.author || 'News Desk'}
            </Text>
            <Text style={styles.metaDot}>•</Text>
            <Text style={styles.articleTime}>{displayTime}</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  mainArticle: {
    position: 'relative',
    marginHorizontal: SPACING.screenPadding,
    marginTop: hp(10),
    marginBottom: hp(6),
    height: CARD_HEIGHT.mainFeatured,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: '#111216',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: SPACING.cardPadding,
  },
  topBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPill: {
    backgroundColor: '#DC2626',
    paddingHorizontal: wp(10),
    paddingVertical: hp(4),
    borderRadius: RADIUS.sm,
  },
  categoryPillText: {
    fontSize: ms(10),
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  leadTag: {
    backgroundColor: 'rgba(15, 17, 22, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: wp(9),
    paddingVertical: hp(4),
    borderRadius: RADIUS.sm,
  },
  leadTagText: {
    fontSize: ms(9.5),
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: 0.8,
  },
  contentContainer: {
    justifyContent: 'flex-end',
  },
  mainHeadline: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: hp(6),
    lineHeight: ms(25),
  },
  articleDescription: {
    fontSize: FONT_SIZE.sm,
    color: 'rgba(255, 255, 255, 0.82)',
    marginBottom: hp(10),
    lineHeight: ms(19),
  },
  metaFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  articleAuthor: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: '#E2E8F0',
    maxWidth: '65%',
  },
  metaDot: {
    color: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: wp(6),
    fontSize: FONT_SIZE.xs,
  },
  articleTime: {
    fontSize: FONT_SIZE.xs,
    color: '#CBD5E1',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MainFeaturedArticle;