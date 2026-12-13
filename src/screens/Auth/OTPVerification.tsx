import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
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
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast } from 'react-native-toast-notifications';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { AuthFormField } from './components/AuthFormFields';
import { validationRules } from '../../utils/validation';
import { SPACING, FONT_SIZE, RADIUS } from '../../utils/layout';
import { hp, wp, ms } from '../../utils/responsive';

type SignupFormData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const MASTHEAD_FONT = Platform.OS === 'ios' ? 'Georgia' : 'serif';

const SignUpScreen = () => {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const toast = useToast();
  const { signUpWithEmail, logout } = useAuth();
  const { colors, dark: isDark } = useTheme();
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormData>({
    mode: 'onTouched',
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Login');
    }
  };

  const onSubmit = async (data: SignupFormData) => {
    try {
      setIsLoading(true);
      await signUpWithEmail(
        data.email.trim(),
        data.password,
        data.username.trim()
      );
      await logout();
      toast.show('Account created successfully! Please sign in.', {
        type: 'success',
      });
      navigation.replace('Login');
    } catch (error: any) {
      const errMsg =
        error?.message ||
        'Could not create account. Password must be at least 8 characters.';
      toast.show(errMsg, { type: 'danger' });
      Alert.alert('Signup Failed', errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const sheetBg = isDark ? colors.background : '#FFFFFF';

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
                  onPress={handleBack}
                  style={styles.backBtn}
                  activeOpacity={0.75}
                >
                  <Ionicons name="arrow-back" size={ms(19)} color="#FFFFFF" />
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
              </View>
            </SafeAreaView>
          </LinearGradient>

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

            <AuthFormField
              control={control}
              name="username"
              label="FULL NAME"
              icon="person-outline"
              placeholder="Enter your full name"
              autoCapitalize="words"
              rules={validationRules.username}
              error={errors.username}
              testID="username-input"
            />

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
              testID="email-input"
            />

            <AuthFormField
              control={control}
              name="password"
              label="PASSWORD (MIN 8 CHARS)"
              icon="lock-closed-outline"
              placeholder="Create a strong password"
              isPassword
              autoCapitalize="none"
              rules={validationRules.password}
              error={errors.password}
              testID="password-input"
            />

            <AuthFormField
              control={control}
              name="confirmPassword"
              label="CONFIRM PASSWORD"
              icon="shield-checkmark-outline"
              placeholder="Re-enter your password"
              isPassword
              autoCapitalize="none"
              rules={validationRules.confirmPassword(() => watch('password'))}
              error={errors.confirmPassword}
              testID="confirm-password-input"
            />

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
    marginTop: -hp(4),
  },
  iconWrapper: {
    width: wp(64),
    height: wp(64),
    borderRadius: ms(18),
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
    fontSize: ms(26),
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandAccentText: {
    fontFamily: MASTHEAD_FONT,
    color: '#EF4444',
    fontSize: ms(26),
    fontWeight: '800',
    letterSpacing: -0.5,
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
});

export default SignUpScreen;