import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface ActionButtonsProps {
  onShare: () => void;
  onDownload: () => void;
  onShowMore: () => void;
  isDownloading: boolean;
  downloadProgress: number;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  onShare,
  onDownload,
  onShowMore,
  isDownloading,
  downloadProgress,
}) => {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, hp(12)) + hp(126);

  return (
    <View style={[styles.rightControls, { bottom: bottomOffset }]}>
      <TouchableOpacity
        style={styles.rightButton}
        onPress={onDownload}
        disabled={isDownloading}
        activeOpacity={0.75}
      >
        <View style={styles.iconCircle}>
          {isDownloading ? (
            <Text style={styles.progressBadge}>
              {Math.round(downloadProgress * 100)}%
            </Text>
          ) : (
            <Ionicons name="download-outline" size={ms(21)} color="#FFFFFF" />
          )}
        </View>
        <Text style={styles.buttonText}>
          {isDownloading ? 'Saving' : 'Save'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.rightButton}
        onPress={onShare}
        activeOpacity={0.75}
      >
        <View style={styles.iconCircle}>
          <FontAwesome name="whatsapp" size={ms(21)} color="#FFFFFF" />
        </View>
        <Text style={styles.buttonText}>Share</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.rightButton}
        onPress={onShowMore}
        activeOpacity={0.75}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="ellipsis-horizontal" size={ms(20)} color="#FFFFFF" />
        </View>
        <Text style={styles.buttonText}>More</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  rightControls: {
    position: 'absolute',
    right: SPACING.screenPadding,
    alignItems: 'center',
    zIndex: 10,
  },
  rightButton: {
    alignItems: 'center',
    marginTop: hp(14),
  },
  iconCircle: {
    width: wp(42),
    height: wp(42),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBadge: {
    color: '#FFFFFF',
    fontSize: ms(10),
    fontWeight: '800',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: ms(11),
    fontWeight: '600',
    marginTop: hp(4),
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

export default ActionButtons;