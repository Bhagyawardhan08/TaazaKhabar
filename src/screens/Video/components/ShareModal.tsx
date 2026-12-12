import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Clipboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-simple-toast';
import { useTheme } from '../../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface ShareModalProps {
  visible: boolean;
  onClose: () => void;
  onShareGeneral: () => void;
  videoUrl: string;
  playbackRate: number;
  onSelectPlaybackRate: (rate: number) => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2];

const ShareModal: React.FC<ShareModalProps> = ({
  visible,
  onClose,
  onShareGeneral,
  videoUrl,
  playbackRate,
  onSelectPlaybackRate,
}) => {
  const { colors, dark: isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const handleCopyLink = () => {
    if (videoUrl) {
      Clipboard.setString(videoUrl);
      Toast.show('Video link copied!', Toast.SHORT);
    }
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        style={styles.modalOverlay}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={[
            styles.modalContent,
            {
              backgroundColor: isDark ? '#1E1D24' : '#FFFFFF',
              paddingBottom: Math.max(insets.bottom, hp(16)) + hp(8),
            },
          ]}
        >
          <View style={styles.dragHandle} />

          <Text style={[styles.sheetTitle, { color: colors.text }]}>
            Video Options
          </Text>

          {/* Playback Speed Control */}
          <View
            style={[
              styles.speedCard,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.06)'
                  : '#F6F7FB',
              },
            ]}
          >
            <View style={styles.speedHeader}>
              <Ionicons
                name="speedometer-outline"
                size={ms(18)}
                color={colors.primary}
              />
              <Text style={[styles.speedLabel, { color: colors.text }]}>
                Playback Speed
              </Text>
            </View>

            <View style={styles.speedPillsRow}>
              {SPEED_OPTIONS.map((rate) => {
                const isSelected = playbackRate === rate;
                return (
                  <TouchableOpacity
                    key={rate}
                    activeOpacity={0.75}
                    onPress={() => {
                      onSelectPlaybackRate(rate);
                      Toast.show(`Speed: ${rate}x`, Toast.SHORT);
                      onClose();
                    }}
                    style={[
                      styles.speedPill,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : isDark
                          ? 'rgba(255,255,255,0.08)'
                          : '#FFFFFF',
                        borderColor: isSelected
                          ? colors.primary
                          : isDark
                          ? 'rgba(255,255,255,0.12)'
                          : '#E2E8F0',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.speedPillText,
                        { color: isSelected ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {rate}x
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Copy Video Link */}
          <TouchableOpacity
            style={[
              styles.modalItem,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.06)'
                  : '#F6F7FB',
              },
            ]}
            activeOpacity={0.75}
            onPress={handleCopyLink}
          >
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: 'rgba(14, 165, 233, 0.16)' },
              ]}
            >
              <Ionicons name="link-outline" size={ms(20)} color="#0EA5E9" />
            </View>
            <Text style={[styles.modalItemText, { color: colors.text }]}>
              Copy Video Link
            </Text>
          </TouchableOpacity>

          {/* More Sharing Options */}
          <TouchableOpacity
            style={[
              styles.modalItem,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.06)'
                  : '#F6F7FB',
              },
            ]}
            activeOpacity={0.75}
            onPress={onShareGeneral}
          >
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: `${colors.primary}1C` },
              ]}
            >
              <Ionicons
                name="share-social"
                size={ms(19)}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.modalItemText, { color: colors.text }]}>
              More Sharing Options
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: colors.primary }]}
            activeOpacity={0.85}
            onPress={onClose}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: hp(10),
  },
  dragHandle: {
    width: wp(38),
    height: hp(4),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(150, 150, 150, 0.4)',
    alignSelf: 'center',
    marginBottom: hp(12),
  },
  sheetTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '800',
    marginBottom: hp(14),
  },
  speedCard: {
    padding: wp(12),
    borderRadius: RADIUS.md,
    marginBottom: hp(10),
  },
  speedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(10),
    gap: wp(8),
  },
  speedLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  speedPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: wp(8),
  },
  speedPill: {
    flex: 1,
    paddingVertical: hp(8),
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  speedPillText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '800',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: wp(12),
    borderRadius: RADIUS.md,
    marginBottom: hp(10),
  },
  iconBadge: {
    width: wp(36),
    height: wp(36),
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalItemText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    marginLeft: wp(12),
  },
  closeButton: {
    alignItems: 'center',
    paddingVertical: hp(12),
    borderRadius: RADIUS.sm,
    marginTop: hp(4),
  },
  closeButtonText: {
    fontSize: FONT_SIZE.sm,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default ShareModal;