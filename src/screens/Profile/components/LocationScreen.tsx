import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import { useTheme } from '../../../context/ThemeContext';
import locationData from '../../../data/locations.json';

interface StateItem {
  id: number;
  name: string;
  cities?: string[];
}

const LOCATION_STORAGE_KEY = '@user_selected_state';

const StateSelectionScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [states, setStates] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const init = async () => {
      try {
        const savedState = await AsyncStorage.getItem(LOCATION_STORAGE_KEY);
        if (savedState) setSelectedState(savedState);

        const statesFromJson = Array.isArray(locationData)
          ? locationData.map((item: StateItem) => item.name)
          : [];
        setStates(statesFromJson);
      } catch (error) {
        console.error('Error loading location data:', error);
        setStates([
          'Rajasthan',
          'Maharashtra',
          'Gujarat',
          'Madhya Pradesh',
          'Uttar Pradesh',
          'New Delhi',
          'Karnataka',
          'West Bengal',
        ]);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const handleNext = async (): Promise<void> => {
    if (!selectedState) return;
    try {
      await AsyncStorage.setItem(LOCATION_STORAGE_KEY, selectedState);
      Toast.show(`Location set to ${selectedState}`, Toast.SHORT);
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error saving state:', error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading states...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.text }]}>Select State</Text>

      <ScrollView>
        <View style={styles.statesContainer}>
          {states.map((state, index) => {
            const isSelected = selectedState === state;
            return (
              <TouchableOpacity
                key={`${state}-${index}`}
                style={[
                  styles.stateButton,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  isSelected && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setSelectedState(state)}
              >
                <Text
                  style={[
                    styles.stateText,
                    { color: colors.text },
                    isSelected && styles.selectedStateText,
                  ]}
                >
                  {state}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.nextButton,
          { backgroundColor: selectedState ? colors.primary : colors.border },
        ]}
        disabled={!selectedState}
        onPress={handleNext}
      >
        <Text style={styles.nextButtonText}>SAVE LOCATION</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  statesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  stateButton: {
    width: '48%',
    paddingVertical: 15,
    marginBottom: 15,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateText: {
    fontSize: 16,
  },
  selectedStateText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  nextButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
});

export default StateSelectionScreen;