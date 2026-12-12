import React from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { SPACING, FONT_SIZE } from '../../../utils/layout';
import { hp, wp } from '../../../utils/responsive';

interface NavigationTabsProps {
  tabs: string[];
  activeTab: number;
  onTabPress: (index: number) => void;
  isLoading?: boolean;
}

const NavigationTabs: React.FC<NavigationTabsProps> = ({
  tabs = ['All'],
  activeTab = 0,
  onTabPress = () => {},
  isLoading = false,
}) => {
  const theme = useTheme();

  if (isLoading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map((tab, index) => {
          const isActive = index === activeTab;
          return (
            <TouchableOpacity
              key={`${tab}-${index}`}
              activeOpacity={0.7}
              onPress={() => onTabPress(index)}
              style={styles.tabButton}
            >
              <View
                style={[
                  styles.tabContent,
                  isActive && [
                    styles.activeTab,
                    { borderBottomColor: theme.colors.primary },
                  ],
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: isActive
                        ? theme.colors.primary
                        : theme.colors.text,
                    },
                  ]}
                >
                  {tab}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingVertical: hp(8),
  },
  loadingContainer: {
    paddingVertical: hp(8),
    justifyContent: 'center',
    alignItems: 'center',
    height: hp(40),
  },
  scrollContent: {
    paddingHorizontal: SPACING.screenPadding,
  },
  tabButton: {
    marginRight: wp(20),
  },
  tabContent: {
    paddingBottom: hp(5),
  },
  activeTab: {
    borderBottomWidth: 2,
    paddingBottom: hp(3),
  },
  tabText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});

export default NavigationTabs;