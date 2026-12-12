import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { getBookmarks } from '../../utils/storage';
import RegularArticles from '../Home/components/RegularArticles';
import { useTheme } from '../../context/ThemeContext';
import Icon from 'react-native-vector-icons/Ionicons';
import { FONTS } from '../../utils/theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { Article } from '../../types/news';

type BookmarkedArticlesScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Bookmark'
>;

type BookmarkedArticlesScreenRouteProp = RouteProp<
  RootStackParamList,
  'Bookmark'
>;

interface Props {
  navigation: BookmarkedArticlesScreenNavigationProp;
  route: BookmarkedArticlesScreenRouteProp;
}

const BookmarkedArticlesScreen: React.FC<Props> = ({ navigation }) => {
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Article[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  const loadBookmarks = useCallback(async () => {
    try {
      const bookmarks = await getBookmarks();

      const formattedBookmarks: Article[] = (bookmarks || [])
        .filter((bookmark: any) => bookmark && bookmark.id !== undefined)
        .map((bookmark: any, index: number) => {
          const itemId = bookmark.id ?? index + 1;
          const img = bookmark.image || 'https://via.placeholder.com/140x80';
          const authorName = bookmark.author || 'TaazaKhabar Desk';

          return {
            id: itemId,
            news_id: itemId,
            title: bookmark.title || bookmark.headline || 'Saved Article',
            headline: bookmark.headline || bookmark.title || 'Saved Article',
            description: bookmark.description || '',
            content: bookmark.content || bookmark.description || '',
            category: bookmark.category || 'NEWS',
            image: img,
            thumbnail: img,
            author: authorName,
            source: authorName,
            date: bookmark.date || bookmark.timeAgo || 'Saved',
            timeAgo: bookmark.timeAgo || bookmark.date || 'Saved',
            url: bookmark.url || '',
          };
        });

      setBookmarkedArticles(formattedBookmarks);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    }
  }, []);

  useEffect(() => {
    loadBookmarks();
    const unsubscribe = navigation.addListener('focus', loadBookmarks);
    return unsubscribe;
  }, [navigation, loadBookmarks]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBookmarks();
    setRefreshing(false);
  };

  const handleArticlePress = (id: number | string, url?: string) => {
    navigation.navigate('ArticleDetail', { articleId: id, articleUrl: url });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {bookmarkedArticles.length > 0 ? (
          <RegularArticles
            articles={bookmarkedArticles}
            onArticlePress={handleArticlePress}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="bookmark-outline" size={64} color={theme.colors.text + '70'} />
            <Text style={[styles.emptyText, { color: theme.colors.text }]}>
              No bookmarked articles yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.text + '80' }]}>
              Articles you bookmark will appear here
            </Text>
            <TouchableOpacity
              style={[styles.browseButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Home' } as any)}
            >
              <Text style={styles.browseButtonText}>Browse Articles</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, marginTop: 80 },
  emptyText: { fontSize: 18, fontFamily: FONTS.family.bold, marginTop: 16 },
  emptySubtext: { fontSize: 14, fontFamily: FONTS.family.regular, textAlign: 'center', marginTop: 8, marginBottom: 24 },
  browseButton: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  browseButtonText: { color: 'white', fontSize: 16, fontFamily: FONTS.family.medium },
});

export default BookmarkedArticlesScreen;