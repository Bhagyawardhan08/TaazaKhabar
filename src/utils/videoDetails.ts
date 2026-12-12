// utils/videoUtils.ts
import { Share } from 'react-native';
import RNFetchBlob from 'react-native-blob-util';

interface ToastInterface {
  show: (message: string, options: { type: string }) => void;
}

export const shareViaWhatsApp = async (
  item: { label: string; videoUrl: string },
  toast: ToastInterface
) => {
  try {
    const shareOptions = {
      title: item.label,
      message: `Check out this news video: ${item.label}\n${item.videoUrl}`,
    };
    await Share.share(shareOptions);
  } catch (error) {
    toast.show('Error sharing on WhatsApp', { type: 'error' });
  }
};

export const downloadVideo = async (
  item: { label: string; videoUrl: string },
  toast: ToastInterface,
  setIsDownloading: (downloading: boolean) => void,
  setDownloadProgress: (progress: number) => void
) => {
  if (setIsDownloading) {
    setIsDownloading(true);
  }
  setDownloadProgress(0);
  
  try {
    const { config, fs } = RNFetchBlob;
    const date = new Date();
    const fileName = `news_video_${Math.floor(date.getTime() + date.getSeconds() / 2)}.mp4`;
    const downloadDir = fs.dirs.DownloadDir;
    const path = `${downloadDir}/${fileName}`;
    
    config({
      fileCache: true,
      addAndroidDownloads: {
        useDownloadManager: true,
        notification: true,
        path: path,
        description: 'Downloading news video',
        title: item.label,
      },
      path: path,
    })
      .fetch('GET', item.videoUrl)
      .progress((received: string, total: string) => {
        setDownloadProgress(Number(received) / Number(total));
      })
      .then(() => {
        setIsDownloading(false);
        toast.show('Video downloaded successfully!', { type: 'success' });
      })
      .catch(() => {
        setIsDownloading(false);
        toast.show('Download failed', { type: 'error' });
      });
  } catch (error) {
    setIsDownloading(false);
    toast.show('Error downloading video', { type: 'error' });
  }
};

export const shareContent = async (
  item: { label: string; videoUrl: string },
  toast: ToastInterface
) => {
  try {
    const shareOptions = {
      title: item.label,
      message: `Check out this news video: ${item.label}`,
      url: item.videoUrl,
    };
    await Share.share(shareOptions);
  } catch (error) {
    toast.show('Error sharing content', { type: 'error' });
  }
};

export const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
};