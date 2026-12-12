import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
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

const SUPPORT_EMAIL = 'editorial@taazakhabar.app';

const ContactUsScreen = () => {
  const { colors, dark: isDark } = useTheme();

  const handleSendEmail = () => {
    const subject = encodeURIComponent('Reader Inquiry - TaazaKhabar App');
    const body = encodeURIComponent('Hello TaazaKhabar Editorial Desk,\n\n');
    const url = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('Mail App Unavailable', `Write to us at ${SUPPORT_EMAIL}`)
    );
  };

  const screenBg = isDark ? colors.background : '#F6F7FB';
  const cardBg = isDark ? colors.card : '#FFFFFF';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: screenBg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroHeader}>
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: `${colors.primary}18` },
            ]}
          >
            <Ionicons
              name="chatbubbles-outline"
              size={ms(24)}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Contact Us</Text>
          <Text style={[styles.subtitle, { color: colors.text }]}>
            Have a news tip, correction, or feedback? Reach out to the TaazaKhabar desk anytime.
          </Text>
        </View>

        <View style={[styles.infoBox, { backgroundColor: cardBg }]}>
          <View style={styles.infoRow}>
            <View
              style={[
                styles.rowIcon,
                { backgroundColor: `${colors.primary}15` },
              ]}
            >
              <Ionicons name="mail" size={ms(17)} color={colors.primary} />
            </View>
            <View style={styles.rowText}>
              <Text style={[styles.label, { color: colors.text }]}>
                EDITORIAL & SUPPORT
              </Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {SUPPORT_EMAIL}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View
              style={[
                styles.rowIcon,
                { backgroundColor: 'rgba(14, 165, 233, 0.15)' },
              ]}
            >
              <Ionicons name="time" size={ms(17)} color="#0EA5E9" />
            </View>
            <View style={styles.rowText}>
              <Text style={[styles.label, { color: colors.text }]}>
                RESPONSE TIME
              </Text>
              <Text style={[styles.value, { color: colors.text }]}>
                Mon – Sat, 9:00 AM – 7:00 PM IST
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View
              style={[
                styles.rowIcon,
                { backgroundColor: 'rgba(20, 184, 166, 0.15)' },
              ]}
            >
              <Ionicons name="location" size={ms(17)} color="#14B8A6" />
            </View>
            <View style={styles.rowText}>
              <Text style={[styles.label, { color: colors.text }]}>
                NEWSROOM DESK
              </Text>
              <Text style={[styles.value, { color: colors.text }]}>
                Mumbai Metropolitan Region, Maharashtra, India
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={handleSendEmail}
          activeOpacity={0.85}
        >
          <Ionicons
            name="mail-open-outline"
            size={ms(18)}
            color="#FFFFFF"
            style={{ marginRight: wp(8) }}
          />
          <Text style={styles.buttonText}>Email Editorial Desk</Text>
        </TouchableOpacity>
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
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '800',
    marginBottom: hp(4),
  },
  subtitle: {
    fontSize: FONT_SIZE.xs,
    lineHeight: ms(18),
    opacity: 0.65,
  },
  infoBox: {
    borderRadius: RADIUS.md,
    padding: wp(16),
    marginBottom: hp(20),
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
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    width: wp(36),
    height: wp(36),
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(12),
  },
  rowText: {
    flex: 1,
  },
  label: {
    fontSize: ms(10),
    fontWeight: '800',
    letterSpacing: 0.6,
    opacity: 0.55,
    marginBottom: hp(2),
  },
  value: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(148,163,184,0.22)',
    marginVertical: hp(12),
  },
  button: {
    paddingVertical: hp(14),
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

export default ContactUsScreen;