import {NavigatorScreenParams} from '@react-navigation/native';

// Define parameters for each screen if needed
export type HomeStackParamList = {
  HomeScreen: undefined;
  
  Notifee: { post: { id: string; title: string; description?: string; image: string; content?: string; category?: string; publishedAt?: string; read?: boolean } };
 
  NewsCategoryScreen: {categoryId: string; categoryName: string};
  NewsDetailScreen: {newsId: string};
  // ArticleDetailScreen: { articleId: number };
  DiscoverScreen: undefined;
  TagScreen: {selectedTag: string};
  FullPost: {
    post: {
      id: number;
      title: string;
      content: string;
      image: string;
      date: string;
      categories: string;
      description: string;
      source: string;
      references: {
        title: string;
        url: string;
        image: string;
        contentSnippet: string;
      }[];
    };
  };
};

export type VideoStackParamList = {
  VideoFeedScreen: undefined | {category?: string};
  NewsVideoScreen: { videoId: string; videoTitle?: string };
};

export type ProfileStackParamList = {
  ProfileScreen: undefined;
  Profile: undefined;
};

// Define the tab navigator params that include the stack navigators
export type TabNavigatorParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  VideoTab: NavigatorScreenParams<VideoStackParamList> | undefined;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList> | undefined;
};

// Root navigator that includes the tab navigator
export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<TabNavigatorParamList>;
  Auth: undefined;
  Splash:undefined;
  Bookmark: undefined;
ArticleDetail: { articleId: number | string; articleUrl?: string };
  OnboardingScreen: undefined;
  Discover: undefined;
  Login:undefined;
  Contact: undefined;
  SavedNewsScreen: undefined;
  SettingsScreen: undefined;
  StateSelection: undefined;
  InterestedTopic: undefined;
  NotificationSettings: undefined;
  FAQs: undefined;
  ReportAProblem: undefined;
  Notification: undefined;
  Notifee: {
    post: {
      imageCaption: string;
      id: number;
      title: string;
      headline: string;
      category: undefined;
      subheadline: string;
      author: string;
      content: string;
      image: string;
      date: string;
      categories: string;
      description: string;
      source: string;
      references: {
        title: string;
        url: string;
        image: string;
        contentSnippet: string;
      }[];
    };
  };
};

// Type-check navigation actions
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
