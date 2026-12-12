import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { FONTS } from '../../../utils/theme';

const Advertisement = ({ 
  imageSource, 
  label = "ADVERTISEMENT",
  style,
  imageStyle
}: { imageSource: string | number; label: string; style: object; imageStyle: object; }) => {
  // Check if imageSource is a URI or a local require
  const isUri = typeof imageSource === 'string';
  
  return (
    <View style={[styles.advertisementContainer, style]}>
      <Image
        source={isUri ? { uri: imageSource } : imageSource}
        style={[styles.advertisementImage, imageStyle]}
        resizeMode="cover"
      />
      <Text style={styles.advertisementLabel}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  advertisementContainer: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 16,
  },
  advertisementImage: {
    width: '90%',
    height: 150,
    borderRadius: 4,
    backgroundColor: '#f0f0f0', // Placeholder color while loading
  },
  advertisementLabel: {
    fontFamily: FONTS.family.regular,
    fontSize: FONTS.size.xs,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
});

export default Advertisement;