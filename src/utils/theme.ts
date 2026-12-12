// // =====================
// // 1. Color System (with TypeScript types)
// // =====================
// type ColorPalette = {
//   primary: string;
//   secondary: string;
//   accent: string;
//   success: string;
//   warning: string;
//   error: string;
//   background: {
//     light: string;
//     dark: string;
//   };
//   text: {
//     primary: string;
//     secondary: string;
//     tertiary: string;
//     light: string;
//   };
//   card: string;
//   border: string;
//   tabBar: string;
//   tabIconActive: string;
//   tabIconInactive: string;
//   videoBackground: string;
//   videoControlsBackground: string;
//   videoProgressBar: string;
//   videoProgress: string;
//   whatsapp: string;
//   facebook: string;
//   twitter: string;
//   black: string;
//   white: string;
//   transparent: string;
//   overlay: string;
// };

// export const COLORS: ColorPalette = {
//   primary: '#FF5722',
//   secondary: '#2196F3',
//   accent: '#FFC107',
//   success: '#4CAF50',
//   warning: '#FF9800',
//   error: '#9c0000',
//   background: {
//     light: ' #F8F8F8',
//     dark: ' #121212',
//   },
//   text: {
//     primary: ' #212121',
//     secondary: ' #757575',
//     tertiary: ' #9E9E9E',
//     light: ' #FFFFFF',
//   },
//   card: '#FFFFFF',
//   border: '#E0E0E0',
//   tabBar: '#FFFFFF',
//   tabIconActive: '#FF5722',
//   tabIconInactive: '#757575',
//   videoBackground: '#000000',
//   videoControlsBackground: 'rgba(0,0,0,0.5)',
//   videoProgressBar: '#E0E0E0',
//   videoProgress: '#FF5722',
//   whatsapp: '#25D366',
//   facebook: '#1877F2',
//   twitter: '#1DA1F2',
//   black: '#000000',
//   white: '#FFFFFF',
//   transparent: 'transparent',
//   overlay: 'rgba(0,0,0,0.5)',
// };

// // =====================
// // 2. Typography System
// // =====================
// type FontSizes = {
//   xs: number;
//   sm: number;
//   md: number;
//   lg: number;
//   xl: number;
//   xxl: number;
//   xxxl: number;
// };

// type LineHeights = {
//   xs: number;
//   sm: number;
//   md: number;
//   lg: number;
//   xl: number;
//   xxl: number;
// };

// type FontFamily = {
//   regular: string;
//   medium: string;
//   bold: string;
//   light: string;
// };
// export const FONTS = {
//   family: {
//     regular: 'times new roman',
//     medium: 'times new roman',
//     bold: 'times new roman bold',
//     light: 'times new roman',
// } as FontFamily,
//   size: {
//     xs: 12,   // For captions, read time, recommended time
//     sm: 14,   // For category labels, recommended headlines, author, date
//     md: 16,   // For body text, listen button text
//     lg: 20,   // For subheadings, more news title
//     xl: 24,   // Not used in this layout but keeping for scalability
//     xxl: 32,  // For headlines
//     xxxl: 36, // For larger headings if needed
//   } as FontSizes,
//   lineHeight: {
//     xs: 16,   // For captions, read time
//     sm: 18,   // For category labels
//     md: 22,   // For body text
//     lg: 26,   // For subheadings
//     xl: 30,   // Not used
//     xxl: 38,  // For headlines
//   } as LineHeights,

// };

// // =====================
// // 3. Spacing & Sizing
// // =====================
// type Radius = {
//   xs: number;
//   sm: number;
//   md: number;
//   lg: number;
//   xl: number;
//   circle: number;
// };

// type IconSizes = {
//   small: number;
//   medium: number;
//   large: number;
// };

// type ScreenDimensions = {
//   padding: number;
// };

// export const SIZES = {
//   base: 8,
//   small: 12,
//   medium: 16,
//   large: 24,
//   extraLarge: 32,
//   radius: {
//     xs: 4,
//     sm: 8,
//     md: 12,
//     lg: 16,
//     xl: 24,
//     circle: 9999,
//   } as Radius,
//   icon: {
//     small: 16,
//     medium: 24,
//     large: 32,
//   } as IconSizes,
//   screen: {
//     padding: 16,
//   } as ScreenDimensions,
//   cardPadding: 16,
//   headerHeight: 56,
//   tabBarHeight: 60,
// };

