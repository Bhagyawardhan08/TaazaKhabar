import React, {useEffect} from 'react';
import {View, Text, StyleSheet, Image, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../../context/ThemeContext';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '../../navigation/types';
import {getNewsLanguage, setNewsLanguage} from '../../services/apiService';
import {useDispatch, useSelector} from 'react-redux';
import { setLanguage } from '../../store/languageSlice';

interface AppHeaderProps {
  notificationCount?: number;
  onNotificationPress?: () => void;
  onLanguageChange?: (lang: 'en' | 'hi') => void;
}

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

  useEffect(() => {
    getNewsLanguage().then(savedLang => {
      if (savedLang && savedLang !== currentLang) {
        dispatch(setLanguage(savedLang));
      }
    });
  }, []);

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
      {/* Left Area: Square Logo Icon + Text Wordmark Image */}
      <View style={styles.brandContainer}>
        <Image
          source={require('../../assets/images/Taaza_khabar.png')}
          style={styles.logo}
        />
        <Image
          source={require('../../assets/images/Taaza_khabar_text.png')}
          style={styles.wordmark}
        />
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
          <Text style={[styles.translateLabel, {color: theme.colors.text}]}>
            {currentLang === 'en' ? 'हिं' : 'EN'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNotificationPress}
          style={styles.notificationBadge}
          activeOpacity={0.7}>
          <Icon name="bell-o" size={20} color={theme.colors.text} />
          {notificationCount > 0 && (
            <View
              style={[
                styles.badge,
                {backgroundColor: theme.colors.notification},
              ]}>
              <Text style={styles.badgeText}>
                {notificationCount > 9 ? '9+' : notificationCount}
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
    paddingVertical: 10,
    elevation: 2.5,
    zIndex: 999,
    borderBottomWidth: 0.5,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  wordmark: {
    width: 130,
    height: 60,
    resizeMode: 'cover',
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