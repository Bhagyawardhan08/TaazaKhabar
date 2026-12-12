import React, { useState, useEffect } from 'react';
import { View, Switch, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../../context/ThemeContext';

const SETTINGS_KEY = '@taazakhabar_notification_settings';

const NotificationSettingsScreen = () => {
  const { colors } = useTheme();
  const [settings, setSettings] = useState({
    notificationsEnabled: true,
    emailNotifications: false,
    pushNotifications: true,
    soundEnabled: true,
    vibrationEnabled: false,
  });

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY).then((saved) => {
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    });
  }, []);

  const updateSetting = async (key: keyof typeof settings, value: boolean) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  };

const trackColor = { false: '#767577', true: colors.primary };  const getThumbColor = (isOn: boolean) => (isOn ? colors.primary : colors.text);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.text }]}>Notification Settings</Text>

      <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
        <Text style={[styles.settingText, { color: colors.text }]}>Enable Notifications</Text>
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={(val) => updateSetting('notificationsEnabled', val)}
          trackColor={trackColor}
          thumbColor={getThumbColor(settings.notificationsEnabled)}
        />
      </View>

      <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
        <Text style={[styles.settingText, { color: colors.text }]}>Email Notifications</Text>
        <Switch
          value={settings.emailNotifications && settings.notificationsEnabled}
          onValueChange={(val) => updateSetting('emailNotifications', val)}
          disabled={!settings.notificationsEnabled}
          trackColor={trackColor}
          thumbColor={getThumbColor(settings.emailNotifications && settings.notificationsEnabled)}
        />
      </View>

      <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
        <Text style={[styles.settingText, { color: colors.text }]}>Push Notifications</Text>
        <Switch
          value={settings.pushNotifications && settings.notificationsEnabled}
          onValueChange={(val) => updateSetting('pushNotifications', val)}
          disabled={!settings.notificationsEnabled}
          trackColor={trackColor}
          thumbColor={getThumbColor(settings.pushNotifications && settings.notificationsEnabled)}
        />
      </View>

      <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
        <Text style={[styles.settingText, { color: colors.text }]}>Notification Sound</Text>
        <Switch
          value={settings.soundEnabled && settings.notificationsEnabled}
          onValueChange={(val) => updateSetting('soundEnabled', val)}
          disabled={!settings.notificationsEnabled}
          trackColor={trackColor}
          thumbColor={getThumbColor(settings.soundEnabled && settings.notificationsEnabled)}
        />
      </View>

      <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
        <Text style={[styles.settingText, { color: colors.text }]}>Vibration</Text>
        <Switch
          value={settings.vibrationEnabled && settings.notificationsEnabled}
          onValueChange={(val) => updateSetting('vibrationEnabled', val)}
          disabled={!settings.notificationsEnabled}
          trackColor={trackColor}
          thumbColor={getThumbColor(settings.vibrationEnabled && settings.notificationsEnabled)}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  settingText: {
    fontSize: 18,
  },
});

export default NotificationSettingsScreen;