// // =====================
// // 4. Shadows
// // =====================
// type ShadowStyle = {
//   shadowColor: string;
//   shadowOffset: { width: number; height: number };
//   shadowOpacity: number;
//   shadowRadius: number;
//   elevation: number;
// };

// export const SHADOWS = {
//   small: {
//     shadowColor: COLORS.black,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 2,
//   } as ShadowStyle,
//   medium: {
//     shadowColor: COLORS.black,
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.2,
//     shadowRadius: 6,
//     elevation: 4,
//   } as ShadowStyle,
//   large: {
//     shadowColor: COLORS.black,
//     shadowOffset: { width: 0, height: 5 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 8,
//   } as ShadowStyle,
// };

// // =====================
// // 5. Common Styles
// // =====================
// type CommonStyles = {
//   container: {
//     flex: number;
//     backgroundColor: string;
//   };
//   section: {
//     paddingHorizontal: number;
//     paddingVertical: number;
//   };
//   row: {
//     flexDirection: 'row';
//     alignItems: 'center';
//   };
//   center: {
//     justifyContent: 'center';
//     alignItems: 'center';
//   };
//   card: {
//     backgroundColor: string;
//     borderRadius: number;
//     padding: number;
//   } & ShadowStyle;
// };

// export const COMMON_STYLES: CommonStyles = {
//   container: {
//     flex: 1,
//     backgroundColor: COLORS.background.light,
//   },
//   section: {
//     paddingHorizontal: SIZES.screen.padding,
//     paddingVertical: SIZES.medium,
//   },
//   row: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   center: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   card: {
//     backgroundColor: COLORS.card,
//     borderRadius: SIZES.radius.md,
//     padding: SIZES.cardPadding,
//     ...SHADOWS.small,
//   },
// };

// theme.ts
// =====================
// 1. Color System (with TypeScript types)
// =====================
type ColorPalette = {
  primary: string;
  secondary: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  background: {
    light: string;
    dark: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    light: string;
  };
  card: string;
  border: string;
  tabBar: string;
  tabIconActive: string;
  tabIconInactive: string;
  videoBackground: string;
  videoControlsBackground: string;
  videoProgressBar: string;
  videoProgress: string;
  whatsapp: string;
  facebook: string;
  twitter: string;
  black: string;
  white: string;
  transparent: string;
  overlay: string;
  // Toggle/Switch specific colors
  toggle: {
    track: {
      on: string;
      off: string;
    };
    knob: {
      on: string;
      off: string;
    };
    border: string;
  };
  switch: {
    track: {
      on: string;
      off: string;
    };
    thumb: {
      on: string;
      off: string;
    };
  };
};

export const COLORS: ColorPalette = {
  primary: '#FF5722',
  secondary: '#2196F3',
  accent: '#FFC107',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#9c0000',
  background: {
    light: '#F8F8F8',
    dark: '#121212',
  },
  text: {
    primary: '#212121',
    secondary: '#757575',
    tertiary: '#9E9E9E',
    light: '#FFFFFF',
  },
  card: '#FFFFFF',
  border: '#E0E0E0',
  tabBar: '#FFFFFF',
  tabIconActive: '#FF5722',
  tabIconInactive: '#757575',
  videoBackground: '#000000',
  videoControlsBackground: 'rgba(0,0,0,0.5)',
  videoProgressBar: '#E0E0E0',
  videoProgress: '#FF5722',
  whatsapp: '#25D366',
  facebook: '#1877F2',
  twitter: '#1DA1F2',
  black: '#000000',
  white: '#FFFFFF',
  transparent: 'transparent',
  overlay: 'rgba(0,0,0,0.5)',
  // Toggle/Switch colors
  toggle: {
    track: {
      on: '#4CAF50',       // Green when toggle is on
      off: '#E0E0E0',      // Light gray when toggle is off
    },
    knob: {
      on: '#FFFFFF',       // White knob when on
      off: '#FFFFFF',      // White knob when off
    },
    border: '#BDBDBD',     // Border color for toggle
  },
  switch: {
    track: {
      on: '#81b0ff',       // Light blue track when on (iOS style)
      off: '#767577',      // Gray track when off
    },
    thumb: {
      on: '#f5dd4b',       // Yellow thumb when on
      off: '#f4f3f4',      // Light gray thumb when off
    },
  },
};

