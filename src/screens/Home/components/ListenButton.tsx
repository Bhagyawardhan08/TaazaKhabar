import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Tts from 'react-native-tts';

interface ListenButtonProps {
  articleText: string;
  FONTS: {
    family?: {
      regular?: string;
    };
    size?: {
      md?: number;
    };
  };
}

const ListenButton: React.FC<ListenButtonProps> = ({ articleText, FONTS }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  
  useEffect(() => {
    // Initialize TTS
    Tts.setDefaultLanguage('en-US');
    Tts.setDefaultRate(0.5);
    
    // Set up TTS event listeners
    Tts.addEventListener('tts-finish', () => setIsPlaying(false));
    Tts.addEventListener('tts-cancel', () => setIsPlaying(false));
    
    // Cleanup listeners on unmount
    return () => {
      Tts.removeAllListeners('tts-finish');
      Tts.removeAllListeners('tts-cancel');
      Tts.stop();
    };
  }, []);
  
  const toggleListen = () => {
    if (isPlaying) {
      Tts.stop();
      setIsPlaying(false);
    } else {
      Tts.speak(articleText);
      setIsPlaying(true);
    }
  };
  
  return (
    <TouchableOpacity 
      style={styles.listenButton} 
      onPress={toggleListen}
      activeOpacity={0.7}
    >
      <Icon 
        name={isPlaying ? "pause-circle-outline" : "play-circle-outline"} 
        size={24} 
        color="#333" 
      />
      <Text style={[styles.listenText, { 
        fontFamily: FONTS?.family?.regular || 'System', 
        fontSize: FONTS?.size?.md || 16 
      }]}>
        {isPlaying ? "Pause article" : "Listen to article"}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  listenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  listenText: {
    color: '#333',
    marginLeft: 8,
  },
});

export default ListenButton;