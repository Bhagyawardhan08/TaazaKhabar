import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../../context/ThemeContext';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQS = [
  {
    question: 'How do I customize my news feed?',
    answer: 'Go to Settings > Preferences to choose your favorite topics and sources.',
  },
  {
    question: 'Can I save articles to read later?',
    answer: 'Yes! Tap the bookmark icon on any article to save it to your reading list.',
  },
  {
    question: 'How often is the news updated?',
    answer: 'We update news in real-time, so you always have the latest information.',
  },
  {
    question: 'Is there a dark mode?',
    answer: 'Yes, you can enable dark mode from the app settings.',
  },
];

const FAQs = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const { colors } = useTheme();

  const toggle = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(index === expandedIndex ? null : index);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.text }]}>Frequently Asked Questions</Text>
      {FAQS.map((faq, index) => (
        <View key={index} style={[styles.faqItem, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => toggle(index)} activeOpacity={0.7}>
            <Text style={[styles.question, { color: colors.primary }]}>{faq.question}</Text>
          </TouchableOpacity>
          {expandedIndex === index && (
            <Text style={[styles.answer, { color: colors.text }]}>{faq.answer}</Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  faqItem: {
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
  },
  answer: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default FAQs;
