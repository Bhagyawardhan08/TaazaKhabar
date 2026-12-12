import React, {useEffect, useState} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import HomeScreen from '../../screens/Home/HomeScreen';
import DiscoverScreen from '../../screens/Home/DiscoverScreen';
import VideoFeedScreen from '../../screens/Video/VideoFeedScreen';
import LoginScreen from '../../screens/Auth/LoginScreen';
import SignUpScreen from '../../screens/Auth/OTPVerification';

import ProfileScreen from '../../screens/Profile/ProfileScreen';

import FullPost from '../../screens/Home/components/FullPost';
import {useAuth} from '../../context/AuthContext';
import {View, ActivityIndicator} from 'react-native';

const Stack = createStackNavigator();

export const AuthStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignUpScreen} />
  </Stack.Navigator>
);

export const HomeStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Home" component={HomeScreen} />

      <Stack.Screen name="Discover" component={DiscoverScreen} />

      <Stack.Screen name="FullPost" component={FullPost} />
    </Stack.Navigator>
  );
};

export const VideoStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="VideoFeedScreen" component={VideoFeedScreen} />
    </Stack.Navigator>
  );
};

export const ProfileStack: React.FC = () => {
  const {isLoggedIn} = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate checking auth state
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }, []);

  if (isLoading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#DC143C" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      {!isLoggedIn ? (
        // If NOT logged in, show Login and SignUp screens
        <>
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignUpScreen} />
        </>
      ) : (
        // If logged in, show Profile only
        <Stack.Screen name="Profile" component={ProfileScreen} />
      )}
    </Stack.Navigator>
  );
};
