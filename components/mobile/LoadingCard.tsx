import { StyleSheet, View } from 'react-native';

export function LoadingCard() {
  return (
    <View style={styles.card}>
      <View style={styles.image} />
      <View style={styles.content}>
        <View style={styles.lineShort} />
        <View style={styles.lineLarge} />
        <View style={styles.lineMedium} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 252,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d8e7fb',
  },
  image: {
    aspectRatio: 1,
    backgroundColor: '#edf4fb',
  },
  content: {
    gap: 10,
    padding: 16,
  },
  lineShort: {
    width: '38%',
    height: 12,
    borderRadius: 999,
    backgroundColor: '#edf4fb',
  },
  lineLarge: {
    width: '86%',
    height: 16,
    borderRadius: 999,
    backgroundColor: '#edf4fb',
  },
  lineMedium: {
    width: '62%',
    height: 16,
    borderRadius: 999,
    backgroundColor: '#edf4fb',
  },
});
