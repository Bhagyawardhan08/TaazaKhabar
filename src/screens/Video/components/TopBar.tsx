import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface TopBarProps {
  onBackPress: () => void;
  onReadPress: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onBackPress, onReadPress }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.topBar,
        {
          paddingTop: Math.max(insets.top, hp(10)) + hp(4),
        },
      ]}
    >
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBackPress}
        activeOpacity={0.75}
      >
        <Ionicons name="arrow-back" size={ms(20)} color="#FFFFFF" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.readButton}
        onPress={onReadPress}
        activeOpacity={0.8}
      >
        <Ionicons
          name="newspaper-outline"
          size={ms(15)}
          color="#FFFFFF"
          style={{ marginRight: wp(6) }}
        />
        <Text style={styles.readButtonText}>Read News</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingBottom: hp(10),
    zIndex: 10,
  },
  backButton: {
    width: wp(38),
    height: wp(38),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
    paddingVertical: hp(8),
    paddingHorizontal: wp(14),
    borderRadius: RADIUS.pill,
  },
  readButtonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
  },
});

export default TopBar;