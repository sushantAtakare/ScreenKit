import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Screen } from 'react-native-screenkit';

export default function App() {
  const [message, setMessage] = useState('');

  return (
    <SafeAreaProvider>
      <Screen
        backgroundColor="#0f172a"
        statusBarStyle="light-content"
        keyboardAvoiding
      >
        <View style={styles.header}>
          <Text style={styles.title}>ScreenKit</Text>
          <Text style={styles.description}>
            Safe areas, status bar styling, and keyboard avoidance in one Screen
            component.
          </Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.contentLabel}>Demo content</Text>
          <Text style={styles.contentBody}>
            This panel uses a contrasting background so safe-area insets and
            layout remain easy to see.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Type to open the keyboard"
            placeholderTextColor="#94a3b8"
            value={message}
            onChangeText={setMessage}
          />
          <Button
            title="Clear"
            onPress={() => setMessage('')}
            color="#0f172a"
          />
        </View>
      </Screen>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  description: {
    color: '#cbd5e1',
    fontSize: 16,
    lineHeight: 24,
  },
  content: {
    flex: 1,
    backgroundColor: '#e2e8f0',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 16,
  },
  contentLabel: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '600',
  },
  contentBody: {
    color: '#334155',
    fontSize: 15,
    lineHeight: 22,
  },
  input: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
    borderRadius: 12,
    borderWidth: 1,
    color: '#0f172a',
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
