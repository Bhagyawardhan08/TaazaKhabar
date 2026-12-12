import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface TopPick {
  id: number | string;
  category: string;
  headline?: string;
  title?: string;
  image: string;
  url?: string;
}

interface TopPicksProps {
  topPicks: TopPick[];
  onPickPress?: (id: any, url?: string) => void;
}

const TopPicksCarousel: React.FC<TopPicksProps> = ({
  topPicks,
  onPickPress = () => {},
}) => {
  const theme = useTheme();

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
        scrollContent: {
          paddingHorizontal: SPACING.screenPadding,
          gap: wp(12),
        },
        card: {
          width: wp(185),
          height: hp(260),
          borderRadius: RADIUS.md,
          overflow: 'hidden',
          backgroundColor: '#1a1a1a',
        },
        image: {
          width: '100%',
          height: '100%',
          resizeMode: 'cover',
        },
        gradientOverlay: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '58%',
        },
        textOverlay: {
          position: 'absolute',
          bottom: hp(12),
          left: wp(12),
          right: wp(12),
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
          color: '#fff',
          lineHeight: ms(19),
        },
      }),
    [theme]
  );

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.accentBar} />
        <Text style={styles.sectionTitle}>Top Picks</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        removeClippedSubviews={false}
      >
        {topPicks.map((item: TopPick, index: number) => {
          const displayTitle = item.title || item.headline || 'Trending Story';
          const displayCategory = (item.category || 'TOP PICK').toUpperCase();

          return (
            <TouchableOpacity
              key={`${item.id}-${index}`}
              style={styles.card}
              onPress={() => onPickPress(item.id, item.url)}
              activeOpacity={0.9}
            >
              <Image
                source={{
                  uri: item.image || 'https://via.placeholder.com/200x300',
                }}
                style={styles.image}
                fadeDuration={0}
              />
              <LinearGradient
                colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.9)']}
                style={styles.gradientOverlay}
              />
              <View style={styles.textOverlay}>
                <Text style={styles.category}>{displayCategory}</Text>
                <Text style={styles.headline} numberOfLines={3}>
                  {displayTitle}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default TopPicksCarousel;