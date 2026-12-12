import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../context/ThemeContext';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { setTheme } from '../../store/ThemeSlice';
import { useTranslation } from 'react-i18next';
import i18n from '../../utils/i18n';
import LanguageModal from './components/LanguageModal';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { setNewsLanguage, apiService } from '../../services/apiService';
import {
  getBookmarkCount,
  getReadNotificationIds,
  getUnreadNotificationCount,
  setUnreadNotificationCount,
} from '../../utils/storage';
import { SPACING, FONT_SIZE, RADIUS } from '../../utils/layout';
import { hp, wp, ms } from '../../utils/responsive';

type NavigationProp = StackNavigationProp<RootStackParamList>;

interface FloatingRowProps {
  icon: string;
  accentColor: string;
  label: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  showArrow?: boolean;
  isDark: boolean;
  cardBg: string;
  textColor: string;
}

const FloatingRow: React.FC<FloatingRowProps> = ({
  icon,
  accentColor,
  label,
  subtitle,
  rightElement,
  onPress,
  showArrow = true,
  isDark,
  cardBg,
  textColor,
}) => (
  <TouchableOpacity
    style={[
      styles.floatingRow,
      {
        backgroundColor: cardBg,
        shadowOpacity: isDark ? 0.25 : 0.06,
      },
    ]}
    onPress={onPress}
    activeOpacity={onPress ? 0.72 : 1}
    disabled={!onPress}
  >
    <View
      style={[
        styles.translucentIconBox,
        { backgroundColor: `${accentColor}1C` },
      ]}
    >
      <Ionicons name={icon} size={ms(19)} color={accentColor} />
    </View>

    <View style={styles.rowTextWrap}>
      <Text style={[styles.rowTitle, { color: textColor }]} numberOfLines={1}>
        {label}
      </Text>
      {subtitle ? (
        <Text
          style={[styles.rowSub, { color: textColor }]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>

    {rightElement}

    {showArrow && (
      <View
        style={[
          styles.arrowPill,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(0,0,0,0.04)',
          },
        ]}
      >
        <Ionicons
          name="chevron-forward"
          size={ms(14)}
          color={textColor}
          style={{ opacity: 0.6 }}
        />
      </View>
    )}
  </TouchableOpacity>
);

const ProfileScreen: React.FC = () => {
  const theme = useTheme();
  const { colors, dark: isDark } = theme;
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const isDarkMode = useSelector((state: RootState) => state.theme.isDarkMode);

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [unreadAlerts, setUnreadAlerts] = useState(0);

  const { isLoggedIn, user, logout } = useAuth() as any;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const syncStats = async () => {
        const count = await getBookmarkCount();
        if (active) setSavedCount(count);

        try {
          const [response, readIds] = await Promise.all([
            apiService.getNewsHeadlines('trending'),
            getReadNotificationIds(),
          ]);
          const readSet = new Set(readIds);
          const rawList = response?.headlines || response?.articles || [];
          const liveUnread = rawList.filter(
            (item: any, idx: number) => !readSet.has(String(item.id || idx + 1))
          ).length;
          await setUnreadNotificationCount(liveUnread);
          if (active) setUnreadAlerts(liveUnread);
        } catch {
          const storedUnread = await getUnreadNotificationCount();
          if (active) setUnreadAlerts(storedUnread);
        }
      };

      syncStats();
      return () => {
        active = false;
      };
    }, [])
  );

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const toggleTheme = () => {
    dispatch(setTheme(!isDarkMode));
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी (Hindi)' },
  ];

  const getCurrentLanguageName = () => {
    const currentLang = languages.find(lang => lang.code === i18n.language);
    return currentLang ? currentLang.name : 'English';
  };

  const changeLanguage = async (code: string) => {
    const selectedLang = code === 'hi' ? 'hi' : 'en';
    await setNewsLanguage(selectedLang);
    i18n.changeLanguage(selectedLang);
    setShowLanguageModal(false);
  };

  const displayName =
    isLoggedIn && user?.name ? user.name : 'TaazaKhabar Reader';
  const displaySub =
    isLoggedIn && user?.email
      ? user.email
      : 'Personalize feed & sync saved stories';

  const screenBg = isDark ? colors.background : '#F6F7FB';
  const surfaceBg = isDark ? colors.card : '#FFFFFF';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: screenBg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Elevated Tinted Hero Profile Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: isDark ? '#1E1B24' : '#18181B',
              shadowOpacity: isDark ? 0.35 : 0.16,
            },
          ]}
        >
          <View
            style={[
              styles.glowOrbTop,
              { backgroundColor: `${colors.primary}40` },
            ]}
          />
          <View
            style={[
              styles.glowOrbBottom,
              { backgroundColor: 'rgba(255,255,255,0.06)' },
            ]}
          />

          <View style={styles.heroRow}>
            <View
              style={[
                styles.heroAvatar,
                { backgroundColor: colors.primary },
              ]}
            >
              <Ionicons name="person" size={ms(24)} color="#FFFFFF" />
            </View>

            <View style={styles.heroTextBox}>
              <View style={styles.badgePill}>
                <Text style={styles.badgePillText}>
                  {isLoggedIn ? 'VERIFIED READER' : 'GUEST EDITION'}
                </Text>
              </View>
              <Text style={styles.heroName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.heroSub} numberOfLines={1}>
                {displaySub}
              </Text>
            </View>
          </View>

          {!isLoggedIn ? (
            <View style={styles.heroActions}>
              <TouchableOpacity
                style={[
                  styles.heroPrimaryBtn,
                  { backgroundColor: colors.primary },
                ]}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.heroPrimaryBtnText}>
                  {t('login') || 'Sign In'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.heroGhostBtn}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Auth')}
              >
                <Text style={styles.heroGhostBtnText}>
                  {t('createAccount') || 'Create Account'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* Bento Quick Cards */}
        <View style={styles.bentoRow}>
          <TouchableOpacity
            style={[
              styles.bentoCard,
              {
                backgroundColor: surfaceBg,
                shadowOpacity: isDark ? 0.25 : 0.06,
              },
            ]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Bookmark')}
          >
            <View
              style={[
                styles.bentoIconWrap,
                { backgroundColor: `${colors.primary}1C` },
              ]}
            >
              <Ionicons name="bookmarks" size={ms(19)} color={colors.primary} />
            </View>
            <Text style={[styles.bentoNumber, { color: colors.text }]}>
              {savedCount}
            </Text>
            <Text style={[styles.bentoLabel, { color: colors.text }]}>
              Saved Stories
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.bentoCard,
              {
                backgroundColor: surfaceBg,
                shadowOpacity: isDark ? 0.25 : 0.06,
              },
            ]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Notification')}
          >
            <View
              style={[
                styles.bentoIconWrap,
                { backgroundColor: 'rgba(245, 158, 11, 0.18)' },
              ]}
            >
              <Ionicons name="notifications" size={ms(19)} color="#F59E0B" />
            </View>
            <Text style={[styles.bentoNumber, { color: colors.text }]}>
              {unreadAlerts > 9 ? '9+' : unreadAlerts}
            </Text>
            <Text style={[styles.bentoLabel, { color: colors.text }]}>
              Unread Alerts
            </Text>
          </TouchableOpacity>
        </View>

        {/* Section 1: Feed & Experience */}
        <Text style={[styles.sectionTag, { color: colors.text }]}>
          Feed & Experience
        </Text>

        <FloatingRow
          icon="contrast"
          accentColor="#6366F1"
          label="Dark Appearance"
          subtitle={isDarkMode ? 'Easy on eyes at night' : 'Crisp daylight mode'}
          showArrow={false}
          onPress={toggleTheme}
          isDark={isDark}
          cardBg={surfaceBg}
          textColor={colors.text}
          rightElement={
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#CBD5E1', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          }
        />

        <FloatingRow
          icon="language"
          accentColor="#0EA5E9"
          label={t('language') || 'News Language'}
          subtitle={getCurrentLanguageName()}
          onPress={() => setShowLanguageModal(true)}
          isDark={isDark}
          cardBg={surfaceBg}
          textColor={colors.text}
        />

        <FloatingRow
          icon="notifications-circle"
          accentColor="#F59E0B"
          label={t('notificationSettings') || 'Alert Preferences'}
          subtitle="Manage breaking news alerts"
          onPress={() => navigation.navigate('NotificationSettings')}
          isDark={isDark}
          cardBg={surfaceBg}
          textColor={colors.text}
        />

        {/* Section 2: Support & Legal */}
        <Text
          style={[
            styles.sectionTag,
            { color: colors.text, marginTop: hp(16) },
          ]}
        >
          Support & Legal
        </Text>

        <FloatingRow
          icon="help-buoy"
          accentColor="#8B5CF6"
          label={t('faqs') || 'FAQs'}
          subtitle="Common questions & answers"
          onPress={() => navigation.navigate('FAQs')}
          isDark={isDark}
          cardBg={surfaceBg}
          textColor={colors.text}
        />

        <FloatingRow
          icon="chatbubbles"
          accentColor="#14B8A6"
          label={t('contactUs') || 'Contact Us'}
          subtitle="Reach out to our editorial desk"
          onPress={() => navigation.navigate('Contact')}
          isDark={isDark}
          cardBg={surfaceBg}
          textColor={colors.text}
        />

        <FloatingRow
          icon="warning"
          accentColor="#F97316"
          label="Report a Problem"
          subtitle="Help us improve TaazaKhabar"
          onPress={() => navigation.navigate('ReportAProblem')}
          isDark={isDark}
          cardBg={surfaceBg}
          textColor={colors.text}
        />

        <FloatingRow
          icon="shield-checkmark"
          accentColor="#64748B"
          label={t('privacyPolicy') || 'Privacy Policy'}
          subtitle="How your data is protected"
          onPress={() =>
            Alert.alert(
              'Privacy Policy',
              'Your preferences and bookmarks are securely stored on your device.'
            )
          }
          isDark={isDark}
          cardBg={surfaceBg}
          textColor={colors.text}
        />

        {isLoggedIn && (
          <FloatingRow
            icon="log-out"
            accentColor="#EF4444"
            label={t('logout') || 'Sign Out'}
            subtitle="Log out from this device"
            onPress={handleLogout}
            isDark={isDark}
            cardBg={surfaceBg}
            textColor="#EF4444"
          />
        )}

        {/* Clean Version Note */}
        <Text style={[styles.versionFooter, { color: colors.text }]}>
          TaazaKhabar • Fast & Reliable News • v1.0.0
        </Text>
      </ScrollView>

      <LanguageModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        languages={languages}
        onSelectLanguage={changeLanguage}
        currentLanguage={i18n.language}
      />
    </SafeAreaView>
  );
};

const cardShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
  },
  android: {
    elevation: 2,
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: hp(14),
    paddingBottom: hp(32),
  },
  heroCard: {
    borderRadius: RADIUS.lg,
    padding: wp(18),
    marginBottom: hp(14),
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowRadius: 16,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  glowOrbTop: {
    position: 'absolute',
    top: -hp(30),
    right: -wp(25),
    width: wp(130),
    height: wp(130),
    borderRadius: 999,
  },
  glowOrbBottom: {
    position: 'absolute',
    bottom: -hp(40),
    left: -wp(20),
    width: wp(110),
    height: wp(110),
    borderRadius: 999,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroAvatar: {
    width: wp(54),
    height: wp(54),
    borderRadius: RADIUS.pill,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(14),
  },
  heroTextBox: {
    flex: 1,
  },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: wp(8),
    paddingVertical: hp(2),
    borderRadius: RADIUS.pill,
    marginBottom: hp(5),
  },
  badgePillText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: ms(9.5),
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.lg,
    fontWeight: '800',
    marginBottom: hp(2),
  },
  heroSub: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: FONT_SIZE.xs,
  },
  heroActions: {
    flexDirection: 'row',
    gap: wp(10),
    marginTop: hp(16),
  },
  heroPrimaryBtn: {
    flex: 1,
    paddingVertical: hp(10),
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  heroPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  heroGhostBtn: {
    flex: 1,
    paddingVertical: hp(10),
    borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
  },
  heroGhostBtnText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  bentoRow: {
    flexDirection: 'row',
    gap: wp(12),
    marginBottom: hp(20),
  },
  bentoCard: {
    flex: 1,
    borderRadius: RADIUS.md,
    padding: wp(14),
    ...cardShadow,
  },
  bentoIconWrap: {
    width: wp(36),
    height: wp(36),
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(10),
  },
  bentoNumber: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '800',
    marginBottom: hp(2),
  },
  bentoLabel: {
    fontSize: FONT_SIZE.xs,
    opacity: 0.6,
    fontWeight: '600',
  },
  sectionTag: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '800',
    letterSpacing: 0.3,
    opacity: 0.85,
    marginBottom: hp(10),
    marginLeft: wp(2),
  },
  floatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    paddingVertical: hp(12),
    paddingHorizontal: wp(14),
    marginBottom: hp(9),
    ...cardShadow,
  },
  translucentIconBox: {
    width: wp(38),
    height: wp(38),
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(12),
  },
  rowTextWrap: {
    flex: 1,
    paddingRight: wp(8),
  },
  rowTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: FONT_SIZE.xs,
    opacity: 0.55,
    marginTop: hp(2),
  },
  arrowPill: {
    width: wp(26),
    height: wp(26),
    borderRadius: RADIUS.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  versionFooter: {
    textAlign: 'center',
    fontSize: FONT_SIZE.xs,
    opacity: 0.42,
    fontWeight: '600',
    marginTop: hp(14),
  },
});

export default ProfileScreen;