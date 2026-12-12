import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { Article } from '../../../types/news';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface TrendingNewsTickerProps {
  articles?: Article[];
}

const TrendingNewsTicker: React.FC<TrendingNewsTickerProps> = ({
  articles = [],
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { t } = useTranslation();

  const flashItems = articles
    .filter(item => item?.title && item.title.trim().length >= 5)
    .slice(0, 5);

  useEffect(() => {
    setCurrentIndex(0);
  }, [articles]);

  // Subtle live broadcast pulse on red dot
  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.25,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulseAnim]);

  // Smooth editorial headline cycle every 4 seconds
  useEffect(() => {
    if (flashItems.length <= 1) return;

    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -8,
          duration: 200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentIndex(prev => (prev + 1) % flashItems.length);
        slideAnim.setValue(8);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 240,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 240,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [flashItems.length, fadeAnim, slideAnim]);

  if (flashItems.length === 0) {
    return null;
  }

  const activeItem = flashItems[currentIndex % flashItems.length];
  const cleanTitle = String(activeItem.title || '')
    .replace(/<[^>]*>/g, '')
    .trim();

  const handleOpenArticle = () => {
    navigation.navigate('ArticleDetail', {
      articleId: activeItem.id,
      articleUrl: activeItem.url,
      articleData: activeItem,
    });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={handleOpenArticle}
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.dark
            ? 'rgba(239, 68, 68, 0.10)'
            : '#FFF5F5',
          borderColor: theme.dark
            ? 'rgba(239, 68, 68, 0.28)'
            : 'rgba(220, 38, 38, 0.18)',
        },
      ]}
    >
      {/* Left Live Pill */}
      <View
        style={[
          styles.liveBadge,
          { backgroundColor: theme.colors.primary || '#DC2626' },
        ]}
      >
        <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
        <Text style={styles.liveLabel}>{t('LIVE') || 'LIVE'}</Text>
      </View>

      {/* Center Animated Headline */}
      <Animated.View
        style={[
          styles.headlineBox,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <Text
          style={[styles.headlineText, { color: theme.colors.text }]}
          numberOfLines={1}
        >
          {cleanTitle}
        </Text>
      </Animated.View>

      {/* Right Counter + Chevron */}
      <View style={styles.rightMeta}>
        <Text
          style={[
            styles.counterText,
            { color: theme.colors.primary || '#DC2626' },
          ]}
        >
          {(currentIndex % flashItems.length) + 1}/{flashItems.length}
        </Text>
        <Icon
          name="chevron-right"
          size={ms(14)}
          color={theme.colors.primary || '#DC2626'}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.screenPadding,
    marginTop: hp(10),
    marginBottom: hp(4),
    paddingVertical: hp(7),
    paddingHorizontal: wp(9),
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: wp(8),
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(7),
    paddingVertical: hp(3),
    borderRadius: RADIUS.sm,
    gap: wp(4),
  },
  liveDot: {
    width: wp(5.5),
    height: wp(5.5),
    borderRadius: RADIUS.pill,
    backgroundColor: '#FFFFFF',
  },
  liveLabel: {
    color: '#FFFFFF',
    fontSize: ms(9.5),
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  headlineBox: {
    flex: 1,
    justifyContent: 'center',
  },
  headlineText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
  },
  rightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
  },
  counterText: {
    fontSize: ms(10),
    fontWeight: '800',
  },
});

export default TrendingNewsTicker;