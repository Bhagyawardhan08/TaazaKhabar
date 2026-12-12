import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../../context/ThemeContext';
import { SPACING, FONT_SIZE, RADIUS } from '../../../utils/layout';
import { hp, wp, ms } from '../../../utils/responsive';

interface VideoControlsProps {
  currentTime: number;
  duration: number;
  progress: number;
  paused: boolean;
  onSeek: (value: number) => void;
  onPlayPause: () => void;
  onForward: () => void;
  onRewind: () => void;
  category: string;
  videoLabel: string;
}

const VideoControls: React.FC<VideoControlsProps> = ({
  currentTime,
  duration,
  progress,
  paused,
  onSeek,
  onPlayPause,
  onForward,
  onRewind,
  category,
  videoLabel,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const accent = colors.primary || '#DC143C';

  const formatTime = (seconds: number) => {
    if (typeof seconds !== 'number' || isNaN(seconds) || seconds <= 0) {
      return '00:00';
    }
    const totalSecs = Math.floor(seconds);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const safeProgress =
    typeof progress === 'number' && !isNaN(progress)
      ? Math.min(1, Math.max(0, progress))
      : 0;

  return (
    <View style={styles.overlayContainer} pointerEvents="box-none">
      {/* Center tap area to play/pause video smoothly */}
      <Pressable style={styles.centerTapZone} onPress={onPlayPause}>
        {paused && (
          <View style={styles.centerPauseBadge}>
            <Ionicons
              name="play"
              size={ms(34)}
              color="#FFFFFF"
              style={{ marginLeft: wp(3) }}
            />
          </View>
        )}
      </Pressable>

      {/* Bottom Stack */}
      <View
        style={[
          styles.bottomControls,
          { paddingBottom: Math.max(insets.bottom, hp(12)) + hp(4) },
        ]}
      >
        <View style={styles.infoBlock}>
          <View style={[styles.categoryPill, { backgroundColor: accent }]}>
            <Text style={styles.categoryText}>
              {(category || 'TRENDING').toUpperCase()}
            </Text>
          </View>

          <Text style={styles.videoLabel} numberOfLines={2}>
            {videoLabel}
          </Text>
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.timeText} numberOfLines={1}>
            {formatTime(currentTime)}
          </Text>
          <Slider
            style={styles.progressBar}
            minimumValue={0}
            maximumValue={1}
            value={safeProgress}
            minimumTrackTintColor={accent}
            maximumTrackTintColor="rgba(255, 255, 255, 0.35)"
            thumbTintColor={accent}
            onSlidingComplete={onSeek}
          />
          <Text style={styles.timeText} numberOfLines={1}>
            {formatTime(duration)}
          </Text>
        </View>

        <View style={styles.mediaControls}>
          <TouchableOpacity
            style={styles.mediaButton}
            onPress={onRewind}
            activeOpacity={0.75}
          >
            <Ionicons name="play-back" size={ms(22)} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playPauseButton, { backgroundColor: accent }]}
            onPress={onPlayPause}
            activeOpacity={0.85}
          >
            <Ionicons
              name={paused ? 'play' : 'pause'}
              size={ms(24)}
              color="#FFFFFF"
              style={paused ? { marginLeft: wp(2) } : undefined}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mediaButton}
            onPress={onForward}
            activeOpacity={0.75}
          >
            <Ionicons name="play-forward" size={ms(22)} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    zIndex: 5,
  },
  centerTapZone: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerPauseBadge: {
    width: wp(64),
    height: wp(64),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: hp(18),
    backgroundColor: 'rgba(0, 0, 0, 0.48)',
  },
  infoBlock: {
    maxWidth: '78%',
    marginBottom: hp(8),
  },
  categoryPill: {
    alignSelf: 'flex-start',
    paddingVertical: hp(3),
    paddingHorizontal: wp(9),
    borderRadius: RADIUS.xs,
    marginBottom: hp(6),
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: ms(10),
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  videoLabel: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    lineHeight: ms(21),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(6),
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: ms(11.5),
    fontWeight: '700',
    minWidth: wp(42),
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  progressBar: {
    flex: 1,
    height: hp(32),
    marginHorizontal: wp(4),
  },
  mediaControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: wp(28),
  },
  mediaButton: {
    width: wp(38),
    height: wp(38),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playPauseButton: {
    width: wp(46),
    height: wp(46),
    borderRadius: RADIUS.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default VideoControls;