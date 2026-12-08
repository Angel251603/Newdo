import { View, Text, StyleSheet } from 'react-native';

export default function Feed() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>✂️ Feed coming soon!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFEF5', alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 18, color: '#2C5F2D', fontWeight: '600' },
});