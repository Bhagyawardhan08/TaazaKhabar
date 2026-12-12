import React, {useState, useRef, useEffect, useCallback} from 'react';
import {
  SafeAreaView,
  StatusBar,
  FlatList,
  StyleSheet,
  Dimensions,
  BackHandler,
  ActivityIndicator,
  View,
  Text,
  ViewToken,
} from 'react-native';
import {VideoRef} from 'react-native-video';
import {useToast} from 'react-native-toast-notifications';
import {useFocusEffect} from '@react-navigation/native';
import VideoItem from './components/VideoItems';
import {
  shareViaWhatsApp,
  downloadVideo,
  shareContent,
} from '../../utils/videoDetails';
import {StackNavigationProp} from '@react-navigation/stack';
import {VideoStackParamList} from '../../navigation/types';
import {apiService} from '../../services/apiService';
import localVideoData from '../../data/videoData.json';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');

type VideoFeedScreenNavigationProp = StackNavigationProp<
  VideoStackParamList,
  'VideoFeedScreen'
>;

interface VideoData {
  id: string;
  videoUrl: string;
  label: string;
  category: string;
  channelTitle: string;
  thumbnail: string;
  authorName?: string;
  city?: string;
  viewCount?: number;
  likesCount?: number;
  description?: string;
}

const FALLBACK_VIDEOS: VideoData[] = [
  {
    id: 'vid-1',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    label: 'Breaking Tech & AI Updates',
    category: 'Technology',
    channelTitle: 'TaazaKhabar Live',
    thumbnail: 'https://via.placeholder.com/600x800?text=Tech+News',
    authorName: 'TaazaKhabar Desk',
    city: 'Mumbai',
    viewCount: 1240,
    likesCount: 310,
    description:
      'Latest updates from the technology and artificial intelligence space.',
  },
  {
    id: 'vid-2',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    label: 'Top National & World Headlines',
    category: 'World',
    channelTitle: 'TaazaKhabar Global',
    thumbnail: 'https://via.placeholder.com/600x800?text=World+News',
    authorName: 'TaazaKhabar Desk',
    city: 'New Delhi',
    viewCount: 980,
    likesCount: 215,
    description: 'Key developments from across India and around the globe.',
  },
];

