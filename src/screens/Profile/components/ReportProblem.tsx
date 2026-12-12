import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  SafeAreaView,
  Image,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../../context/ThemeContext';

const SUPPORT_EMAIL = 'bs738414@gmail.com';

const ReportProblemScreen = () => {
  const { colors } = useTheme();

  const handleReport = () => {
    const subject = encodeURIComponent('Issue Report - TaazaKhabar App');
    const body = encodeURIComponent('Please describe the issue you faced:\n\n');
    const url = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert('Error', 'No mail app found on this device.');
        }
      })
      .catch((err) => console.error('An error occurred', err));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Image
          source={{ uri: 'https://cdn.pixabay.com/photo/2013/07/12/15/55/notes-150587_1280.png' }}
          style={styles.image}
        />

        <Text style={[styles.header, { color: colors.primary }]}>Need Help?</Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.primary }]}>Report a Problem</Text>
          <Text style={[styles.description, { color: colors.text }]}>
            Facing issues with the app? Tap below to send us an email. We’ll look into it ASAP.
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleReport}
          >
            <Text style={styles.buttonText}>Send Email</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.footer, { color: colors.text }]}>
          We appreciate your feedback ❤️
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
  },
  image: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  header: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 25,
    textAlign: 'center',
  },
  card: {
    borderRadius: 12,
    padding: 25,
    width: '100%',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
    borderWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 15,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 25,
    textAlign: 'center',
  },
  button: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 14,
    opacity: 0.7,
  },
});

export default ReportProblemScreen;