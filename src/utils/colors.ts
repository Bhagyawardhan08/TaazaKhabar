// colors.ts
// Red and white theme with light and dark mode support

// Type for values that change between light and dark mode
type ColorModeValues = {
    light: string;
    dark: string;
  };
  
  export type ColorPalette = {
    // Core brand colors
    primary: string;
    secondary: string;
    accent: string;
    
    // Status colors
    success: string;
    warning: string;
    error: string;
    
    // UI backgrounds
    background: string;
    card: string;
    border: string;
    
    // Text colors
    text: {
      primary: string;
      secondary: string;
      tertiary: string;
      light: string;
    };
    
    // Navigation elements
    tabBar: string;
    tabIconActive: string;
    tabIconInactive: string;
    
    // Media player elements
    videoBackground: string;
    videoControlsBackground: string;
    videoProgressBar: string;
    videoProgress: string;
    
    // Social media colors
    whatsapp: string;
    facebook: string;
    twitter: string;
    
    // Utility colors
    black: string;
    white: string;
    transparent: string;
    overlay: string;
    
    // Toggle/Switch elements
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
    
    // iOS-style switch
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
  
  // Red and white theme color definitions
  export const COLORS = {
    // Red and white color scheme
    primary: '#E53935',       // Red
    secondary: '#FFFFFF',     // White
    accent: '#FFCDD2',        // Light pink
    
    // Status indicators
    success: '#4CAF50',       // Green
    warning: '#FF9800',       // Orange
    error: '#B71C1C',         // Deep red
    
    // Social media colors (unchanged)
    whatsapp: '#25D366',
    facebook: '#1877F2',
    twitter: '#1DA1F2',
    
    // Base colors
    black: '#000000',
    white: '#FFFFFF',
    transparent: 'transparent',
    
    // Mode-specific colors
    background: {
      light: '#FFFFFF',       // White background in light mode
      dark: '#121212',        // Near-black in dark mode
    },
    card: {
      light: '#FFFFFF',       // White cards in light mode
      dark: '#1E1E1E',        // Dark gray cards in dark mode
    },
    border: {
      light: '#FFCDD2',       // Light pink border in light mode
      dark: '#5D4037',        // Dark brown border in dark mode
    },
    
    // Text colors
    text: {
      primary: {
        light: '#212121',     // Near-black text in light mode
        dark: '#F5F5F5',      // Off-white text in dark mode
      },
      secondary: {
        light: '#757575',     // Medium gray text in light mode
        dark: '#BDBDBD',      // Light gray text in dark mode
      },
      tertiary: {
        light: '#9E9E9E',     // Light gray text in light mode
        dark: '#757575',      // Medium gray text in dark mode
      },
      light: {
        light: '#FFFFFF',     // White text in light mode
        dark: '#F5F5F5',      // Off-white text in dark mode
      },
    },
    
    // Navigation colors
    tabBar: {
      light: '#FFFFFF',       // White tab bar in light mode
      dark: '#1E1E1E',        // Dark gray tab bar in dark mode
    },
    tabIconActive: {
      light: '#E53935',       // Red active icon in light mode
      dark: '#FF5252',        // Lighter red active icon in dark mode
    },
    tabIconInactive: {
      light: '#BDBDBD',       // Light gray inactive icon in light mode
      dark: '#757575',        // Medium gray inactive icon in dark mode
    },
    
    // Video player colors
    videoBackground: {
      light: '#000000',       // Black video background in both modes
      dark: '#000000',
    },
    videoControlsBackground: {
      light: 'rgba(0,0,0,0.5)',
      dark: 'rgba(0,0,0,0.7)',
    },
    videoProgressBar: {
      light: '#E0E0E0',       // Light gray progress bar in light mode
      dark: '#424242',        // Darker gray progress bar in dark mode
    },
    videoProgress: {
      light: '#E53935',       // Red progress in light mode
      dark: '#FF5252',        // Lighter red progress in dark mode
    },
    
    // Overlay color
    overlay: {
      light: 'rgba(0,0,0,0.5)',
      dark: 'rgba(0,0,0,0.7)',
    },
    
    // Toggle/Switch colors
    toggle: {
      track: {
        on: {
          light: '#E53935',   // Red track when on in light mode
          dark: '#C62828',    // Darker red track when on in dark mode
        },
        off: {
          light: '#E0E0E0',   // Light gray track when off in light mode
          dark: '#424242',    // Dark gray track when off in dark mode
        },
      },
      knob: {
        on: {
          light: '#FFFFFF',   // White knob when on in light mode
          dark: '#F5F5F5',    // Off-white knob when on in dark mode
        },
        off: {
          light: '#FFFFFF',   // White knob when off in light mode
          dark: '#BDBDBD',    // Light gray knob when off in dark mode
        },
      },
      border: {
        light: '#BDBDBD',     // Light gray border in light mode
        dark: '#616161',      // Medium gray border in dark mode
      },
    },
    
    // iOS-style switch colors
    switch: {
      track: {
        on: {
          light: '#FFCDD2',   // Light pink track when on in light mode
          dark: '#B71C1C',    // Deep red track when on in dark mode
        },
        off: {
          light: '#BDBDBD',   // Light gray track when off in light mode
          dark: '#424242',    // Dark gray track when off in dark mode
        },
      },
      thumb: {
        on: {
          light: '#E53935',   // Red thumb when on in light mode
          dark: '#FF5252',    // Lighter red thumb when on in dark mode
        },
        off: {
          light: '#F5F5F5',   // Off-white thumb when off in light mode
          dark: '#BDBDBD',    // Light gray thumb when off in dark mode
        },
      },
    },
  };
  
  // Generate the color palette based on the current mode
  export const generateColorPalette = (isDark: boolean): ColorPalette => {
    const mode = isDark ? 'dark' : 'light';
    
    return {
      // Core brand colors (constant across modes)
      primary: COLORS.primary,
      secondary: COLORS.secondary,
      accent: COLORS.accent,
      
      // Status colors
      success: COLORS.success,
      warning: COLORS.warning,
      error: COLORS.error,
      
      // Social media colors
      whatsapp: COLORS.whatsapp,
      facebook: COLORS.facebook,
      twitter: COLORS.twitter,
      
      // Utility colors
      black: COLORS.black,
      white: COLORS.white,
      transparent: COLORS.transparent,
      
      // Mode-specific colors
      background: COLORS.background[mode],
      card: COLORS.card[mode],
      border: COLORS.border[mode],
      
      // Text colors
      text: {
        primary: COLORS.text.primary[mode],
        secondary: COLORS.text.secondary[mode],
        tertiary: COLORS.text.tertiary[mode],
        light: COLORS.text.light[mode],
      },
      
      // Navigation
      tabBar: COLORS.tabBar[mode],
      tabIconActive: COLORS.tabIconActive[mode],
      tabIconInactive: COLORS.tabIconInactive[mode],
      
      // Video player
      videoBackground: COLORS.videoBackground[mode],
      videoControlsBackground: COLORS.videoControlsBackground[mode],
      videoProgressBar: COLORS.videoProgressBar[mode],
      videoProgress: COLORS.videoProgress[mode],
      
      // Overlay
      overlay: COLORS.overlay[mode],
      
      // Toggle
      toggle: {
        track: {
          on: COLORS.toggle.track.on[mode],
          off: COLORS.toggle.track.off[mode],
        },
        knob: {
          on: COLORS.toggle.knob.on[mode],
          off: COLORS.toggle.knob.off[mode],
        },
        border: COLORS.toggle.border[mode],
      },
      
      // Switch
      switch: {
        track: {
          on: COLORS.switch.track.on[mode],
          off: COLORS.switch.track.off[mode],
        },
        thumb: {
          on: COLORS.switch.thumb.on[mode],
          off: COLORS.switch.thumb.off[mode],
        },
      },
    };
  };
  
  // Pre-generated color palettes for convenience
  export const LIGHT_COLORS = generateColorPalette(false);
  export const DARK_COLORS = generateColorPalette(true);
  
  // Default to light mode
  export default LIGHT_COLORS;