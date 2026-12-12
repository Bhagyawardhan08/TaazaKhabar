import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Toast from 'react-native-simple-toast';
import { useTheme } from '../../context/ThemeContext';
import { getBookmarks, removeBookmark, BookmarkArticle } from '../../utils/storage';

const SavedNewsScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const [savedArticles, setSavedArticles] = useState<BookmarkArticle[]>([]);

  const loadSavedArticles = async () => {
    try {
      const items = await getBookmarks();
      setSavedArticles(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error('Failed to load bookmarks:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSavedArticles();
    }, [])
  );

  const handleRemove = async (id: string | number) => {
    await removeBookmark(id);
    setSavedArticles((prev) => prev.filter((item) => String(item.id) !== String(id)));
    Toast.show('Removed from saved', Toast.SHORT);
  };

  if (savedArticles.length === 0) {
    return (
      <SafeAreaView style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Icon name="bookmark-o" size={48} color={colors.border} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Saved Articles</Text>
        <Text style={[styles.emptySubtitle, { color: colors.text }]}>
          Tap "Save" on any article to read it later offline.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={savedArticles}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.card,
              { backgroundColor: colors.card, borderBottomColor: colors.border },
            ]}
            activeOpacity={0.9}
            onPress={() =>
              navigation.navigate('ArticleDetail', {
                articleId: item.id,
                articleUrl: item.url,
              })
            }
          >
            <View style={styles.textContainer}>
              <Text style={[styles.category, { color: colors.primary }]}>
                {(item.category || 'NEWS').toUpperCase()}
              </Text>
              <Text style={[styles.headline, { color: colors.text }]} numberOfLines={3}>
                {item.headline}
              </Text>
              <Text style={[styles.meta, { color: colors.text }]}>
                {item.author} • {item.timeAgo}
              </Text>
            </View>

            <View style={styles.rightSection}>
              <Image
                source={{ uri: item.image || 'https://via.placeholder.com/120x80' }}
                style={styles.thumbnail}
              />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => handleRemove(item.id)}
              >
                <Icon name="trash-o" size={16} color="#cc0000" />
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    opacity: 0.7,
  },
  card: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 0.5,
  },
  textContainer: {
    flex: 1,
    paddingRight: 12,
  },
  category: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headline: {
    fontSize: 15,
    fontWeight: 'bold',
    lineHeight: 20,
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    opacity: 0.7,
  },
  rightSection: {
    width: 110,
    alignItems: 'center',
  },
  thumbnail: {
    width: 110,
    height: 70,
    borderRadius: 6,
    backgroundColor: '#eee',
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  removeText: {
    color: '#cc0000',
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
});

export default SavedNewsScreen;