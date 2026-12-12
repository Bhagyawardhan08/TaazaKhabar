import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import { RootStackParamList } from '../../navigation/types';
import { apiService } from '../../services/apiService';
import { wp, hp, ms } from '../../utils/responsive';
import { RADIUS, FONT_SIZE } from '../../utils/layout';

const TRACK_WIDTH = wp(280);
const MASTHEAD_FONT = Platform.OS === 'ios' ? 'Georgia' : 'serif';

const SplashScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [percent, setPercent] = useState(0);
  const [stageText, setStageText] = useState('CONNECTING TO NEWSROOM...');

  const iconScale = useRef(new Animated.Value(0.65)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(22)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;

  const ring1Anim = useRef(new Animated.Value(0)).current;
  const ring2Anim = useRef(new Animated.Value(0)).current;
  const shimmerX = useRef(new Animated.Value(-wp(120))).current;
  const liveDotOpacity = useRef(new Animated.Value(1)).current;

  const progressAnim = useRef(new Animated.Value(0)).current;
  const hasNavigated = useRef(false);

  useEffect(() => {
    const listenerId = progressAnim.addListener(({ value }) => {
      setPercent(Math.min(100, Math.round(value * 100)));
    });

    const dotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(liveDotOpacity, {
          toValue: 0.2,
          duration: 480,
          useNativeDriver: true,
        }),
        Animated.timing(liveDotOpacity, {
          toValue: 1,
          duration: 480,
          useNativeDriver: true,
        }),
      ])
    );
    dotLoop.start();

    const createWave = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1800,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

    const wave1 = createWave(ring1Anim, 0);
    const wave2 = createWave(ring2Anim, 750);
    wave1.start();
    wave2.start();

    Animated.sequence([
      Animated.parallel([
        Animated.spring(iconScale, {
          toValue: 1,
          friction: 6,
          tension: 75,
          useNativeDriver: true,
        }),
        Animated.timing(iconOpacity, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 360,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(shimmerX, {
          toValue: wp(140),
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(shimmerX, {
          toValue: -wp(120),
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.delay(800),
      ])
    ).start();

    Animated.timing(progressAnim, {
      toValue: 0.68,
      duration: 900,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();

    const bootApp = async () => {
      try {
        setStageText('SYNCING BREAKING HEADLINES...');
        await Promise.race([
          Promise.allSettled([
            apiService.getCategories(),
            apiService.getArticles(''),
          ]),
          new Promise(resolve => setTimeout(resolve, 1300)),
        ]);
      } finally {
        setStageText('READY TO READ');
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 420,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }).start(() => {
          if (!hasNavigated.current) {
            hasNavigated.current = true;
            navigation.replace('MainTabs', { screen: 'HomeTab' } as any);
          }
        });
      }
    };

    const bootTimer = setTimeout(bootApp, 220);

    return () => {
      progressAnim.removeListener(listenerId);
      dotLoop.stop();
      wave1.stop();
      wave2.stop();
      clearTimeout(bootTimer);
    };
  }, [
    iconOpacity,
    iconScale,
    liveDotOpacity,
    navigation,
    progressAnim,
    ring1Anim,
    ring2Anim,
    shimmerX,
    subtitleOpacity,
    titleOpacity,
    titleTranslateY,
  ]);

  const ring1Scale = ring1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.85],
  });
  const ring1Opacity = ring1Anim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0.45, 0.2, 0],
  });

  const ring2Scale = ring2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.85],
  });
  const ring2Opacity = ring2Anim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0.45, 0.2, 0],
  });

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TRACK_WIDTH],
  });

  return (
    <LinearGradient
      colors={['#06070A', '#111218', '#23090F']}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={styles.container}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="#06070A"
        translucent={false}
      />

      <View style={styles.topHeader}>
        <View style={styles.livePill}>
          <Animated.View
            style={[styles.liveDot, { opacity: liveDotOpacity }]}
          />
          <Text style={styles.liveText}>LIVE NEWSROOM</Text>
        </View>
        <Text style={styles.editionBadge}>EN • हिं</Text>
      </View>

      <View style={styles.centerStage}>
        <View style={styles.radarContainer}>
          <Animated.View
            style={[
              styles.radarRing,
              {
                opacity: ring1Opacity,
                transform: [{ scale: ring1Scale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.radarRing,
              {
                opacity: ring2Opacity,
                transform: [{ scale: ring2Scale }],
              },
            ]}
          />

          <Animated.View
            style={[
              styles.iconCard,
              {
                opacity: iconOpacity,
                transform: [{ scale: iconScale }],
              },
            ]}
          >
            <Image
              source={require('../../assets/images/Taaza_khabar.png')}
              style={styles.iconImage}
              resizeMode="cover"
            />
            <Animated.View
              style={[
                styles.shimmerOverlay,
                {
                  transform: [{ translateX: shimmerX }, { rotate: '22deg' }],
                },
              ]}
            />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.wordmarkRow,
            {
              opacity: titleOpacity,
              transform: [{ translateY: titleTranslateY }],
            },
          ]}
        >
          <Text style={styles.wordmarkWhite}>Taaza</Text>
          <Text style={styles.wordmarkCrimson}>Khabar</Text>
        </Animated.View>

        <Animated.View
          style={[styles.dividerAccent, { opacity: titleOpacity }]}
        />

        <Animated.Text style={[styles.tagline, { opacity: subtitleOpacity }]}>
          Breaking Headlines • Verified Stories • Fast Updates
        </Animated.Text>
      </View>

      <View style={styles.footerLoader}>
        <View style={styles.loaderMetaRow}>
          <Text style={styles.stageLabel}>{stageText}</Text>
          <Text style={styles.percentLabel}>{percent}%</Text>
        </View>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: barWidth }]} />
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp(48),
    paddingHorizontal: wp(24),
  },
  topHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.38)',
    paddingHorizontal: wp(12),
    paddingVertical: hp(5),
    borderRadius: RADIUS.pill,
  },
  liveDot: {
    width: wp(7),
    height: wp(7),
    borderRadius: RADIUS.pill,
    backgroundColor: '#EF4444',
    marginRight: wp(7),
  },
  liveText: {
    color: '#FCA5A5',
    fontSize: ms(10),
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  editionBadge: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: ms(10.5),
    fontWeight: '800',
    letterSpacing: 1,
  },
  centerStage: {
    alignItems: 'center',
  },
  radarContainer: {
    width: wp(140),
    height: wp(140),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(14),
  },
  radarRing: {
    position: 'absolute',
    width: wp(88),
    height: wp(88),
    borderRadius: ms(26),
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  iconCard: {
    width: wp(88),
    height: wp(88),
    borderRadius: ms(24),
    overflow: 'hidden',
    backgroundColor: '#0D0E12',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
  },
  iconImage: {
    width: '100%',
    height: '100%',
  },
  shimmerOverlay: {
    position: 'absolute',
    top: -hp(20),
    width: wp(26),
    height: hp(140),
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wordmarkWhite: {
    fontFamily: MASTHEAD_FONT,
    color: '#FFFFFF',
    fontSize: ms(34),
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  wordmarkCrimson: {
    fontFamily: MASTHEAD_FONT,
    color: '#EF4444',
    fontSize: ms(34),
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  dividerAccent: {
    width: wp(42),
    height: hp(3),
    borderRadius: RADIUS.pill,
    backgroundColor: '#EF4444',
    marginTop: hp(8),
    marginBottom: hp(12),
  },
  tagline: {
    color: 'rgba(255, 255, 255, 0.68)',
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  footerLoader: {
    width: TRACK_WIDTH,
    alignItems: 'center',
  },
  loaderMetaRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(8),
  },
  stageLabel: {
    color: 'rgba(255, 255, 255, 0.58)',
    fontSize: ms(9.5),
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  percentLabel: {
    color: '#EF4444',
    fontSize: ms(10.5),
    fontWeight: '800',
  },
  progressTrack: {
    width: TRACK_WIDTH,
    height: hp(5),
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#EF4444',
    borderRadius: RADIUS.pill,
  },
});

export default SplashScreen;