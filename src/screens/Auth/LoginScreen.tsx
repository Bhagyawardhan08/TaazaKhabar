import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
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
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../utils/layout';
import { hp, wp, ms } from '../../utils/responsive';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { signInWithEmail, loginUser } = useAuth();
  const { colors, dark: isDark } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const navigateAfterAuth = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Profile');
    }
  };

  const handleEmailLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        'Required',
        'Please enter your email and password, or continue as Demo Reader.'
      );
      return;
    }

    try {
      setSubmitting(true);
      await signInWithEmail(email.trim(), password);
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
  const inputBg = isDark ? colors.card : '#F8FAFC';
  const defaultBorder = isDark ? 'rgba(255,255,255,0.12)' : '#E2E8F0';
  const placeholderTint = isDark ? 'rgba(255,255,255,0.4)' : '#94A3B8';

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
          {/* Dark Obsidian-Crimson Hero Header */}
          <LinearGradient
            colors={['#070709', '#14080C', '#2B0B12']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.heroHeader}
          >
            <SafeAreaView edges={['top']}>
              <View style={styles.topActionRow}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.canGoBack()
                      ? navigation.goBack()
                      : navigation.navigate('Profile')
                  }
                  style={styles.closeBtn}
                  activeOpacity={0.75}
                >
                  <Icon name="close" size={ms(20)} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {/* Icon Logo + Larger Text Logo */}
              <View style={styles.brandStage}>
                <Image
                  source={require('../../assets/images/Taaza_khabar.png')}
                  style={styles.iconLogo}
                  resizeMode="contain"
                />
                <View style={styles.textLogoPill}>
                  <Image
                    source={require('../../assets/images/Taaza_khabar_text.png')}
                    style={styles.textLogo}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.heroTagline}>
                  Real-time headlines &amp; breaking stories
                </Text>
              </View>
            </SafeAreaView>
          </LinearGradient>

          {/* Overlapping Curved Form Sheet */}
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

            {/* Email Field */}
            <View style={styles.fieldBlock}>
              <Text style={[styles.label, { color: colors.text }]}>
                EMAIL ADDRESS
              </Text>
              <View
                style={[
                  styles.inputBox,
                  {
                    backgroundColor:
                      focusedField === 'email'
                        ? isDark
                          ? colors.card
                          : '#FFFFFF'
                        : inputBg,
                    borderColor:
                      focusedField === 'email' ? colors.primary : defaultBorder,
                    borderWidth: focusedField === 'email' ? 1.5 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    {
                      backgroundColor:
                        focusedField === 'email'
                          ? `${colors.primary}15`
                          : 'transparent',
                    },
                  ]}
                >
                  <Icon
                    name="mail-outline"
                    size={ms(17)}
                    color={
                      focusedField === 'email'
                        ? colors.primary
                        : placeholderTint
                    }
                  />
                </View>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="name@example.com"
                  placeholderTextColor={placeholderTint}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Password Field */}
            <View style={styles.fieldBlock}>
              <Text style={[styles.label, { color: colors.text }]}>
                PASSWORD
              </Text>
              <View
                style={[
                  styles.inputBox,
                  {
                    backgroundColor:
                      focusedField === 'password'
                        ? isDark
                          ? colors.card
                          : '#FFFFFF'
                        : inputBg,
                    borderColor:
                      focusedField === 'password'
                        ? colors.primary
                        : defaultBorder,
                    borderWidth: focusedField === 'password' ? 1.5 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    {
                      backgroundColor:
                        focusedField === 'password'
                          ? `${colors.primary}15`
                          : 'transparent',
                    },
                  ]}
                >
                  <Icon
                    name="lock-closed-outline"
                    size={ms(17)}
                    color={
                      focusedField === 'password'
                        ? colors.primary
                        : placeholderTint
                    }
                  />
                </View>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Enter your password"
                  placeholderTextColor={placeholderTint}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(prev => !prev)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.eyeBtn}
                >
                  <Icon
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={ms(19)}
                    color={placeholderTint}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Gradient Sign In Button */}
            <TouchableOpacity
              onPress={handleEmailLogin}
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

            {/* Divider */}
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

            {/* Demo Reader CTA */}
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

            {/* Footer Link */}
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
  iconLogo: {
    width: wp(76),
    height: wp(76),
    marginBottom: hp(10),
  },
  textLogoPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp(20),
    paddingVertical: hp(7),
    borderRadius: RADIUS.pill,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  textLogo: {
    width: wp(220),
    height: hp(38),
  },
  heroTagline: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: FONT_SIZE.xs,
    marginTop: hp(10),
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
  fieldBlock: {
    marginBottom: hp(14),
  },
  label: {
    fontSize: ms(10.5),
    fontWeight: '800',
    letterSpacing: 0.7,
    opacity: 0.65,
    marginBottom: hp(6),
    marginLeft: wp(2),
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ms(14),
    paddingHorizontal: wp(10),
    height: hp(50),
  },
  iconBadge: {
    width: wp(32),
    height: wp(32),
    borderRadius: ms(9),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(8),
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    paddingVertical: 0,
  },
  eyeBtn: {
    paddingHorizontal: wp(4),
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