const VideoFeedScreen = ({
  navigation,
}: {
  navigation: VideoFeedScreenNavigationProp;
}) => {
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [listHeight, setListHeight] = useState(SCREEN_HEIGHT);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const flatListRef = useRef<FlatList | null>(null);
  const videoRef = useRef<VideoRef>(null!);
  const toast = useToast();

  const mapRawVideos = (rawList: any[]): VideoData[] => {
    return rawList
      .filter((item: any) => item?.videoUrl || item?.VideoSrc || item?.source)
      .map((item: any, idx: number) => ({
        id: String(item.id || `vid-${idx + 1}`),
        videoUrl: item.videoUrl || item.VideoSrc || item.source || '',
        label: item.label || item.title || 'Trending News Video',
        category:
          item.category ||
          item.categoryName ||
          item.category_name?.name ||
          'Trending',
        channelTitle:
          item.channelTitle || item.authorName || 'TaazaKhabar Live',
        thumbnail:
          item.thumbnail ||
          item.thumbnailUrl ||
          item.ImageSrc ||
          item.image ||
          '',
        authorName: item.authorName || item.channelTitle || 'TaazaKhabar Desk',
        city: item.city || 'India',
        viewCount: item.viewCount ?? item.view_count ?? 1200,
        likesCount:
          item.likesCount ?? item.likeCount ?? item.likes_count ?? 150,
        description: item.description || item.short_description || '',
      }));
  };

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await apiService.getVideoNews();
      const liveList = Array.isArray(res?.videos) ? res.videos : [];
      const mappedLive = mapRawVideos(liveList);

      if (mappedLive.length > 0) {
        setVideos(mappedLive);
        return;
      }

      const rawLocal = Array.isArray(localVideoData) ? localVideoData : [];
      const mappedLocal = mapRawVideos(rawLocal);
      setVideos(mappedLocal.length > 0 ? mappedLocal : FALLBACK_VIDEOS);
    } catch {
      const rawLocal = Array.isArray(localVideoData) ? localVideoData : [];
      const mappedLocal = mapRawVideos(rawLocal);
      setVideos(mappedLocal.length > 0 ? mappedLocal : FALLBACK_VIDEOS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setPaused(false);
      return () => {
        setPaused(true);
      };
    }, []),
  );

  useEffect(() => {
    navigation.getParent()?.setOptions({
      tabBarStyle: {display: 'none'},
    });

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (showShareModal) {
          setShowShareModal(false);
          return true;
        }
        return false;
      },
    );

    return () => {
      navigation.getParent()?.setOptions({
        tabBarStyle: {display: 'flex'},
      });
      backHandler.remove();
    };
  }, [navigation, showShareModal]);

  const handleBackPress = useCallback(() => {
    setPaused(true);
    navigation.getParent()?.setOptions({
      tabBarStyle: {display: 'flex'},
    });
    navigation.goBack();
  }, [navigation]);

  const handleSeek = useCallback(
    (value: number) => {
      const newTime = value * duration;
      if (videoRef.current) {
        videoRef.current.seek(newTime);
      }
      setCurrentTime(newTime);
      setProgress(value);
    },
    [duration],
  );

  const onViewableItemsChanged = useRef(
    ({viewableItems}: {viewableItems: Array<ViewToken<VideoData>>}) => {
      if (viewableItems.length > 0) {
        const index = viewableItems[0].index;
        if (index !== null && index !== undefined) {
          setCurrentIndex(index);
          setPaused(false);
          setProgress(0);
          setCurrentTime(0);
          setDuration(0);
        }
      }
    },
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 80,
    minimumViewTime: 100,
  }).current;

  const handleShareWhatsApp = useCallback(
    (item: {label: string; videoUrl: string}) => {
      shareViaWhatsApp(item, toast);
    },
    [toast],
  );

  const handleDownload = useCallback(
    (item: {label: string; videoUrl: string}) => {
      if (isDownloading) return;
      downloadVideo(item, toast, setIsDownloading, setDownloadProgress);
    },
    [isDownloading, toast],
  );

  const handleShareOptions = useCallback(
    (item: {label: string; videoUrl: string}) => {
      shareContent(item, toast);
    },
    [toast],
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={styles.loadingText}>Loading videos...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="black" barStyle="light-content" />
      <FlatList
        ref={flatListRef}
        data={videos}
        extraData={{currentIndex, listHeight}}
        onLayout={e => {
          const {height} = e.nativeEvent.layout;
          if (height > 0 && height !== listHeight) {
            setListHeight(height);
          }
        }}
        renderItem={({item, index}) => (
          <VideoItem
            item={item}
            index={index}
            currentIndex={currentIndex}
            containerHeight={listHeight}
            paused={paused}
            progress={progress}
            duration={duration}
            currentTime={currentTime}
            showShareModal={showShareModal}
            isDownloading={isDownloading}
            downloadProgress={downloadProgress}
            videoRef={videoRef}
            setPaused={setPaused}
            setProgress={setProgress}
            setCurrentTime={setCurrentTime}
            setDuration={setDuration}
            setShowShareModal={setShowShareModal}
            handleBackPress={handleBackPress}
            handleSeek={handleSeek}
            handleShareWhatsApp={handleShareWhatsApp}
            handleDownload={handleDownload}
            handleShareOptions={handleShareOptions}
            navigation={navigation}
          />
        )}
        keyExtractor={item => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        snapToInterval={listHeight}
        snapToAlignment="start"
        decelerationRate="fast"
        windowSize={3}
        removeClippedSubviews={true}
        initialNumToRender={1}
        maxToRenderPerBatch={1}
        getItemLayout={(_data, index) => ({
          length: listHeight,
          offset: listHeight * index,
          index,
        })}
        scrollEventThrottle={16}
        onRefresh={fetchVideos}
        refreshing={loading}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFF',
    marginTop: 10,
    fontSize: 16,
  },
});

export default VideoFeedScreen;
