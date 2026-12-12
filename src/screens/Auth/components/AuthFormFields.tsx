import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import {
  Control,
  Controller,
  FieldError,
  FieldValues,
  Path,
  RegisterOptions,
} from 'react-hook-form';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../../context/ThemeContext';
import { FONT_SIZE } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface AuthFormFieldProps<T extends FieldValues>
  extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  icon: string;
  rules?: RegisterOptions<T, Path<T>>;
  error?: FieldError;
  isPassword?: boolean;
}

export function AuthFormField<T extends FieldValues>({
  control,
  name,
  label,
  icon,
  rules,
  error,
  isPassword = false,
  ...inputProps
}: AuthFormFieldProps<T>) {
  const { colors, dark: isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [hideText, setHideText] = useState(isPassword);

  const inputBg = isDark ? colors.card : '#F8FAFC';
  const defaultBorder = isDark ? 'rgba(255,255,255,0.12)' : '#E2E8F0';
  const placeholderTint = isDark ? 'rgba(255,255,255,0.4)' : '#94A3B8';

  const containerStyle = {
    backgroundColor: isFocused ? (isDark ? colors.card : '#FFFFFF') : inputBg,
    borderColor: error
      ? '#EF4444'
      : isFocused
      ? colors.primary
      : defaultBorder,
    borderWidth: isFocused || error ? 1.5 : 1,
  };

  return (
    <View style={styles.fieldBlock}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>

      <View style={[styles.inputView, containerStyle]}>
        <View
          style={[
            styles.iconBadge,
            {
              backgroundColor: isFocused
                ? `${colors.primary}15`
                : 'transparent',
            },
          ]}
        >
          <Ionicons
            name={icon}
            size={ms(17)}
            color={isFocused ? colors.primary : placeholderTint}
          />
        </View>

        <Controller
          control={control}
          name={name}
          rules={rules}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              placeholderTextColor={placeholderTint}
              secureTextEntry={hideText}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                setIsFocused(false);
                onBlur();
              }}
              onChangeText={onChange}
              value={value}
              {...inputProps}
            />
          )}
        />

        {isPassword && (
          <TouchableOpacity
            onPress={() => setHideText(prev => !prev)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={hideText ? 'eye-off-outline' : 'eye-outline'}
              size={ms(19)}
              color={placeholderTint}
            />
          </TouchableOpacity>
        )}
      </View>

      {error?.message && <Text style={styles.error}>{error.message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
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
  error: {
    color: '#EF4444',
    fontSize: FONT_SIZE.xs,
    marginTop: hp(4),
    marginLeft: wp(4),
  },
});