// =====================
// 2. Typography System
// =====================
type FontSizes = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  xxxl: number;
};

type LineHeights = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
};

type FontFamily = {
  regular: string;
  medium: string;
  bold: string;
  light: string;
};

export const FONTS = {
  family: {
    regular: 'times new roman',
    medium: 'times new roman',
    bold: 'times new roman bold',
    light: 'times new roman',
  } as FontFamily,
  size: {
    xs: 12,   // For captions, read time, recommended time
    sm: 14,   // For category labels, recommended headlines, author, date
    md: 16,   // For body text, listen button text
    lg: 20,   // For subheadings, more news title
    xl: 24,   // Not used in this layout but keeping for scalability
    xxl: 32,  // For headlines
    xxxl: 36, // For larger headings if needed
  } as FontSizes,
  lineHeight: {
    xs: 16,   // For captions, read time
    sm: 18,   // For category labels
    md: 22,   // For body text
    lg: 26,   // For subheadings
    xl: 30,   // Not used
    xxl: 38,  // For headlines
  } as LineHeights,
};

// =====================
// 3. Spacing & Sizing (Updated with Toggle Sizes)
// =====================
type Radius = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  circle: number;
};

type IconSizes = {
  small: number;
  medium: number;
  large: number;
};

type ScreenDimensions = {
  padding: number;
};

type ToggleSizes = {
  width: number;
  height: number;
  knobSize: number;
  padding: number;
};

export const SIZES = {
  base: 8,
  small: 12,
  medium: 16,
  large: 24,
  extraLarge: 32,
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    circle: 9999,
  } as Radius,
  icon: {
    small: 16,
    medium: 24,
    large: 32,
  } as IconSizes,
  screen: {
    padding: 16,
  } as ScreenDimensions,
  toggle: {
    width: 50,
    height: 28,
    knobSize: 24,
    padding: 2,
  } as ToggleSizes,
  cardPadding: 16,
  headerHeight: 56,
  tabBarHeight: 60,
};

// =====================
// 4. Shadows
// =====================
type ShadowStyle = {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
};

export const SHADOWS = {
  small: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  } as ShadowStyle,
  medium: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  } as ShadowStyle,
  large: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  } as ShadowStyle,
};

// =====================
// 5. Common Styles (Updated with Toggle Styles)
// =====================
type CommonStyles = {
  container: {
    flex: number;
    backgroundColor: string;
  };
  section: {
    paddingHorizontal: number;
    paddingVertical: number;
  };
  row: {
    flexDirection: 'row';
    alignItems: 'center';
  };
  center: {
    justifyContent: 'center';
    alignItems: 'center';
  };
  card: {
    backgroundColor: string;
    borderRadius: number;
    padding: number;
  } & ShadowStyle;
  toggle: {
    container: {
      width: number;
      height: number;
      borderRadius: number;
      padding: number;
      justifyContent: 'center';
    };
    knob: {
      width: number;
      height: number;
      borderRadius: number;
    };
  };
};

export const COMMON_STYLES: CommonStyles = {
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },
  section: {
    paddingHorizontal: SIZES.screen.padding,
    paddingVertical: SIZES.medium,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius.md,
    padding: SIZES.cardPadding,
    ...SHADOWS.small,
  },
  toggle: {
    container: {
      width: SIZES.toggle.width,
      height: SIZES.toggle.height,
      borderRadius: SIZES.toggle.height / 2,
      padding: SIZES.toggle.padding,
      justifyContent: 'center',
    },
    knob: {
      width: SIZES.toggle.knobSize,
      height: SIZES.toggle.knobSize,
      borderRadius: SIZES.toggle.knobSize / 2,
    },
  },
};

// =====================
// 6. Theme Context (Updated with Toggle Support)
// =====================

type ThemeContextType = {
  isDarkMode: boolean;
  toggleTheme: () => void;
  setTheme: (darkMode: boolean) => void;
  colors: {
    background: string;
    card: string;
    text: {
      primary: string;
      secondary: string;
    };
    toggle: {
      track: {
        on: string;
        off: string;
      };
      knob: {
        on: string;
        off: string;
      };
    };
    // Include all other color properties
    [key: string]: any;
  };
};

