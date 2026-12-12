import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { apiService } from '../../../services/apiService';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface TrendingItem {
  id: string;
  title: string;
}

const TrendingNewsTicker: React.FC = () => {
  const scrollX = useRef(new Animated.Value(0)).current;
  const [trendingData, setTrendingData] = useState<TrendingItem[]>([]);
  const [viewWidth, setViewWidth] = useState(0);
  const [loading, setLoading] = useState(true);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { t } = useTranslation();

  const fallbackData: TrendingItem[] = [
    { id: '1', title: 'Welcome to TaazaKhabar trending headlines!' },
    { id: '2', title: 'Stay tuned for the latest breaking news and updates' },
    { id: '3', title: 'Top stories of the day updated live' },
  ];

  const fetchTrendingData = async () => {
    try {
      setLoading(true);
      const response = await apiService.getNewsHeadlines('trending');
      const rawList =
        response?.headlines || response?.articles || response?.data || [];

      if (Array.isArray(rawList) && rawList.length > 0) {
        const mapped = rawList
          .map((item: any, idx: number) => ({
            id: String(item.id || idx + 1),
            title: String(item.title || '').replace(/<[^>]*>/g, '').trim(),
          }))
          .filter(item => item.title.length >= 5);

        setTrendingData(mapped.length > 0 ? mapped : fallbackData);
      } else {
        setTrendingData(fallbackData);
      }
    } catch {
      setTrendingData(fallbackData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrendingData();
  }, []);

  useEffect(() => {
    if (!trendingData.length || viewWidth === 0) return;

    if (animRef.current) animRef.current.stop();

    const totalWidth = trendingData.length * wp(220);
    const speed = 16;
    const totalDistance = totalWidth + viewWidth;
    const duration = totalDistance * speed;

    const createAnimation = () => {
      scrollX.setValue(viewWidth);
      const anim = Animated.timing(scrollX, {
        toValue: -totalWidth,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      });
      animRef.current = anim;
      anim.start(({ finished }) => {
        if (finished) createAnimation();
      });
    };

    createAnimation();

    return () => {
      if (animRef.current) animRef.current.stop();
    };
  }, [trendingData, viewWidth]);

  if (loading && !trendingData.length) {
    return (
      <View
        style={[
          styles.outerContainer,
          {
            borderBottomColor: theme.colors.border,
            borderTopColor: theme.colors.border,
            backgroundColor: theme.colors.background,
          },
        ]}
      >
        <View style={[styles.container, styles.centered]}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            {t('Loading trending news...')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.outerContainer,
        {
          borderBottomColor: theme.colors.border,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.background,
        },
      ]}
    >
      <View style={styles.container}>
        <View
          style={[
            styles.labelContainer,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          <Text style={styles.labelText}>{t('TRENDING')}</Text>
        </View>

        <View
          style={[
            styles.contentContainer,
            { backgroundColor: theme.colors.background },
          ]}
          onLayout={event => {
            const { width } = event.nativeEvent.layout;
            setViewWidth(width);
          }}
        >
          <Animated.View
            style={[
              styles.animatedContainer,
              { transform: [{ translateX: scrollX }] },
            ]}
          >
            {[...trendingData, ...trendingData].map((item, index) => (
              <TouchableOpacity
                key={`${item.id}-${index}`}
                style={styles.itemWrapper}
                onPress={() =>
                  navigation.navigate('ArticleDetail', {
                    articleId: Number(item.id),
                  })
                }
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.itemContainer,
                    {
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.card,
                    },
                  ]}
                >
                  <Text
                    style={[styles.newsText, { color: theme.colors.text }]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Icon
                    name="chevron-right"
                    size={ms(14)}
                    color={theme.colors.primary}
                    style={styles.separatorIcon}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    borderBottomWidth: 1,
    borderTopWidth: 1,
  },
  container: {
    flexDirection: 'row',
    height: hp(40),
    alignItems: 'center',
    overflow: 'hidden',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: wp(8),
  },
  labelContainer: {
    paddingHorizontal: SPACING.screenPadding,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  labelText: {
    fontWeight: '800',
    fontSize: FONT_SIZE.xs,
    color: '#ffffff',
    letterSpacing: 0.6,
  },
  contentContainer: {
    flex: 1,
    overflow: 'hidden',
    paddingVertical: hp(4),
  },
  animatedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemWrapper: {
    paddingHorizontal: wp(4),
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: wp(12),
    paddingVertical: hp(4),
  },
  newsText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  separatorIcon: {
    marginLeft: wp(4),
  },
  loadingText: {
    fontSize: FONT_SIZE.xs,
  },
});

export default TrendingNewsTicker;