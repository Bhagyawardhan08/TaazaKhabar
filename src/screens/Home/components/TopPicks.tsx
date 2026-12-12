import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

const FALLBACK_LOGO = require('../../../assets/images/Taaza_khabar.png');

export interface StoryPick {
  id: number | string;
  category?: string;
  headline?: string;
  title?: string;
  image?: string;
  url?: string;
  timeAgo?: string;
  date?: string;
}

interface TopPicksProps {
  topPicks: StoryPick[];
  onPickPress?: (id: any, url?: string, item?: StoryPick) => void;
}

const TopPicksCarousel: React.FC<TopPicksProps> = ({
  topPicks,
  onPickPress = () => {},
}) => {
  const theme = useTheme();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const stories = useMemo(() => {
    return (topPicks || []).filter(item => item?.title || item?.headline);
  }, [topPicks]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor: theme.colors.background,
          paddingTop: hp(14),
          paddingBottom: hp(20),
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
        sectionHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: SPACING.screenPadding,
          marginBottom: hp(12),
        },
        accentBar: {
          width: wp(4),
          height: hp(18),
          backgroundColor: theme.colors.primary,
          borderRadius: RADIUS.xs,
          marginRight: wp(8),
        },
        sectionTitle: {
          fontSize: FONT_SIZE.lg,
          fontWeight: '800',
          color: theme.colors.text,
          letterSpacing: 0.2,
        },
        listContent: {
          paddingHorizontal: SPACING.screenPadding,
          gap: wp(12),
        },
        card: {
          width: wp(185),
          height: hp(260),
          borderRadius: RADIUS.md,
          overflow: 'hidden',
          backgroundColor: '#121318',
        },
        image: {
          width: '100%',
          height: '100%',
        },
        gradientOverlay: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '62%',
          justifyContent: 'flex-end',
          padding: wp(12),
        },
        category: {
          fontSize: FONT_SIZE.xs,
          fontWeight: '700',
          color: '#ff6b6b',
          marginBottom: hp(4),
          letterSpacing: 0.4,
        },
        headline: {
          fontSize: FONT_SIZE.sm,
          fontWeight: '700',
          color: '#FFFFFF',
          lineHeight: ms(19),
        },
      }),
    [theme]
  );

  if (stories.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.accentBar} />
        <Text style={styles.sectionTitle}>Top Picks</Text>
      </View>

      <FlatList
        data={stories}
        horizontal
        keyExtractor={(item, index) => `top-pick-${item.id}-${index}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => {
          const itemKey = `${item.id}-${index}`;
          const displayTitle = item.title || item.headline || '';
          const displayCategory = (item.category || 'TOP PICK').toUpperCase();
          const hasValidUri =
            typeof item.image === 'string' &&
            item.image.trim().length > 0 &&
            !item.image.includes('via.placeholder.com') &&
            !failedImages[itemKey];

          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => onPickPress(item.id, item.url, item)}
              activeOpacity={0.9}
            >
              <Image
                source={hasValidUri ? { uri: item.image } : FALLBACK_LOGO}
                style={styles.image}
                resizeMode={hasValidUri ? 'cover' : 'contain'}
                fadeDuration={0}
                onError={() =>
                  setFailedImages(prev => ({ ...prev, [itemKey]: true }))
                }
              />

              <LinearGradient
                colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.92)']}
                style={styles.gradientOverlay}
              >
                <Text style={styles.category}>{displayCategory}</Text>
                <Text style={styles.headline} numberOfLines={3}>
                  {displayTitle}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

export default TopPicksCarousel;