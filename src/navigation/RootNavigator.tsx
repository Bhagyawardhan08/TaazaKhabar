import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import { RootStackParamList } from './types';

import SplashScreen from '../screens/Auth/SplashScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import SignUpScreen from '../screens/Auth/OTPVerification';
import NotificationsScreen from '../screens/Home/NotificationsScreen';
import ContactUsScreen from '../screens/Profile/components/ContactUs';
import FAQS from '../screens/Profile/components/FAQS';
import InterestsSelectionScreen from '../screens/Profile/components/InterestedTopics';
import StateSelectionScreen from '../screens/Profile/components/LocationScreen';
import NotificationSettingsScreen from '../screens/Profile/components/NotificationSettings';
import ReportProblem from '../screens/Profile/components/ReportProblem';
import NotificationsPost from '../screens/Home/components/NotificationsPost';
import BookmarkedArticlesScreen from '../screens/common/Bookmark';
import ArticleDetailScreen from '../screens/Home/components/ArticleDetailScreen';
import { useTheme } from '../context/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        headerStyle: {
          backgroundColor: theme.colors.background,
        },
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          color: theme.colors.text,
        },
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Auth" component={SignUpScreen} />
      <Stack.Screen name="StateSelection" component={StateSelectionScreen} />
      <Stack.Screen
        name="InterestedTopic"
        component={InterestsSelectionScreen}
      />
      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{
          title: 'Notification Settings',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="Notification"
        component={NotificationsScreen}
        options={{
          headerShown: true,
          title: 'Notifications',
        }}
      />
      <Stack.Screen
        name="ArticleDetail"
        component={ArticleDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Notifee" component={NotificationsPost} />
      <Stack.Screen 
        name="ReportAProblem" 
        component={ReportProblem}
        options={{
          headerShown: true,
          title: 'Report a Problem',
        }}
      />
      <Stack.Screen 
        name="FAQs" 
        component={FAQS}
        options={{
          headerShown: true,
          title: 'FAQs',
        }}
      />
      <Stack.Screen 
        name="Bookmark" 
        component={BookmarkedArticlesScreen} 
        options={{
          headerShown: true,
          title: 'Bookmarks',
        }}
      />
      <Stack.Screen 
        name="Contact" 
        component={ContactUsScreen}
        options={{
          headerShown: true,
          title: 'Contact Us',
        }}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;