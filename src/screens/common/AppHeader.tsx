import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import { getNewsLanguage, setNewsLanguage } from '../../services/apiService';
import { getUnreadNotificationCount } from '../../utils/storage';
import { useDispatch, useSelector } from 'react-redux';
import { setLanguage } from '../../store/languageSlice';

interface AppHeaderProps {
  notificationCount?: number;
  onNotificationPress?: () => void;
  onLanguageChange?: (lang: 'en' | 'hi') => void;
}

const MASTHEAD_FONT = Platform.OS === 'ios' ? 'Georgia' : 'serif';

const AppHeader: React.FC<AppHeaderProps> = ({
  notificationCount = 0,
  onNotificationPress,
  onLanguageChange,
}) => {
  const theme = useTheme();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();

  const currentLang = useSelector(
    (state: any) => state.language?.language || 'en',
  ) as 'en' | 'hi';

  const [liveUnreadCount, setLiveUnreadCount] =
    useState<number>(notificationCount);

  const syncUnreadBadge = useCallback(async () => {
    const savedCount = await getUnreadNotificationCount();
    setLiveUnreadCount(savedCount);
  }, []);

  useEffect(() => {
    getNewsLanguage().then(savedLang => {
      dispatch(setLanguage(savedLang));
    });
  }, [dispatch]);

  useEffect(() => {
    syncUnreadBadge();
  }, [notificationCount, syncUnreadBadge]);

  useFocusEffect(
    useCallback(() => {
      syncUnreadBadge();
    }, [syncUnreadBadge]),
  );

  const handleToggleLanguage = async () => {
    const nextLang: 'en' | 'hi' = currentLang === 'en' ? 'hi' : 'en';

    dispatch(setLanguage(nextLang));
    await setNewsLanguage(nextLang);

    if (onLanguageChange) {
      onLanguageChange(nextLang);
    }
  };

  const handleSearchPress = () => {
    navigation.navigate('Discover');
  };

  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
    }
    navigation.navigate('Notification');
  };

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: theme.colors.background,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      {/* Left Area: Clean Edge Square Logo + Editorial Masthead Typography */}
      <View style={styles.brandContainer}>
        <View style={styles.logoFrame}>
          <Image
            source={require('../../assets/images/Taaza_khabar.png')}
            style={styles.logo}
          />
        </View>
        <View style={styles.mastheadRow}>
          <Text style={[styles.mastheadPrimary, { color: theme.colors.text }]}>
            Taaza
          </Text>
          <Text style={styles.mastheadAccent}>Khabar</Text>
        </View>
      </View>

      {/* Right Area: Translate Toggle + Notifications + Discover */}
      <View style={styles.headerRight}>
        <TouchableOpacity
          onPress={handleToggleLanguage}
          style={[
            styles.translateButton,
            {
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.card || 'transparent',
            },
          ]}
          activeOpacity={0.7}>
          <MaterialIcons name="translate" size={15} color={theme.colors.text} />
          <Text style={[styles.translateLabel, { color: theme.colors.text }]}>
            {currentLang === 'en' ? 'हिं' : 'EN'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNotificationPress}
          style={styles.notificationBadge}
          activeOpacity={0.7}>
          <Icon name="bell-o" size={20} color={theme.colors.text} />
          {liveUnreadCount > 0 && (
            <View
              style={[
                styles.badge,
                { backgroundColor: theme.colors.notification },
              ]}>
              <Text style={styles.badgeText}>
                {liveUnreadCount > 9 ? '9+' : liveUnreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSearchPress} activeOpacity={0.7}>
          <Ionicons name="search-outline" size={20} color={theme.colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    elevation: 2.5,
    zIndex: 999,
    borderBottomWidth: 0.5,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoFrame: {
    width: 32,
    height: 32,
    borderRadius: 8,
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  mastheadRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  mastheadPrimary: {
    fontFamily: MASTHEAD_FONT,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  mastheadAccent: {
    fontFamily: MASTHEAD_FONT,
    fontSize: 21,
    fontWeight: '800',
    color: '#DC2626',
    letterSpacing: -0.4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  translateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  translateLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  notificationBadge: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default AppHeader;