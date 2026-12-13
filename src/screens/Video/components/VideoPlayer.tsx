import React, { useState } from 'react';
import { StyleSheet, Image, View, ActivityIndicator } from 'react-native';
import Video, { VideoRef } from 'react-native-video';

interface VideoPlayerProps {
  url: string;
  thumbnail?: string;
  isActive: boolean;
  paused: boolean;
  playbackRate?: number;
  videoRef?: React.RefObject<VideoRef | null>;
  onProgress: (data: {
    currentTime: number;
    playableDuration: number;
    seekableDuration: number;
  }) => void;
  onLoad: (data: { duration: number }) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  url,
  thumbnail,
  isActive,
  paused,
  playbackRate = 1,
  videoRef,
  onProgress,
  onLoad,
}) => {
  const [isBuffering, setIsBuffering] = useState(true);

  if (!isActive) {
    return (
      <View style={styles.videoPlayer}>
        {thumbnail ? (
          <Image
            source={{ uri: thumbnail }}
            style={styles.videoPlayer}
            resizeMode="cover"
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.videoPlayer}>
      <Video
        ref={videoRef}
        source={{ uri: url }}
        style={styles.videoPlayer}
        resizeMode="cover"
        paused={paused}
        muted={false}
        volume={1.0}
        ignoreSilentSwitch="ignore"
        rate={playbackRate}
        onProgress={onProgress}
        onLoad={(data) => {
          setIsBuffering(false);
          onLoad(data);
        }}
        onReadyForDisplay={() => setIsBuffering(false)}
        onBuffer={({ isBuffering: buffering }) => setIsBuffering(buffering)}
        repeat={true}
        progressUpdateInterval={250}
        maxBitRate={800000}
        automaticallyWaitsToMinimizeStalling={true}
        bufferConfig={{
          minBufferMs: 1000,
          maxBufferMs: 8000,
          bufferForPlaybackMs: 500,
          bufferForPlaybackAfterRebufferMs: 1000,
        }}
      />
      {isBuffering && (
        <View style={styles.loaderOverlay} pointerEvents="none">
          <ActivityIndicator size="large" color="#FF6F00" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  videoPlayer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default VideoPlayer;