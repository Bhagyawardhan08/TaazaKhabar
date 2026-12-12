import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQ_LIST = [
  {
    category: 'News & Languages',
    question: 'How do I switch between English and Hindi news?',
    answer:
      'Tap the translate pill (हिं / EN) in the top-right header of the Home screen, or open Profile > News Language to switch both app labels and news headlines between English and Hindi.',
  },
  {
    category: 'News & Languages',
    question: 'How often are breaking news stories updated?',
    answer:
      'TaazaKhabar refreshes top headlines in real time across Politics, Technology, Sports, Business, Entertainment, and World categories. You can also pull down on any feed to fetch the latest stories immediately.',
  },
  {
    category: 'Bookmarks & Offline',
    question: 'Can I save articles to read later?',
    answer:
      'Yes. Tap the Save / Bookmark icon on any news card in the Home feed, Discover search, or inside an article page. All saved stories stay stored in your Bookmarks tab even after restarting the app.',
  },
  {
    category: 'Bookmarks & Offline',
    question: 'What happens if my internet connection is slow or offline?',
    answer:
      'TaazaKhabar automatically falls back to cached and curated headlines so the app never crashes or shows a blank screen when your mobile network fluctuates.',
  },
  {
    category: 'Alerts & Display',
    question: 'How do I manage breaking news alerts and unread badges?',
    answer:
      'Tap the bell icon on the Home header to view unread breaking alerts. Opening an alert or tapping "Mark all read" updates your unread badge counter automatically. You can customize alert types in Profile > Alert Preferences.',
  },
  {
    category: 'Alerts & Display',
    question: 'Does TaazaKhabar support Dark Mode?',
    answer:
      'Yes. Go to Profile > Dark Appearance to toggle between crisp Daylight Mode and low-glare Dark Mode for comfortable reading at night.',
  },
];

const FAQs = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const { colors, dark: isDark } = useTheme();

  const toggle = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(index === expandedIndex ? null : index);
  };

  const screenBg = isDark ? colors.background : '#F6F7FB';
  const cardBg = isDark ? colors.card : '#FFFFFF';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: screenBg }]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroBanner}>
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: `${colors.primary}18` },
            ]}
          >
            <Ionicons name="help-buoy" size={ms(24)} color={colors.primary} />
          </View>
          <Text style={[styles.header, { color: colors.text }]}>
            Frequently Asked Questions
          </Text>
          <Text style={[styles.subHeader, { color: colors.text }]}>
            Quick answers about feeds, languages, saved stories, and alerts on TaazaKhabar.
          </Text>
        </View>

        {FAQ_LIST.map((faq, index) => {
          const isOpen = expandedIndex === index;
          return (
            <TouchableOpacity
              key={index}
              onPress={() => toggle(index)}
              activeOpacity={0.8}
              style={[
                styles.faqCard,
                {
                  backgroundColor: cardBg,
                  borderColor: isOpen ? `${colors.primary}45` : 'transparent',
                  borderWidth: 1,
                },
              ]}
            >
              <View style={styles.cardTopRow}>
                <Text style={[styles.categoryTag, { color: colors.primary }]}>
                  {faq.category.toUpperCase()}
                </Text>
                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={ms(18)}
                  color={isOpen ? colors.primary : colors.text}
                />
              </View>

              <Text style={[styles.question, { color: colors.text }]}>
                {faq.question}
              </Text>

              {isOpen && (
                <Text style={[styles.answer, { color: colors.text }]}>
                  {faq.answer}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: SPACING.screenPadding,
    paddingBottom: hp(32),
  },
  heroBanner: {
    marginBottom: hp(18),
  },
  iconBadge: {
    width: wp(44),
    height: wp(44),
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(10),
  },
  header: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '800',
    marginBottom: hp(4),
  },
  subHeader: {
    fontSize: FONT_SIZE.xs,
    lineHeight: ms(18),
    opacity: 0.65,
  },
  faqCard: {
    borderRadius: RADIUS.md,
    padding: wp(15),
    marginBottom: hp(10),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowRadius: 8,
        shadowOpacity: 0.06,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(5),
  },
  categoryTag: {
    fontSize: ms(10),
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  question: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    lineHeight: ms(20),
  },
  answer: {
    marginTop: hp(8),
    fontSize: FONT_SIZE.xs,
    lineHeight: ms(19),
    opacity: 0.75,
  },
});

export default FAQs;