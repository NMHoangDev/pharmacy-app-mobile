import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useEffect, useRef } from 'react';

import { BrandTheme } from '@/constants/theme';

type Props = {
  onDone: () => void;
};

export function SplashIntro({ onDone }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.88)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 8,
          tension: 52,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 420,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(760),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]);

    animation.start(({ finished }) => {
      if (finished) onDone();
    });

    return () => animation.stop();
  }, [onDone, opacity, scale, translateY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.overlay,
        {
          opacity,
          transform: [{ scale }, { translateY }],
        },
      ]}>
      <View style={styles.logoBox}>
        <MaterialCommunityIcons name="pill" size={40} color={BrandTheme.colors.white} />
      </View>
      <Text style={styles.title}>PharmaCare</Text>
      <Text style={styles.subtitle}>Nha thuoc truc tuyen than thien va dang tin cay</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f9ff',
    paddingHorizontal: 32,
  },
  logoBox: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: BrandTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BrandTheme.colors.primary,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.24,
    shadowRadius: 30,
    elevation: 10,
  },
  title: {
    marginTop: 22,
    fontSize: 34,
    fontWeight: '900',
    color: BrandTheme.colors.text,
    letterSpacing: -1,
  },
  subtitle: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 22,
    color: BrandTheme.colors.textMuted,
  },
});
