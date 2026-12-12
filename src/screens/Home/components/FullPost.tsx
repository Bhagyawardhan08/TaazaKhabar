import React, { useEffect, useState, useRef } from "react";
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Share, 
  Alert, 
  Linking,
  StatusBar,
  SafeAreaView 
} from "react-native";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import { HomeStackParamList } from "../../../navigation/types";
import Icon from "react-native-vector-icons/FontAwesome";
import { useTheme } from "../../../context/ThemeContext";
import Tts from "react-native-tts";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from 'react-native-simple-toast';
import { FONTS } from '../../../utils/theme';

type FullPostRouteProp = RouteProp<HomeStackParamList, "FullPost">;

interface NewsItem {
  id: number;
  title: string;
  content: string;
  image: string;
  date: string;
  source: string;
  categories?: string;
  description?: string;
  references?: {
    title: string;
    url: string;
    image: string;
    contentSnippet: string;
  }[];
}

const FullPost = () => {
  const route = useRoute<FullPostRouteProp>();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [bookmark, setBookmark] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sentences, setSentences] = useState<string[]>([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const post: NewsItem | undefined = route.params?.post;

  // Check if post is bookmarked
  const checkBookmark = async (newsId: string) => {
    await AsyncStorage.getItem("bookmarks").then((token) => {
      if (token === null) {
        setBookmark(false);
      } else {
        const res = JSON.parse(token);
        setBookmark(res.includes(newsId));
      }
    });
  };

  // Toggle bookmark
  const toggleBookmark = async () => {
    if (!post) return;
    
    if (bookmark) {
      // Remove bookmark
      await AsyncStorage.getItem("bookmarks").then((token) => {
        if (token !== null) {
          const res = JSON.parse(token);
          const filteredBookmarks = res.filter((id: string) => id !== post.id.toString());
          AsyncStorage.setItem("bookmarks", JSON.stringify(filteredBookmarks));
          Toast.show(`Removed ${post.title || 'News Item'}!`, Toast.SHORT);
          setBookmark(false);
        }
      });
    } else {
      // Add bookmark
      await AsyncStorage.getItem("bookmarks").then((token) => {
        if (token === null) {
          const bookmarks = [post.id.toString()];
          AsyncStorage.setItem("bookmarks", JSON.stringify(bookmarks));
          Toast.show(`Saved ${post.title || 'News Item'}!`, Toast.SHORT);
          setBookmark(true);
        } else {
          const res = JSON.parse(token);
          if (!res.includes(post.id.toString())) {
            res.push(post.id.toString());
            AsyncStorage.setItem("bookmarks", JSON.stringify(res));
            Toast.show(`Saved ${post.title || 'News Item'}!`, Toast.SHORT);
            setBookmark(true);
          }
        }
      });
    }
  };

  useEffect(() => {
    if (post) {
      checkBookmark(post.id.toString());
      const splitTextIntoSentences = (text: string) => {
        const sentences = text.split(". ");
        setSentences(sentences);
      };
      splitTextIntoSentences(`${post.title}. ${post.content}`);
    }
    
    // Initialize TTS
    Tts.setDefaultLanguage('en-US');
    Tts.setDefaultRate(0.5);
    
    // Setup TTS listeners
    Tts.addEventListener('tts-finish', () => setIsSpeaking(false));
    Tts.addEventListener('tts-cancel', () => setIsSpeaking(false));
    
    return () => {
      Tts.stop();
      Tts.removeAllListeners('tts-finish');
      Tts.removeAllListeners('tts-cancel');
    };
  }, [post]);
  
  const handleTextToSpeech = async () => {
    if (isSpeaking) {
      setIsSpeaking(false);
      Tts.stop();
    } else {
      setIsSpeaking(true);
      speakNextSentence();
    }
  };

  const speakNextSentence = async () => {
    if (currentSentenceIndex >= sentences.length) {
      setIsSpeaking(false);
      return;
    }

    const sentence = sentences[currentSentenceIndex];
    await Tts.speak(sentence);
    setCurrentSentenceIndex(currentSentenceIndex + 1);

    if (isSpeaking) {
      setTimeout(speakNextSentence, 800); // Delay between sentences
    }
  };

  const handleShare = async () => {
    if (!post) return;
    
    try {
      await Share.share({
        message: `Check out this article: ${post.title}`,
        url: `https://news.app/article/${post.id}`,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to share the post");
    }
  };

  // Share to WhatsApp specifically
  const shareToWhatsApp = () => {
    if (!post) return;
    
    const message = `Check out this news article: ${post.title}\n${post.image}`;
    const whatsappURL = `whatsapp://send?text=${encodeURIComponent(message)}`;
    Linking.openURL(whatsappURL).catch((error) => {
      console.log('Error opening WhatsApp:', error);
    });
  };

  const handleBack = () => {
    Tts.stop();
    navigation.goBack();
  };

  if (!post) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.card }]}>
        <Text style={[styles.noArticlesText, { color: colors.text }]}>Post not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.background === '#FFFFFF' ? "dark-content" : "light-content"} />
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={shareToWhatsApp} style={styles.actionButton}>
            <Icon name="whatsapp" size={24} color="#25D366" />
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleBookmark} style={styles.actionButton}>
            <Icon name={bookmark ? "bookmark" : "bookmark-o"} size={24} color={bookmark ? colors.border : colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
            <Icon name="share-alt" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView 
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{flexGrow: 1}}
      >
        {/* Category and Date */}
        <View style={styles.metaInfo}>
          <View style={styles.categoryTimeContainer}>
            <Text style={[styles.category, { color: colors.primary }]}>{post.categories?.toUpperCase() || "NEWS"}</Text>
            <Text style={[styles.timeAgo, { color: colors.text }]}>{post.date || "Today"}</Text>
          </View>
          <Text style={[styles.readTime, { color: colors.text }]}>2 Mins Read</Text>
        </View>
        
        {/* Article Title */}
        <Text style={[styles.headline, { color: colors.text }]}>{post.title}</Text>
        
        {/* Article Description if available */}
        {post.description && (
          <Text style={[styles.subheadline, { color: colors.text }]}>{post.description}</Text>
        )}
        
        {/* Listen to Article Button */}
        <TouchableOpacity 
          style={styles.listenButton} 
          onPress={handleTextToSpeech}
          activeOpacity={0.7}
        >
          <Icon 
            name={isSpeaking ? "pause-circle-o" : "play-circle-o"} 
            size={24} 
            color={colors.text} 
          />
          <Text style={[styles.listenText, { color: colors.text}]}>
            {isSpeaking ? "Pause article" : "Listen to article"}
          </Text>
        </TouchableOpacity>
        
        {/* Main Image */}
        {post.image && (
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: post.image }} 
              style={styles.mainImage}
              resizeMode="cover"
            />
            <Text style={[styles.imageCaption, { color: colors.text }]}>
              Source: {post.source}
            </Text>
          </View>
        )}
        
        {/* Article Content */}
        <Text style={[styles.articleContent, { color: colors.text }]}>
          {post.content}
        </Text>
        
        {/* References Section */}
        {post.references && post.references.length > 0 && (
          <View style={[styles.referencesSection, { borderTopColor: colors.border }]}>
            <Text style={[styles.referencesTitle, { color: colors.primary }]}>References</Text>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.referencesScroll}>
              {post.references.map((reference, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.referenceCard, { borderColor: colors.border, backgroundColor: colors.card }]}
                  onPress={() => Linking.openURL(reference.url)}
                  activeOpacity={0.8}
                >
                  <View style={styles.referenceContent}>
                    <View style={styles.referenceHeader}>
                      <Image
                        source={{ uri: reference.image }}
                        style={styles.referenceSourceImage}
                      />
                      <Text style={[styles.referenceSourceName, { color: colors.primary }]}>
                        {post.source}
                      </Text>
                    </View>
                    <Text style={[styles.referenceTitle, { color: colors.text }]} numberOfLines={2}>{reference.title}</Text>
                    <Text style={[styles.referenceSnippet, { color: colors.text}]} numberOfLines={3}>
                      {reference.contentSnippet}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 16,
  },
  // Category with timeAgo styles
  metaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  categoryTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  category: {
    fontFamily: FONTS.family.bold,
    fontSize: FONTS.size.sm,
    textTransform: 'uppercase',
  },
  timeAgo: {
    fontFamily: FONTS.family.light,
    fontSize: FONTS.size.sm,
    marginLeft: 8,
  },
  readTime: {
    fontFamily: FONTS.family.regular,
    fontSize: FONTS.size.md,
  },
  headline: {
    fontFamily: FONTS.family.bold,
    fontSize: FONTS.size.xl,
    lineHeight: FONTS.lineHeight?.xl || 28, 
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  subheadline: {
    fontFamily: FONTS.family.regular,
    fontSize: FONTS.size.md,
    lineHeight: FONTS.lineHeight?.md || 22,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  listenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  listenText: {
    fontFamily: FONTS.family.regular,
    fontSize: FONTS.size.md,
    marginLeft: 8,
  },
  imageContainer: {
    width: '100%',
  },
  mainImage: {
    width: '100%',
    height: 240,
  },
  imageCaption: {
    fontFamily: FONTS.family.regular,
    fontSize: FONTS.size.xs,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  articleContent: {
    fontFamily: FONTS.family.regular,
    fontSize: FONTS.size.md,
    lineHeight: FONTS.lineHeight?.md ? FONTS.lineHeight.md + 2 : 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  // References section
  referencesSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
  },
  referencesTitle: {
    fontFamily: FONTS.family.bold,
    fontSize: FONTS.size.lg,
    marginBottom: 16,
  },
  referencesScroll: {
    marginBottom: 16,
  },
  referenceCard: {
    marginRight: 16,
    width: 240,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  referenceContent: {
    padding: 12,
  },
  referenceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  referenceSourceImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  referenceSourceName: {
    fontFamily: FONTS.family.medium || FONTS.family.regular,
    fontSize: 14,
  },
  referenceTitle: {
    fontFamily: FONTS.family.bold,
    fontSize: 14,
    marginBottom: 6,
  },
  referenceSnippet: {
    fontFamily: FONTS.family.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  noArticlesText: {
    fontFamily: FONTS.family.medium || FONTS.family.regular,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
});

export default FullPost;