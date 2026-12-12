import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';

interface ProfileOptionProps {
  label: string;
  onPress: () => void;
  rightElement?: React.ReactNode;
  style?: object;
  showArrow?: boolean;
  arrowColor?: string;
}

const ProfileOption: React.FC<ProfileOptionProps> = ({
  label,
  onPress,
  rightElement,
  style,
  showArrow = false,
  arrowColor = '#D3D3D3'
}) => {
  const theme = useTheme();

  return (
    <TouchableOpacity 
      style={[
        styles.optionContainer, 
        style,
        { borderBottomWidth: 1 }
      ]} 
      onPress={onPress}
    >
      <Text style={[styles.optionLabel, { color: theme.colors.text }]}>
        {label}
      </Text>
      <View style={styles.rightContent}>
        {rightElement}
        {showArrow && (
          <Text style={[styles.arrowIcon, { color: arrowColor }]}>›</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  optionLabel: {
    flex: 1,
    fontSize: 14,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrowIcon: {
    fontSize: 24,
    marginLeft: 8,
  }
});

export default ProfileOption;