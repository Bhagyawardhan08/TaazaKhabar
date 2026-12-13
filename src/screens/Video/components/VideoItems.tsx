import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { VideoRef } from 'react-native-video';
import VideoPlayer from '../../Video/components/VideoPlayer';
import VideoControls from './VideoControls';
import TopBar from './TopBar';
import ActionButtons from './ActionButtons';
import ShareModal from './ShareModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface VideoItemProps {
  item: {
    id: string;
    videoUrl: string;
    label: string;
    category: string;
    channelTitle: string;
    thumbnail: string;
    duration?: number;
  };
  index: number;
  currentIndex: number;
  containerHeight: number;
  paused: boolean;
  progress: number;
  duration: number;
  currentTime: number;
  showShareModal: boolean;
  isDownloading: boolean;
  downloadProgress: number;
  videoRef: React.RefObject<VideoRef | null>;

  setPaused: (paused: boolean) => void;
  setProgress: (progress: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setShowShareModal: (show: boolean) => void;
  handleBackPress: () => void;
  handleSeek: (value: number) => void;
  handleShareWhatsApp: (item: { label: string; videoUrl: string }) => void;
  handleDownload: (item: { label: string; videoUrl: string }) => void;
  handleShareOptions: (item: { label: string; videoUrl: string }) => void;
  navigation: any;
}

const VideoItem: React.FC<VideoItemProps> = ({
  item,
  index,
  currentIndex,
  containerHeight,
  paused,
  progress,
  duration,
  currentTime,
  showShareModal,
  isDownloading,
  downloadProgress,
  videoRef,
  setPaused,
  setProgress,
  setCurrentTime,
  setDuration,
  setShowShareModal,
  handleBackPress,
  handleSeek,
  handleShareWhatsApp,
  handleDownload,
  handleShareOptions,
  navigation,
}) => {
  const isActive = index === currentIndex;
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    if (!isActive) {
      setPlaybackRate(1);
    } else if (duration <= 0 && item.duration && item.duration > 0) {
      setDuration(item.duration);
    }
  }, [isActive, duration, item.duration, setDuration]);

  const handleForward = () => {
    if (videoRef.current) {
      videoRef.current.seek(Math.min(duration, currentTime + 10));
    }
  };

  const handleRewind = () => {
    if (videoRef.current) {
      videoRef.current.seek(Math.max(0, currentTime - 10));
    }
  };

  return (
    <View style={[styles.videoContainer, { height: containerHeight }]}>
      <VideoPlayer
        url={item.videoUrl}
        thumbnail={item.thumbnail}
        isActive={isActive}
        paused={paused}
        playbackRate={playbackRate}
        videoRef={videoRef}
        onProgress={(data) => {
          if (!isActive) return;

          const effectiveDuration =
            duration > 0
              ? duration
              : data.seekableDuration > 0
              ? data.seekableDuration
              : data.playableDuration > 0
              ? data.playableDuration
              : item.duration || 0;

          if (duration <= 0 && effectiveDuration > 0) {
            setDuration(effectiveDuration);
          }

          const safeCurrent = Math.max(0, data.currentTime || 0);
          setCurrentTime(safeCurrent);

          if (effectiveDuration > 0) {
            setProgress(Math.min(1, safeCurrent / effectiveDuration));
          }
        }}
        onLoad={(data) => {
          if (!isActive) return;
          const loadedDur =
            data?.duration && data.duration > 0
              ? data.duration
              : item.duration || 0;
          if (loadedDur > 0) {
            setDuration(loadedDur);
          }
        }}
      />

      {isActive && (
        <>
          <TopBar
            onBackPress={handleBackPress}
            onReadPress={() => {
              setPaused(true);
              navigation.getParent()?.navigate('HomeTab');
            }}
          />

          <VideoControls
            currentTime={currentTime}
            duration={duration}
            progress={progress}
            paused={paused}
            onSeek={handleSeek}
            onPlayPause={() => setPaused(!paused)}
            onForward={handleForward}
            onRewind={handleRewind}
            category={item.category}
            videoLabel={item.label}
          />

          <ActionButtons
            onShare={() => handleShareWhatsApp(item)}
            onDownload={() => handleDownload(item)}
            onShowMore={() => setShowShareModal(true)}
            isDownloading={isDownloading}
            downloadProgress={downloadProgress}
          />
        </>
      )}

      {showShareModal && isActive && (
        <ShareModal
          visible={showShareModal}
          onClose={() => setShowShareModal(false)}
          onShareGeneral={() => {
            setShowShareModal(false);
            handleShareOptions(item);
          }}
          videoUrl={item.videoUrl}
          playbackRate={playbackRate}
          onSelectPlaybackRate={setPlaybackRate}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  videoContainer: {
    width: SCREEN_WIDTH,
    position: 'relative',
    backgroundColor: '#000',
    overflow: 'hidden',
  },
});

export default VideoItem;