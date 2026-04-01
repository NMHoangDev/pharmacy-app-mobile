import { StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

export function AuthBackground({ children }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.topGlow} />
      <View style={styles.middleGlow} />
      <View style={styles.bottomGlow} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f9ff',
    overflow: 'hidden',
  },
  topGlow: {
    position: 'absolute',
    top: -60,
    right: -30,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(80, 198, 248, 0.22)',
  },
  middleGlow: {
    position: 'absolute',
    top: 160,
    left: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(31, 142, 241, 0.14)',
  },
  bottomGlow: {
    position: 'absolute',
    bottom: -40,
    right: -50,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(21, 164, 111, 0.09)',
  },
});
