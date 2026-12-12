import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Image,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../context/ThemeContext';
import { apiService } from '../../services/apiService';
import {
  getReadNotificationIds,
  markNotificationsAsRead,
  setUnreadNotificationCount,
} from '../../utils/storage';
import { SPACING, FONT_SIZE, RADIUS } from '../../utils/layout';
import { hp, wp, ms } from '../../utils/responsive';

interface NewsArticle {
  id: string;
  title: string;
  description?: string;
  image?: string;
  content: string;
  category: string;
  source?: string;
  publishedAt: string;
  read: boolean;
  timeAgo?: string;
  url?: string;
  rawItem?: any;
}

const NotificationsScreen = () => {
  const navigation = useNavigation<any>();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { t } = useTranslation();
  const theme = useTheme();
  const { colors, dark: isDark } = theme;

  const loadNotifications = useCallback(async () => {
    try {
      const [response, readIds] = await Promise.all([
        apiService.getNewsHeadlines('trending'),
        getReadNotificationIds(),
      ]);
      const readSet = new Set(readIds.map(String));
      const rawList = response?.headlines || response?.articles || [];
      const mapped: NewsArticle[] = rawList.map((item: any, idx: number) => {
        const id = String(item.id || `notif-${idx + 1}`);
        return {
          id,
          title: item.title || 'Breaking News Alert',
          description: item.description || '',
          image: item.image || '',
          content: item.content || item.description || '',
          category: item.category || 'Breaking',
          source: item.source || 'TaazaKhabar',
          publishedAt: item.date || new Date().toDateString(),
          read: readSet.has(id),
          timeAgo: item.date || 'Today',
          url: item.url || '',
          rawItem: item,
        };
      });
      setArticles(mapped);
      const remainingUnread = mapped.filter(a => !a.read).length;
      await setUnreadNotificationCount(remainingUnread);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  }, [loadNotifications]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadNotifications();
      setLoading(false);
    };
    init();
  }, [loadNotifications]);

  useFocusEffect(
    useCallback(() => {
      const syncReadState = async () => {
        const readIds = await getReadNotificationIds();
        const readSet = new Set(readIds.map(String));
        setArticles(prev => {
          if (prev.length === 0) return prev;
          const updated = prev.map(item => ({
            ...item,
            read: item.read || readSet.has(String(item.id)),
          }));
          const remaining = updated.filter(a => !a.read).length;
          setUnreadNotificationCount(remaining);
          return updated;
        });
      };
      syncReadState();
    }, [])
  );

  const handleNewsPress = async (article: NewsArticle) => {
    await markNotificationsAsRead([String(article.id)]);
    setArticles(prev => {
      const updated = prev.map(item =>
        String(item.id) === String(article.id) ? { ...item, read: true } : item
      );
      const remaining = updated.filter(a => !a.read).length;
      setUnreadNotificationCount(remaining);
      return updated;
    });
    navigation.navigate('ArticleDetail', {
      articleId: article.id,
      articleUrl: article.url,
      articleData: article.rawItem || article,
    });
  };

  const handleMarkAllRead = async () => {
    const allIds = articles.map(a => String(a.id));
    await markNotificationsAsRead(allIds);
    await setUnreadNotificationCount(0);
    setArticles(prev => prev.map(item => ({ ...item, read: true })));
  };

  const unreadCount = articles.filter(a => !a.read).length;
  const screenBg = isDark ? colors.background : '#F6F7FB';
  const unreadCardBg = isDark ? '#25232D' : '#FFFFFF';
  const readCardBg = isDark ? '#18181D' : '#EFEFF4';

  const renderItem = ({ item }: { item: NewsArticle }) => (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: item.read ? readCardBg : unreadCardBg,
          opacity: item.read ? 0.78 : 1,
          shadowOpacity: isDark ? 0.22 : 0.06,
        },
      ]}
      activeOpacity={0.78}
      onPress={() => handleNewsPress(item)}
    >
      <View style={styles.contentContainer}>
        <View style={styles.metaRow}>
          {!item.read && (
            <View
              style={[styles.unreadDot, { backgroundColor: colors.primary }]}
            />
          )}
          <Text style={[styles.categoryTag, { color: colors.primary }]}>
            {item.category.toUpperCase()}
          </Text>
          <Text style={[styles.timeAgo, { color: colors.text }]}>
            • {item.timeAgo}
          </Text>
        </View>

        <Text
          style={[
            styles.title,
            {
              color: colors.text,
              fontWeight: item.read ? '600' : '800',
            },
          ]}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        {item.description ? (
          <Text
            style={[styles.description, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        ) : null}
      </View>

      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={styles.image}
          resizeMode="cover"
          defaultSource={require('../../assets/images/Taaza_khabar.png')}
        />
      ) : null}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          styles.centered,
          { backgroundColor: screenBg },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: screenBg }]}>
      <FlatList
        data={articles}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          articles.length > 0 ? (
            <View style={styles.headerRow}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>
                {unreadCount > 0 ? `${unreadCount} Unread Alerts` : 'All Caught Up'}
              </Text>
              {unreadCount > 0 && (
                <TouchableOpacity
                  onPress={handleMarkAllRead}
                  activeOpacity={0.7}
                  style={[
                    styles.markReadPill,
                    { backgroundColor: `${colors.primary}18` },
                  ]}
                >
                  <Text
                    style={[styles.markReadText, { color: colors.primary }]}
                  >
                    Mark all read
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={ms(40)}
              color={colors.text}
              style={{ opacity: 0.35, marginBottom: hp(10) }}
            />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              {t('notifications.empty') || 'No notifications yet'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: hp(12),
    paddingBottom: hp(28),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(12),
  },
  headerTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '800',
    opacity: 0.8,
  },
  markReadPill: {
    paddingHorizontal: wp(10),
    paddingVertical: hp(5),
    borderRadius: RADIUS.pill,
  },
  markReadText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: wp(14),
    marginBottom: hp(10),
    borderRadius: RADIUS.md,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  contentContainer: {
    flex: 1,
    marginRight: wp(12),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(4),
  },
  unreadDot: {
    width: wp(7),
    height: wp(7),
    borderRadius: RADIUS.pill,
    marginRight: wp(6),
  },
  categoryTag: {
    fontSize: ms(10.5),
    fontWeight: '800',
    letterSpacing: 0.4,
    marginRight: wp(5),
  },
  timeAgo: {
    fontSize: ms(10.5),
    opacity: 0.55,
  },
  title: {
    fontSize: FONT_SIZE.sm,
    lineHeight: ms(19),
    marginBottom: hp(4),
  },
  description: {
    fontSize: FONT_SIZE.xs,
    lineHeight: ms(17),
    opacity: 0.65,
  },
  image: {
    width: wp(68),
    height: wp(68),
    borderRadius: RADIUS.sm,
    backgroundColor: '#1f1f1f',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: hp(60),
  },
  emptyText: {
    fontSize: FONT_SIZE.md,
    textAlign: 'center',
    opacity: 0.6,
  },
});

export default NotificationsScreen;