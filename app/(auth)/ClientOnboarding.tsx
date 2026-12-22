import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  TextInput, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import { useClientPrefs } from '../../lib/ClientPrefs';

const PRESET_TAGS = [
  'Braids','Boho braids', 'Locs', 'Natural Styles', 'Protective Styles',
  'Relaxed', 'Color / Highlights', 'Quick weave', 'sew-in', 'wig install',
  'Silk Press', 'TWA', 'Sisterlocks', 'Faux Locs', 'Twist Out', 'Other',
];

const TOTAL_STEPS = 4;

export default function ClientOnboarding() {
  const router = useRouter(); const { setWantedStyles } = useClientPrefs();
  const [step, setStep] = useState(1);

  // Step 1
  const [name, setName] = useState('');

  // Step 2
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [distance, setDistance] = useState(15);

  // Step 3
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');

  // Step 4
  const [budgetMin, setBudgetMin] = useState(0);
  const [budgetMax, setBudgetMax] = useState(200);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const trimmed = customTag.trim();
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags(prev => [...prev, trimmed]);
    }
    setCustomTag('');
  };

  const canContinue = () => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2) return city.trim().length > 0 && state.trim().length > 0;
    if (step === 3) return selectedTags.length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) setStep(s => s + 1);
    else {
  setWantedStyles(selectedTags.filter(t => t !== 'Other'));
  router.replace('/(tabs)/Feed');
}
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Progress bar */}
          <View style={styles.progressRow}>
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <View
                key={i}
                style={[styles.progressDot, i < step && styles.progressDotActive]}
              />
            ))}
          </View>

          {/* Step 1 — Name */}
          {step === 1 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>👋🏾</Text>
              <Text style={styles.heading}>What should we call you?</Text>
              <Text style={styles.subheading}>This is how stylists will see your name.</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="#AEAEA6"
                value={name}
                onChangeText={setName}
                autoFocus
              />
            </View>
          )}

          {/* Step 2 — Location */}
          {step === 2 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>📍</Text>
              <Text style={styles.heading}>Where are you located?</Text>
              <Text style={styles.subheading}>We'll use this to find stylists near you.</Text>
              <TextInput
                style={styles.input}
                placeholder="City"
                placeholderTextColor="#AEAEA6"
                value={city}
                onChangeText={setCity}
              />
              <TextInput
                style={[styles.input, { marginTop: 12 }]}
                placeholder="State (e.g. MS)"
                placeholderTextColor="#AEAEA6"
                value={state}
                onChangeText={setState}
                autoCapitalize="characters"
                maxLength={2}
              />
              <View style={styles.sliderBlock}>
                <View style={styles.sliderLabelRow}>
                  <Text style={styles.sliderLabel}>Distance willing to travel</Text>
                  <Text style={styles.sliderValue}>Up to {distance} mi</Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 40 }}
                  minimumValue={1}
                  maximumValue={50}
                  step={1}
                  value={distance}
                  onValueChange={setDistance}
                  minimumTrackTintColor="#2C5F2D"
                  maximumTrackTintColor="#E0E0D8"
                  thumbTintColor="#2C5F2D"
                />
                <View style={styles.sliderEnds}>
                  <Text style={styles.sliderEnd}>1 mi</Text>
                  <Text style={styles.sliderEnd}>50 mi</Text>
                </View>
              </View>
            </View>
          )}

         {step === 3 && (
  <View style={styles.stepContainer}>
    <Text style={styles.emoji}>✨</Text>
    <Text style={styles.heading}>What styles are you into?</Text>
    <Text style={styles.subheading}>Pick everything that applies — the more you choose, the better your matches.</Text>
    <View style={styles.tagsWrap}>
      {PRESET_TAGS.map(tag => (
        <TouchableOpacity
          key={tag}
          style={[styles.tag, selectedTags.includes(tag) && styles.tagSelected]}
          onPress={() => toggleTag(tag)}
          activeOpacity={0.75}
        >
          <Text style={[styles.tagText, selectedTags.includes(tag) && styles.tagTextSelected]}>
            {tag}
          </Text>
        </TouchableOpacity>
      ))}
    </View>

    {selectedTags.includes('Other') && (
      <View style={styles.customTagRow}>
        <TextInput
          style={styles.customTagInput}
          placeholder="Describe your style..."
          placeholderTextColor="#AEAEA6"
          value={customTag}
          onChangeText={setCustomTag}
          onSubmitEditing={addCustomTag}
          returnKeyType="done"
          autoFocus
        />
        <TouchableOpacity style={styles.addBtn} onPress={addCustomTag}>
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>
    )}
  </View>
)}

          {/* Step 4 — Budget */}
          {step === 4 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>💸</Text>
              <Text style={styles.heading}>What's your budget?</Text>
              <Text style={styles.subheading}>Set the range you're comfortable spending per appointment.</Text>

              <View style={styles.budgetDisplay}>
                <Text style={styles.budgetAmount}>${budgetMin} – ${budgetMax}</Text>
              </View>

              <View style={styles.sliderBlock}>
                <View style={styles.sliderLabelRow}>
                  <Text style={styles.sliderLabel}>Minimum</Text>
                  <Text style={styles.sliderValue}>${budgetMin}</Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 40 }}
                  minimumValue={0}
                  maximumValue={500}
                  step={5}
                  value={budgetMin}
                  onValueChange={val => {
                    if (val <= budgetMax - 10) setBudgetMin(val);
                  }}
                  minimumTrackTintColor="#CDE77F"
                  maximumTrackTintColor="#E0E0D8"
                  thumbTintColor="#2C5F2D"
                />
              </View>

              <View style={styles.sliderBlock}>
                <View style={styles.sliderLabelRow}>
                  <Text style={styles.sliderLabel}>Maximum</Text>
                  <Text style={styles.sliderValue}>${budgetMax}</Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 40 }}
                  minimumValue={0}
                  maximumValue={500}
                  step={5}
                  value={budgetMax}
                  onValueChange={val => {
                    if (val >= budgetMin + 10) setBudgetMax(val);
                  }}
                  minimumTrackTintColor="#2C5F2D"
                  maximumTrackTintColor="#E0E0D8"
                  thumbTintColor="#2C5F2D"
                />
                <View style={styles.sliderEnds}>
                  <Text style={styles.sliderEnd}>$0</Text>
                  <Text style={styles.sliderEnd}>$500+</Text>
                </View>
              </View>
            </View>
          )}

          {/* Back + Continue */}
          <View style={styles.btnRow}>
            {step > 1 && (
              <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)}>
                <Text style={styles.backBtnText}>Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.btn, !canContinue() && styles.btnDisabled, step === 1 && { flex: 1 }]}
              onPress={handleNext}
              disabled={!canContinue()}
              activeOpacity={0.85}
            >
              <Text style={[styles.btnText, !canContinue() && styles.btnTextDisabled]}>
                {step === TOTAL_STEPS ? 'Find my stylist ✂️' : 'Continue'}
              </Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFEF5' },
  scroll: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 48 },
  progressRow: { flexDirection: 'row', gap: 8, marginBottom: 36, justifyContent: 'center' },
  progressDot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E0E0D8' },
  progressDotActive: { backgroundColor: '#2C5F2D' },
  stepContainer: { marginBottom: 32 },
  emoji: { fontSize: 40, marginBottom: 12 },
  heading: { fontSize: 22, fontWeight: '700', color: '#1A1A1A', marginBottom: 6 },
  subheading: { fontSize: 13, color: '#6B6B6B', lineHeight: 19, marginBottom: 24 },
  input: {
    borderWidth: 1.5,
    borderColor: '#E0E0D8',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1A1A1A',
    backgroundColor: '#fff',
  },
  sliderBlock: { marginTop: 24 },
  sliderLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sliderLabel: { fontSize: 13, color: '#6B6B6B' },
  sliderValue: { fontSize: 13, fontWeight: '600', color: '#2C5F2D' },
  sliderEnds: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderEnd: { fontSize: 11, color: '#AEAEA6' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5, borderColor: '#E0E0D8',
    backgroundColor: '#fff',
  },
  tagSelected: { borderColor: '#2C5F2D', backgroundColor: '#F3FAF0' },
  tagText: { fontSize: 13, color: '#6B6B6B' },
  tagTextSelected: { color: '#2C5F2D', fontWeight: '600' },
  customTagRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  customTagInput: {
    flex: 1, borderWidth: 1.5, borderColor: '#E0E0D8',
    borderRadius: 12, padding: 12, fontSize: 14, color: '#1A1A1A', backgroundColor: '#fff',
  },
  addBtn: {
    backgroundColor: '#2C5F2D', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  budgetDisplay: {
    backgroundColor: '#F3FAF0', borderRadius: 14,
    padding: 20, alignItems: 'center', marginBottom: 8,
  },
  budgetAmount: { fontSize: 28, fontWeight: '700', color: '#2C5F2D' },
  btnRow: { flexDirection: 'row', gap: 12 },
  backBtn: {
    borderWidth: 1.5, borderColor: '#E0E0D8', borderRadius: 14,
    padding: 16, alignItems: 'center', paddingHorizontal: 24,
  },
  backBtnText: { fontSize: 15, color: '#6B6B6B', fontWeight: '500' },
  btn: {
    flex: 2, backgroundColor: '#2C5F2D',
    borderRadius: 14, padding: 16, alignItems: 'center',
  },
  btnDisabled: { backgroundColor: '#E8E8E0' },
  btnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  btnTextDisabled: { color: '#AEAEA6' },
});