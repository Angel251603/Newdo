import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { supabase } from '../lib/Supabase';

import ScissorsIcon from '../assets/scissors.svg';

function DoodleScissors({ size = 28 }: { size?: number }) {
  return <ScissorsIcon width={size} height={size} />;
}

export default function SplashScreen() {
  const router = useRouter();
  const scissorX = useRef(new Animated.Value(0)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scissorX, {
            toValue: 1,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(lineWidth, {
            toValue: 1,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ]),
        Animated.delay(300),
        Animated.parallel([
          Animated.timing(scissorX, { toValue: 0, duration: 0, useNativeDriver: true }),
          Animated.timing(lineWidth, { toValue: 0, duration: 0, useNativeDriver: false }),
        ]),
        Animated.delay(200),
      ])
    ).start();

    const pulseDot = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ])
      ).start();

    pulseDot(dot1, 0);
    pulseDot(dot2, 200);
    pulseDot(dot3, 400);

    const timer = setTimeout(async () => {
  const { data } = await supabase.auth.getSession();
  router.replace(data.session ? '/(tabs)/Feed' : '/(auth)/Auth');
}, 2500);

    return () => clearTimeout(timer);
  }, []);

  const translateX = scissorX.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 230],
  });

  const animatedLineWidth = lineWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <Animated.View style={[styles.cutLine, { width: animatedLineWidth }]} />
        <Animated.View style={[styles.scissorsWrap, { transform: [{ translateX }] }]}>
          <DoodleScissors size={32} />
        </Animated.View>
        <Text style={styles.logoText}>NewDo</Text>
      </View>

      <Text style={styles.tagline}>find your newdo</Text>

      <View style={styles.dots}>
        <Animated.View style={[styles.dot, styles.dot1, { opacity: dot1 }]} />
        <Animated.View style={[styles.dot, styles.dot2, { opacity: dot2 }]} />
        <Animated.View style={[styles.dot, styles.dot3, { opacity: dot3 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFEF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    height: 72,
    width: 220,
  },
  cutLine: {
    position: 'absolute',
    height: 3.5,
    backgroundColor: '#F9E784',
    borderRadius: 2,
    top: '50%',
    left: 0,
    zIndex: 1,
  },
  scissorsWrap: {
    position: 'absolute',
    left: 0,
    top: '50%',
    marginTop: -16,
    zIndex: 3,
  },
  logoText: {
    fontFamily: 'DancingScript_600SemiBold',
    fontSize: 52,
    color: '#2C5F2D',
    letterSpacing: 1,
    zIndex: 2,
  },
  tagline: {
    fontSize: 14,
    color: '#6B6B6B',
    marginTop: 8,
    letterSpacing: 0.3,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 36,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dot1: { backgroundColor: '#CDE77F' },
  dot2: { backgroundColor: '#6FAF6B' },
  dot3: { backgroundColor: '#2C5F2D' },
});