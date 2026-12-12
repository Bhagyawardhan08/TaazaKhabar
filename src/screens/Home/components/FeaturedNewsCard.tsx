import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useTheme } from '../../../context/ThemeContext';

interface FeaturedNewsProps {
  news: {
    id: string;
    title: string;
    isLive?: boolean;
    category: string;
    image: string;
    hasVideo?: boolean;
    videoDuration?: string;
    isHighlighted?: boolean;
  };
  onPress: (id: string) => void;
  onCategoryPress: (category: string) => void;
  onSharePress: (id?: string) => void;
}

const FeaturedNewsCard: React.FC<FeaturedNewsProps> = ({ 
  news, 
  onPress, 
  onCategoryPress, 
  onSharePress 
}) => {
  const theme = useTheme();

  return (
    <TouchableOpacity 
      style={[
        styles.mainNewsItem,
        { 
          borderBottomColor: theme.colors.border,
          backgroundColor: theme.colors.background
        }
      ]} 
      onPress={() => onPress(news.id)}
    >
      {news.isLive && (
        <View style={styles.liveTag}>
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      )}
      
      <Text style={[
        styles.mainNewsTitle, 
        { color: theme.colors.text },
        news.isHighlighted && { color: theme.colors.primary }
      ]}>
        {news.title}
      </Text>
      
      <View style={styles.newsImageContainer}>
        <Image 
          source={{ uri: news.image }}
          style={styles.mainNewsImage}
          resizeMode="cover"
        />
        {news.hasVideo && news.videoDuration && (
          <View style={styles.videoDuration}>
            <Icon name="play" size={12} color="#FFF" />
            <Text style={styles.durationText}>{news.videoDuration}</Text>
          </View>
        )}
      </View>
      
      <View style={styles.newsFooter}>
        <TouchableOpacity 
          style={styles.categoryLabel}
          onPress={() => onCategoryPress(news.category)}
        >
          <Text style={[styles.categoryLabelText, { color: theme.colors.text }]}>
            {news.category}
          </Text>
          <Icon name="chevron-right" size={12} color={theme.colors.text} />
        </TouchableOpacity>
        
        <View style={styles.shareActions}>
          <TouchableOpacity 
            style={styles.shareButton}
            onPress={() => onSharePress(news.id)}
          >
            <Icon name="share-alt" size={16} color={theme.colors.text} />
            <Text style={[styles.shareText, { color: theme.colors.text }]}>Share</Text>
          </TouchableOpacity>
          
          <TouchableOpacity>
            <Icon name="ellipsis-v" size={16} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  mainNewsItem: {
    padding: 12,
    borderBottomWidth: 8,
  },
  liveTag: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  liveText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  mainNewsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 22,
  },
  newsImageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  mainNewsImage: {
    width: '100%',
    height: 180,
    borderRadius: 4,
  },
  videoDuration: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: {
    color: 'white',
    fontSize: 10,
    marginLeft: 3,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  categoryLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryLabelText: {
    fontSize: 12,
    marginRight: 2,
  },
  shareActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  shareText: {
    fontSize: 12,
    marginLeft: 5,
  },
});

export default FeaturedNewsCard;