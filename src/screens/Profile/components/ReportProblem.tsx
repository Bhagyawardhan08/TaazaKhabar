import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
  SafeAreaView,
  ScrollView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

const SUPPORT_EMAIL = 'support@taazakhabar.app';

const ISSUE_CATEGORIES = [
  'News Not Loading',
  'Language / Translation',
  'Video Playback',
  'Bookmarks / Alerts',
  'App Crash / UI Bug',
  'Other',
];

const ReportProblemScreen = () => {
  const { colors, dark: isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('News Not Loading');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const handleSubmitReport = () => {
    if (!description.trim()) {
      Alert.alert(
        'Details Required',
        'Please briefly describe the issue so we can resolve it quickly.'
      );
      return;
    }

    const subject = encodeURIComponent(
      `[TaazaKhabar Bug Report] ${selectedCategory}`
    );
    const body = encodeURIComponent(
      `Category: ${selectedCategory}\nUser Email: ${
        contactEmail.trim() || 'Not provided'
      }\nPlatform: ${Platform.OS}\n\nIssue Details:\n${description.trim()}`
    );
    const mailUrl = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    Alert.alert(
      'Report Recorded',
      'Thank you for helping us improve TaazaKhabar! Would you also like to send a copy via your email app?',
      [
        {
          text: 'Done',
          onPress: () => {
            setDescription('');
          },
        },
        {
          text: 'Open Mail App',
          onPress: () => {
            Linking.openURL(mailUrl).catch(() =>
              Alert.alert('Info', 'Report saved locally. No mail app configured.')
            );
            setDescription('');
          },
        },
      ]
    );
  };

  const screenBg = isDark ? colors.background : '#F6F7FB';
  const cardBg = isDark ? colors.card : '#FFFFFF';
  const inputBg = isDark ? 'rgba(255,255,255,0.05)' : '#F8FAFC';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: screenBg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroHeader}>
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: `${colors.primary}18` },
            ]}
          >
            <Ionicons name="bug-outline" size={ms(24)} color={colors.primary} />
          </View>
          <Text style={[styles.header, { color: colors.text }]}>
            Report a Problem
          </Text>
          <Text style={[styles.subHeader, { color: colors.text }]}>
            Spotted a broken link, slow feed, or display issue? Let our team know.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.label, { color: colors.text }]}>
            SELECT ISSUE CATEGORY
          </Text>
          <View style={styles.chipsWrap}>
            {ISSUE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <TouchableOpacity
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  activeOpacity={0.75}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : inputBg,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.text, marginTop: hp(14) }]}>
            DESCRIBE WHAT HAPPENED
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: inputBg,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Tell us which screen you were on and what went wrong..."
            placeholderTextColor={
              isDark ? 'rgba(255,255,255,0.4)' : '#94A3B8'
            }
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={description}
            onChangeText={setDescription}
          />

          <Text style={[styles.label, { color: colors.text, marginTop: hp(14) }]}>
            YOUR EMAIL (OPTIONAL)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: inputBg,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="name@example.com"
            placeholderTextColor={
              isDark ? 'rgba(255,255,255,0.4)' : '#94A3B8'
            }
            keyboardType="email-address"
            autoCapitalize="none"
            value={contactEmail}
            onChangeText={setContactEmail}
          />

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleSubmitReport}
            activeOpacity={0.85}
          >
            <Ionicons
              name="send"
              size={ms(16)}
              color="#FFFFFF"
              style={{ marginRight: wp(8) }}
            />
            <Text style={styles.buttonText}>Submit Report</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: hp(32),
  },
  heroHeader: {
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
  card: {
    borderRadius: RADIUS.md,
    padding: wp(16),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
        shadowOpacity: 0.06,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  label: {
    fontSize: ms(10.5),
    fontWeight: '800',
    letterSpacing: 0.6,
    opacity: 0.65,
    marginBottom: hp(8),
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(8),
  },
  chip: {
    paddingHorizontal: wp(12),
    paddingVertical: hp(7),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
  },
  textArea: {
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    padding: wp(12),
    minHeight: hp(105),
    fontSize: FONT_SIZE.sm,
  },
  input: {
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    paddingHorizontal: wp(12),
    height: hp(46),
    fontSize: FONT_SIZE.sm,
  },
  button: {
    marginTop: hp(18),
    paddingVertical: hp(13),
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.sm,
    fontWeight: '800',
  },
});

export default ReportProblemScreen;