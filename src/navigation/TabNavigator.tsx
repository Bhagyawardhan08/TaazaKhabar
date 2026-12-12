
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { HomeStack, VideoStack,ProfileStack } from './StackNavigators/AppStacks';
import { TabNavigatorParamList } from './types';
import { useTheme } from '../context/ThemeContext';
import { SIZES } from '../utils/theme';
import { useAuth } from '../context/AuthContext';

const Tab = createBottomTabNavigator<TabNavigatorParamList>();

const TabNavigator: React.FC = () => {
  const theme = useTheme(); // Get theme from context
  const { isLoggedIn } = useAuth();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.dark ? '#808080' : '#A0A0A0', // Adjusted for dark/light mode
        tabBarStyle: {
          ...styles.tabBar,
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          shadowColor: theme.dark ? '#000000' : '#000000',
        },
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeStack}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Icon name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="VideoTab" 
        component={VideoStack}
        options={{
          tabBarLabel: 'Videos',
          tabBarIcon: ({ color, size }) => (
            <Icon name="play-circle-outline" size={size} color={color} />
          ),
        }}
      />
  <Tab.Screen 
    name="ProfileTab" 
    component={ProfileStack}
    options={{
      tabBarLabel: isLoggedIn ? 'Profile' : 'Profile',
      tabBarIcon: ({ color, size }) => (
        <Icon name={isLoggedIn ? "person" : "person"} size={size} color={color} />
      ),
    }}
  />
</Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: SIZES.tabBarHeight,
    paddingBottom: 8,
    paddingTop: 2,
    // borderTopWidth: 1,
    elevation: 8,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default TabNavigator;