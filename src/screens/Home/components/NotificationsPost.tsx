import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Modal,
  Share,
} from 'react-native';
import { RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../../navigation/types';
import { ScaledSheet, scale, verticalScale, moderateScale } from 'react-native-size-matters';
import Icon from 'react-native-vector-icons/Ionicons';
import { FONTS } from '../../../utils/theme';
import { addBookmark, removeBookmark, isBookmarked } from '../../../utils/storage';
import { useTheme } from '../../../context/ThemeContext';
import { apiService } from '../../../services/apiService';

type NotificationsPostProps = {
  route: RouteProp<RootStackParamList, 'Notifee'>;
};

const NotificationsPost: React.FC<NotificationsPostProps> = ({ route }) => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const post = route.params?.post;
  const [bookmarked, setBookmarked] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [relatedArticles, setRelatedArticles] = useState<any[]>([]);

  useEffect(() => {
    const checkBookmarkStatus = async () => {
      if (post?.id) {
        const bookmarkStatus = await isBookmarked(post.id);
        setBookmarked(bookmarkStatus);
      }
    };
    checkBookmarkStatus();

    apiService.getRelatedArticles().then((res) => {
      if (res?.articles) setRelatedArticles(res.articles);
    });
  }, [post]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleShare = async () => {
    if (!post) return;
    try {
      await Share.share({
        message: `Check out this article on TaazaKhabar: ${post.headline || post.title}`,
        url: post.image ? post.image : undefined,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const toggleBookmark = async () => {
    if (!post?.id) return;
    if (bookmarked) {
      await removeBookmark(post.id);
    } else {
      await addBookmark({
        ...post,
        id: post.id.toString(),
        category: post.category || 'NEWS',
      });
    }
    setBookmarked(!bookmarked);
    setMenuVisible(false);
  };

  if (!post) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.errorText, { color: theme.colors.primary }]}>
          No post data available.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />

      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
            <Icon name="share-social-outline" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)} style={styles.actionButton}>
            <Icon name="ellipsis-vertical" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{ backgroundColor: theme.colors.background }}>
        <View style={styles.metaInfo}>
          <Text style={[styles.category, { color: theme.colors.primary }]}>
            {post.category || 'NEWS'}
          </Text>
          <Text style={[styles.readTime, { color: theme.colors.text }]}>2 Mins Read</Text>
        </View>

        <Text style={[styles.headline, { color: theme.colors.text }]}>
          {post.headline || post.title}
        </Text>

        <Text style={[styles.subheadline, { color: theme.colors.text }]}>
          {post.subheadline || `Posted by ${post.author || 'TaazaKhabar Desk'}`}
        </Text>

        {post.image ? (
          <>
            <Image source={{ uri: post.image }} style={styles.mainImage} resizeMode="cover" />
            <Text style={[styles.imageCaption, { color: theme.colors.text }]}>
              {post.imageCaption || `Source: ${post.source || 'TaazaKhabar'}`}
            </Text>
          </>
        ) : null}

        <Text style={[styles.articleContent, { color: theme.colors.text }]}>
          {post.content || post.description || 'No content available.'}
        </Text>

        {relatedArticles.length > 0 && (
          <View style={[styles.moreNewsSection, { borderTopColor: theme.colors.border }]}>
            <Text style={[styles.moreNewsTitle, { color: theme.colors.primary }]}>
              More News For You
            </Text>

            {relatedArticles.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() =>
                  navigation.navigate('ArticleDetail', {
                    articleId: item.id,
                    articleUrl: item.url,
                  })
                }
                style={[styles.recommendedArticle, { borderBottomColor: theme.colors.border }]}
              >
                <Image source={{ uri: item.image }} style={styles.recommendedImage} />
                <View style={styles.recommendedContent}>
                  <Text style={[styles.recommendedCategory, { color: theme.colors.primary }]}>
                    {item.category}
                  </Text>
                  <Text style={[styles.recommendedHeadline, { color: theme.colors.text }]} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={[styles.recommendedTime, { color: theme.colors.text }]}>
                    {item.date}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View
            style={[
              styles.menuContainer,
              {
                position: 'absolute',
                top: 50,
                right: 16,
                backgroundColor: theme.colors.card,
              },
            ]}
          >
            <TouchableOpacity style={styles.menuItem} onPress={toggleBookmark}>
              <Icon
                name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={bookmarked ? '#FFD700' : theme.colors.text}
              />
              <Text style={[styles.menuText, { color: theme.colors.text }]}>
                {bookmarked ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={handleShare}>
              <Icon name="arrow-forward-outline" size={20} color={theme.colors.text} />
              <Text style={[styles.menuText, { color: theme.colors.text }]}>Share</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = ScaledSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
  },
  backButton: { padding: moderateScale(8) },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  actionButton: { padding: moderateScale(8), marginLeft: scale(16) },
  metaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(4),
  },
  category: {
    fontFamily: FONTS.family.bold,
    fontSize: scale(14),
    textTransform: 'uppercase',
  },
  readTime: { fontFamily: FONTS.family.regular, fontSize: scale(14) },
  headline: {
    fontFamily: FONTS.family.bold,
    fontSize: scale(20),
    lineHeight: verticalScale(28),
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(8),
  },
  subheadline: {
    fontFamily: FONTS.family.regular,
    fontSize: scale(14),
    lineHeight: verticalScale(22),
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(12),
  },
  mainImage: { width: '100%', height: verticalScale(240) },
  imageCaption: {
    fontFamily: FONTS.family.regular,
    fontSize: scale(12),
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(16),
  },
  articleContent: {
    fontFamily: FONTS.family.regular,
    fontSize: scale(16),
    lineHeight: verticalScale(24),
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(16),
  },
  moreNewsSection: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(30),
    borderTopWidth: 1,
  },
  moreNewsTitle: {
    fontFamily: FONTS.family.bold,
    fontSize: scale(18),
    marginBottom: verticalScale(16),
  },
  recommendedArticle: {
    flexDirection: 'row',
    marginBottom: verticalScale(16),
    borderBottomWidth: 1,
    paddingBottom: verticalScale(16),
  },
  recommendedImage: {
    width: scale(100),
    height: verticalScale(70),
    borderRadius: moderateScale(4),
  },
  recommendedContent: { flex: 1, marginLeft: scale(12) },
  recommendedCategory: {
    fontFamily: FONTS.family.bold,
    fontSize: scale(12),
    textTransform: 'uppercase',
  },
  recommendedHeadline: {
    fontFamily: FONTS.family.bold,
    fontSize: scale(14),
    marginTop: verticalScale(4),
  },
  recommendedTime: {
    fontFamily: FONTS.family.regular,
    fontSize: scale(12),
    marginTop: verticalScale(4),
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  menuContainer: {
    borderRadius: moderateScale(8),
    width: scale(150),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(16),
  },
  menuText: {
    fontFamily: FONTS.family.regular,
    fontSize: scale(14),
    marginLeft: scale(12),
  },
  errorText: {
    fontSize: scale(18),
    textAlign: 'center',
    padding: moderateScale(20),
    fontFamily: FONTS.family.medium,
  },
});

export default NotificationsPost;