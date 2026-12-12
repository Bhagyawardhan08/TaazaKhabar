import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { AuthFormField } from './components/AuthFormFields';
import { validationRules } from '../../utils/validation';
import { SPACING, FONT_SIZE, RADIUS } from '../../utils/layout';
import { hp, wp, ms } from '../../utils/responsive';

type LoginFormData = {
  email: string;
  password: string;
};

const MASTHEAD_FONT = Platform.OS === 'ios' ? 'Georgia' : 'serif';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { signInWithEmail, loginUser } = useAuth();
  const { colors, dark: isDark } = useTheme();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const navigateAfterAuth = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Profile');
    }
  };

  const handleEmailLogin = async (data: LoginFormData) => {
    try {
      setSubmitting(true);
      await signInWithEmail(data.email.trim(), data.password);
      navigateAfterAuth();
    } catch (error: any) {
      Alert.alert(
        'Login Failed',
        error?.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    await loginUser({
      email: 'reader@taazakhabar.app',
      name: 'TaazaKhabar Reader',
      uid: `demo-${Date.now()}`,
    });
    navigateAfterAuth();
  };

  const sheetBg = isDark ? colors.background : '#FFFFFF';
  const defaultBorder = isDark ? 'rgba(255,255,255,0.12)' : '#E2E8F0';

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#070709"
        translucent={false}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <LinearGradient
            colors={['#070709', '#14080C', '#2B0B12']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.heroHeader}
          >
            <SafeAreaView edges={['top']}>
              <View style={styles.topActionRow}>
                <TouchableOpacity
                  onPress={navigateAfterAuth}
                  style={styles.closeBtn}
                  activeOpacity={0.75}
                >
                  <Icon name="close" size={ms(20)} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.brandStage}>
                <View style={styles.iconWrapper}>
                  <Image
                    source={require('../../assets/images/Taaza_khabar.png')}
                    style={styles.iconLogo}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.brandTextRow}>
                  <Text style={styles.brandMainText}>Taaza</Text>
                  <Text style={styles.brandAccentText}>Khabar</Text>
                </View>

                <Text style={styles.heroTagline}>
                  Real-time headlines &amp; breaking stories
                </Text>
              </View>
            </SafeAreaView>
          </LinearGradient>

          <View style={[styles.formSheet, { backgroundColor: sheetBg }]}>
            <View style={styles.sheetHandle} />

            <View style={styles.headerTextGroup}>
              <Text style={[styles.heading, { color: colors.text }]}>
                Welcome back
              </Text>
              <Text style={[styles.subtitle, { color: colors.text }]}>
                Sign in to sync saved stories and your custom feed
              </Text>
            </View>

            <AuthFormField
              control={control}
              name="email"
              label="EMAIL ADDRESS"
              icon="mail-outline"
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              rules={validationRules.email}
              error={errors.email}
            />

            <AuthFormField
              control={control}
              name="password"
              label="PASSWORD"
              icon="lock-closed-outline"
              placeholder="Enter your password"
              isPassword
              autoCapitalize="none"
              rules={validationRules.loginPassword}
              error={errors.password}
            />

            <TouchableOpacity
              onPress={handleSubmit(handleEmailLogin)}
              disabled={submitting}
              activeOpacity={0.88}
              style={styles.ctaWrapper}
            >
              <LinearGradient
                colors={[colors.primary, '#991B1B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <View style={styles.btnRow}>
                    <Text style={styles.primaryBtnText}>Sign In</Text>
                    <Icon
                      name="arrow-forward"
                      size={ms(18)}
                      color="#FFFFFF"
                      style={{ marginLeft: wp(8) }}
                    />
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View
                style={[styles.dividerLine, { backgroundColor: defaultBorder }]}
              />
              <Text style={[styles.dividerText, { color: colors.text }]}>
                OR QUICK ACCESS
              </Text>
              <View
                style={[styles.dividerLine, { backgroundColor: defaultBorder }]}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.demoBtn,
                {
                  backgroundColor: isDark ? colors.card : '#FFF5F5',
                  borderColor: `${colors.primary}35`,
                },
              ]}
              onPress={handleDemoLogin}
              disabled={submitting}
              activeOpacity={0.8}
            >
              <Icon
                name="flash"
                size={ms(16)}
                color={colors.primary}
                style={{ marginRight: wp(8) }}
              />
              <Text style={[styles.demoBtnText, { color: colors.primary }]}>
                Continue as Demo Reader
              </Text>
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: colors.text }]}>
                Don&apos;t have an account?{' '}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Auth')}
                activeOpacity={0.75}
              >
                <Text style={[styles.footerLink, { color: colors.primary }]}>
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#070709',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroHeader: {
    paddingHorizontal: SPACING.screenPadding * 1.2,
    paddingBottom: hp(38),
  },
  topActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: hp(8),
  },
  closeBtn: {
    width: wp(36),
    height: wp(36),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandStage: {
    alignItems: 'center',
    marginTop: hp(2),
  },
  iconWrapper: {
    width: wp(72),
    height: wp(72),
    borderRadius: ms(20),
    overflow: 'hidden',
    marginBottom: hp(10),
  },
  iconLogo: {
    width: '100%',
    height: '100%',
  },
  brandTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMainText: {
    fontFamily: MASTHEAD_FONT,
    color: '#FFFFFF',
    fontSize: ms(28),
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandAccentText: {
    fontFamily: MASTHEAD_FONT,
    color: '#EF4444',
    fontSize: ms(28),
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  heroTagline: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: FONT_SIZE.xs,
    marginTop: hp(8),
    letterSpacing: 0.3,
  },
  formSheet: {
    flex: 1,
    marginTop: -hp(22),
    borderTopLeftRadius: ms(30),
    borderTopRightRadius: ms(30),
    paddingHorizontal: SPACING.screenPadding * 1.3,
    paddingTop: hp(12),
    paddingBottom: hp(90),
  },
  sheetHandle: {
    alignSelf: 'center',
    width: wp(42),
    height: hp(4),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(148,163,184,0.35)',
    marginBottom: hp(16),
  },
  headerTextGroup: {
    marginBottom: hp(18),
  },
  heading: {
    fontSize: ms(24),
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: hp(4),
  },
  subtitle: {
    fontSize: FONT_SIZE.xs,
    opacity: 0.6,
  },
  ctaWrapper: {
    marginTop: hp(6),
    borderRadius: ms(14),
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#B91C1B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  primaryBtn: {
    height: hp(52),
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.md,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: hp(18),
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: wp(12),
    fontSize: ms(10),
    fontWeight: '800',
    letterSpacing: 0.8,
    opacity: 0.45,
  },
  demoBtn: {
    flexDirection: 'row',
    height: hp(48),
    borderRadius: ms(14),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoBtnText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(20),
  },
  footerText: {
    fontSize: FONT_SIZE.sm,
    opacity: 0.65,
  },
  footerLink: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '800',
  },
});

export default LoginScreen;