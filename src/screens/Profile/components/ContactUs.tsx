import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  SafeAreaView,
  ScrollView,
  Image,
} from 'react-native';
import { useTheme } from '../../../context/ThemeContext';

const SUPPORT_EMAIL = 'bs738414@gmail.com';

const ContactUsScreen = () => {
  const { colors } = useTheme();

  const handleSendEmail = () => {
    const subject = encodeURIComponent('Contact - TaazaKhabar App');
    const body = encodeURIComponent('Hello TaazaKhabar team,\n\n');
    const url = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('Error', 'No mail app found on this device.')
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Image
          source={{ uri: 'https://cdn.pixabay.com/photo/2013/07/12/15/55/notes-150587_1280.png' }}
          style={styles.image}
        />

        <Text style={[styles.title, { color: colors.primary }]}>Contact Us</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          We'd love to hear from you. Reach out to us anytime!
        </Text>

        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.primary }]}>Email:</Text>
          <Text style={[styles.value, { color: colors.text }]}>{SUPPORT_EMAIL}</Text>

          <Text style={[styles.label, { color: colors.primary }]}>Phone:</Text>
          <Text style={[styles.value, { color: colors.text }]}>+91 98765 43210</Text>

          <Text style={[styles.label, { color: colors.primary }]}>Address:</Text>
          <Text style={[styles.value, { color: colors.text }]}>
            Vasai West, Mumbai Metropolitan Region, Maharashtra, India
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={handleSendEmail}
        >
          <Text style={styles.buttonText}>Send Email</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  image: {
    width: 100,
    height: 100,
    marginBottom: 15,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 25,
    textAlign: 'center',
  },
  infoBox: {
    width: '100%',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 30,
  },
  label: {
    fontWeight: '600',
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    marginBottom: 5,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ContactUsScreen;