import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { SignupSchema } from '../../utils/validation';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../utils/layout';
import { hp, wp, ms } from '../../utils/responsive';

type SignupFormData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const SignUpScreen = () => {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { signUpWithEmail } = useAuth();
  const { colors, dark: isDark } = useTheme();

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: yupResolver(SignupSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: SignupFormData) => {
    try {
      setIsLoading(true);
      await signUpWithEmail(
        data.email.trim(),
        data.password,
        data.username.trim()
      );
      navigation.navigate('Profile');
    } catch (error: any) {
      Alert.alert(
        'Signup Failed',
        error?.message ||
          'Could not create account. Password must be at least 8 characters.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const sheetBg = isDark ? colors.background : '#FFFFFF';
  const inputBg = isDark ? colors.card : '#F8FAFC';
  const defaultBorder = isDark ? 'rgba(255,255,255,0.12)' : '#E2E8F0';
  const placeholderTint = isDark ? 'rgba(255,255,255,0.4)' : '#94A3B8';

  const getFieldContainerStyle = (fieldName: string, hasError: boolean) => ({
    backgroundColor:
      focusedField === fieldName ? (isDark ? colors.card : '#FFFFFF') : inputBg,
    borderColor: hasError
      ? '#EF4444'
      : focusedField === fieldName
      ? colors.primary
      : defaultBorder,
    borderWidth: focusedField === fieldName || hasError ? 1.5 : 1,
  });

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
                  onPress={() => navigation.goBack()}
                  style={styles.backBtn}
                  activeOpacity={0.75}
                >
                  <Ionicons name="arrow-back" size={ms(19)} color="#FFFFFF" />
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
              </View>
            </SafeAreaView>
          </LinearGradient>

          {/* Overlapping Curved Form Sheet */}
          <View style={[styles.formSheet, { backgroundColor: sheetBg }]}>
            <View style={styles.sheetHandle} />

            <View style={styles.headerTextGroup}>
              <Text style={[styles.title, { color: colors.text }]}>
                Create account
              </Text>
              <Text style={[styles.subtitle, { color: colors.text }]}>
                Join TaazaKhabar to sync bookmarks and customize your feed
              </Text>
            </View>

            {/* Full Name */}
            <View style={styles.fieldBlock}>
              <Text style={[styles.label, { color: colors.text }]}>
                FULL NAME
              </Text>
              <View
                style={[
                  styles.inputView,
                  getFieldContainerStyle('username', !!errors.username),
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    {
                      backgroundColor:
                        focusedField === 'username'
                          ? `${colors.primary}15`
                          : 'transparent',
                    },
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={ms(17)}
                    color={
                      focusedField === 'username'
                        ? colors.primary
                        : placeholderTint
                    }
                  />
                </View>
                <Controller
                  control={control}
                  name="username"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.inputText, { color: colors.text }]}
                      placeholder="Enter your full name"
                      placeholderTextColor={placeholderTint}
                      onFocus={() => setFocusedField('username')}
                      onBlur={() => {
                        setFocusedField(null);
                        onBlur();
                      }}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="words"
                      testID="username-input"
                    />
                  )}
                />
              </View>
              {errors.username && (
                <Text style={styles.error}>{errors.username.message}</Text>
              )}
            </View>

            {/* Email */}
            <View style={styles.fieldBlock}>
              <Text style={[styles.label, { color: colors.text }]}>
                EMAIL ADDRESS
              </Text>
              <View
                style={[
                  styles.inputView,
                  getFieldContainerStyle('email', !!errors.email),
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
                  <Ionicons
                    name="mail-outline"
                    size={ms(17)}
                    color={
                      focusedField === 'email'
                        ? colors.primary
                        : placeholderTint
                    }
                  />
                </View>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.inputText, { color: colors.text }]}
                      placeholder="name@example.com"
                      placeholderTextColor={placeholderTint}
                      keyboardType="email-address"
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => {
                        setFocusedField(null);
                        onBlur();
                      }}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="none"
                      autoCorrect={false}
                      testID="email-input"
                    />
                  )}
                />
              </View>
              {errors.email && (
                <Text style={styles.error}>{errors.email.message}</Text>
              )}
            </View>

            {/* Password */}
            <View style={styles.fieldBlock}>
              <Text style={[styles.label, { color: colors.text }]}>
                PASSWORD (MIN 8 CHARS)
              </Text>
              <View
                style={[
                  styles.inputView,
                  getFieldContainerStyle('password', !!errors.password),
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
                  <Ionicons
                    name="lock-closed-outline"
                    size={ms(17)}
                    color={
                      focusedField === 'password'
                        ? colors.primary
                        : placeholderTint
                    }
                  />
                </View>
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.inputText, { color: colors.text }]}
                      placeholder="Create a strong password"
                      placeholderTextColor={placeholderTint}
                      secureTextEntry={!showPassword}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => {
                        setFocusedField(null);
                        onBlur();
                      }}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="none"
                      testID="password-input"
                    />
                  )}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(prev => !prev)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={ms(19)}
                    color={placeholderTint}
                  />
                </TouchableOpacity>
              </View>
              {errors.password && (
                <Text style={styles.error}>{errors.password.message}</Text>
              )}
            </View>

            {/* Confirm Password */}
            <View style={styles.fieldBlock}>
              <Text style={[styles.label, { color: colors.text }]}>
                CONFIRM PASSWORD
              </Text>
              <View
                style={[
                  styles.inputView,
                  getFieldContainerStyle(
                    'confirmPassword',
                    !!errors.confirmPassword
                  ),
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    {
                      backgroundColor:
                        focusedField === 'confirmPassword'
                          ? `${colors.primary}15`
                          : 'transparent',
                    },
                  ]}
                >
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={ms(17)}
                    color={
                      focusedField === 'confirmPassword'
                        ? colors.primary
                        : placeholderTint
                    }
                  />
                </View>
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.inputText, { color: colors.text }]}
                      placeholder="Re-enter your password"
                      placeholderTextColor={placeholderTint}
                      secureTextEntry={!showConfirmPassword}
                      onFocus={() => setFocusedField('confirmPassword')}
                      onBlur={() => {
                        setFocusedField(null);
                        onBlur();
                      }}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="none"
                      testID="confirm-password-input"
                    />
                  )}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(prev => !prev)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={
                      showConfirmPassword ? 'eye-off-outline' : 'eye-outline'
                    }
                    size={ms(19)}
                    color={placeholderTint}
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text style={styles.error}>
                  {errors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Gradient Submit CTA */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
              activeOpacity={0.88}
              testID="signup-button"
              style={styles.ctaWrapper}
            >
              <LinearGradient
                colors={[colors.primary, '#991B1B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signupBtn}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <View style={styles.btnRow}>
                    <Text style={styles.signupText}>
                      {t('Create Account') || 'Create Account'}
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={ms(18)}
                      color="#FFFFFF"
                      style={{ marginLeft: wp(8) }}
                    />
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Bottom Sign In Link */}
            <View style={styles.loginContainer}>
              <Text style={[styles.alreadyAccount, { color: colors.text }]}>
                {t('Already have an account?') || 'Already have an account?'}{' '}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                testID="login-link"
              >
                <Text style={[styles.loginText, { color: colors.primary }]}>
                  {t('Sign In') || 'Sign In'}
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
    paddingBottom: hp(34),
  },
  topActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingTop: hp(8),
  },
  backBtn: {
    width: wp(36),
    height: wp(36),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandStage: {
    alignItems: 'center',
    marginTop: -hp(6),
  },
  iconLogo: {
    width: wp(66),
    height: wp(66),
    marginBottom: hp(8),
  },
  textLogoPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp(18),
    paddingVertical: hp(6),
    borderRadius: RADIUS.pill,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  textLogo: {
    width: wp(210),
    height: hp(36),
  },
  formSheet: {
    flex: 1,
    marginTop: -hp(20),
    borderTopLeftRadius: ms(30),
    borderTopRightRadius: ms(30),
    paddingHorizontal: SPACING.screenPadding * 1.3,
    paddingTop: hp(12),
    paddingBottom: hp(95),
  },
  sheetHandle: {
    alignSelf: 'center',
    width: wp(42),
    height: hp(4),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(148,163,184,0.35)',
    marginBottom: hp(14),
  },
  headerTextGroup: {
    marginBottom: hp(14),
  },
  title: {
    fontWeight: '800',
    fontSize: ms(22),
    letterSpacing: -0.3,
    marginBottom: hp(3),
  },
  subtitle: {
    fontSize: FONT_SIZE.xs,
    opacity: 0.6,
  },
  fieldBlock: {
    marginBottom: hp(11),
  },
  label: {
    fontSize: ms(10.5),
    fontWeight: '800',
    letterSpacing: 0.7,
    opacity: 0.65,
    marginBottom: hp(5),
    marginLeft: wp(2),
  },
  inputView: {
    width: '100%',
    borderRadius: ms(14),
    height: hp(47),
    paddingHorizontal: wp(10),
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: wp(30),
    height: wp(30),
    borderRadius: ms(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(8),
  },
  inputText: {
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
  signupBtn: {
    width: '100%',
    height: hp(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signupText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.md,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(16),
  },
  alreadyAccount: {
    opacity: 0.65,
    fontSize: FONT_SIZE.sm,
  },
  loginText: {
    fontWeight: '800',
    fontSize: FONT_SIZE.sm,
  },
  error: {
    color: '#EF4444',
    fontSize: FONT_SIZE.xs,
    marginTop: hp(4),
    marginLeft: wp(4),
  },
});

export default SignUpScreen;