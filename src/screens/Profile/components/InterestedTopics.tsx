import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import { useTheme } from '../../../context/ThemeContext';

const INTERESTS_STORAGE_KEY = '@user_selected_interests';

const InterestsSelectionScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const interestCategories = [
    {
      title: 'Top Categories',
      interests: ['Politics', 'Technology', 'Sports', 'World'],
      isFeatured: true,
    },
    {
      title: 'Business & Economy',
      interests: ['Business', 'Finance'],
    },
    {
      title: 'Lifestyle & Knowledge',
      interests: ['Entertainment', 'Health', 'Science'],
    },
  ];

  useEffect(() => {
    AsyncStorage.getItem(INTERESTS_STORAGE_KEY)
      .then((saved) => {
        if (saved) setSelectedInterests(JSON.parse(saved));
      })
      .catch(() => {});
  }, []);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  };

  const handleContinue = async () => {
    try {
      await AsyncStorage.setItem(
        INTERESTS_STORAGE_KEY,
        JSON.stringify(selectedInterests)
      );
      Toast.show('Preferences saved!', Toast.SHORT);
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error saving interests:', error);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={[styles.header, { color: colors.text }]}>Select Interests</Text>
        <Text style={[styles.subheader, { color: colors.text }]}>
          Get more recommendations from topics of your interest
        </Text>

        {interestCategories.map((category, index) => (
          <View key={index} style={styles.categoryContainer}>
            {category.title ? (
              <Text style={[styles.categoryTitle, { color: colors.text }]}>
                {category.title}
              </Text>
            ) : null}

            <View style={styles.interestsContainer}>
              {category.interests.map((interest) => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <TouchableOpacity
                    key={interest}
                    style={[
                      styles.interestButton,
                      { backgroundColor: colors.card, borderColor: colors.border },
                      category.isFeatured && { backgroundColor: colors.primary + '22' },
                      isSelected && { backgroundColor: colors.primary },
                    ]}
                    onPress={() => toggleInterest(interest)}
                  >
                    <Text
                      style={[
                        styles.interestText,
                        { color: colors.text },
                        category.isFeatured && { color: colors.primary },
                        isSelected && { color: '#FFFFFF' },
                      ]}
                    >
                      {interest}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {index < interestCategories.length - 1 && (
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.continueButton,
          {
            backgroundColor:
              selectedInterests.length === 0 ? colors.border : colors.primary,
          },
        ]}
        disabled={selectedInterests.length === 0}
        onPress={handleContinue}
      >
        <Text style={styles.continueButtonText}>CONTINUE</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 80,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subheader: {
    fontSize: 14,
    marginBottom: 24,
    opacity: 0.7,
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  interestButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  interestText: {
    fontSize: 14,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  continueButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default InterestsSelectionScreen;