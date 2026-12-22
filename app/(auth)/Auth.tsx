import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  TextInput, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/Supabase';

export default function Auth() {
  const router = useRouter();
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const canSubmit = email.includes('@') && password.length >= 6 && !loading;

  const submit = async () => {
    setMessage('');
    setLoading(true);

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (error) return setMessage(error.message);
      if (!data.session) {
        // only happens if email confirmation is still turned on
        setMode('login');
        return setMessage('Check your email to confirm your account, then log in.');
      }
      router.replace('/(auth)/RoleSelect');
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoading(false);
        return setMessage(error.message);
      }
      // Did they finish onboarding last time? If not, send them to pick a role.
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();
      setLoading(false);
      router.replace(profile ? '/(tabs)/Feed' : '/(auth)/RoleSelect');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={styles.logo}>NewDo</Text>
        <Text style={styles.tagline}>find your newdo</Text>

        <View style={styles.toggle}>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'signup' && styles.toggleActive]}
            onPress={() => { setMode('signup'); setMessage(''); }}
          >
            <Text style={[styles.toggleText, mode === 'signup' && styles.toggleTextActive]}>
              Sign up
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'login' && styles.toggleActive]}
            onPress={() => { setMode('login'); setMessage(''); }}
          >
            <Text style={[styles.toggleText, mode === 'login' && styles.toggleTextActive]}>
              Log in
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#AEAEA6"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
        />
        <TextInput
          style={[styles.input, { marginTop: 12 }]}
          placeholder="Password (6+ characters)"
          placeholderTextColor="#AEAEA6"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          onSubmitEditing={canSubmit ? submit : undefined}
        />

        {!!message && <Text style={styles.message}>{message}</Text>}

        <TouchableOpacity
          style={[styles.btn, !canSubmit && styles.btnDisabled]}
          onPress={submit}
          disabled={!canSubmit}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.btnText, !canSubmit && styles.btnTextDisabled]}>
              {mode === 'signup' ? 'Create account' : 'Log in'}
            </Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFEF5' },
  container: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  logo: {
    fontFamily: 'DancingScript_600SemiBold',
    fontSize: 52, color: '#2C5F2D', textAlign: 'center',
  },
  tagline: { fontSize: 13, color: '#6B6B6B', textAlign: 'center', marginBottom: 36, letterSpacing: 0.3 },
  toggle: {
    flexDirection: 'row', backgroundColor: '#EFEFE6',
    borderRadius: 12, padding: 4, marginBottom: 20,
  },
  toggleBtn: { flex: 1, padding: 10, borderRadius: 9, alignItems: 'center' },
  toggleActive: { backgroundColor: '#fff' },
  toggleText: { fontSize: 14, color: '#6B6B6B', fontWeight: '500' },
  toggleTextActive: { color: '#2C5F2D', fontWeight: '700' },
  input: {
    borderWidth: 1.5, borderColor: '#E0E0D8', borderRadius: 12,
    padding: 14, fontSize: 15, color: '#1A1A1A', backgroundColor: '#fff',
  },
  message: { color: '#D64545', fontSize: 13, marginTop: 12, lineHeight: 18 },
  btn: {
    backgroundColor: '#2C5F2D', borderRadius: 14,
    padding: 16, alignItems: 'center', marginTop: 24,
  },
  btnDisabled: { backgroundColor: '#E8E8E0' },
  btnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  btnTextDisabled: { color: '#AEAEA6' },
});