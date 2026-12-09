import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  TextInput, ScrollView, KeyboardAvoidingView, Platform, Image, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import * as ImagePicker from 'expo-image-picker';

const SPECIALTY_TAGS = [
  'Braids', 'Locs', 'Natural Styles', 'Protective Styles',
  'Relaxed', 'Color / Highlights', 'Weave / Extensions',
  'Silk Press', 'TWA', 'Sisterlocks', 'Faux Locs', 'Twist Out',
  'Cuts & Trims', 'Scalp Treatments', 'Other',
];

const TOTAL_STEPS = 5;

export default function StylistOnboarding() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Step 1
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');

  // Step 2
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [travelDistance, setTravelDistance] = useState(10);

  // Step 3
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');

  // Step 4
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(150);

  // Step 5
  const [portfolio, setPortfolio] = useState<string[]>([]);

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

  const pickImage = async () => {
    if (portfolio.length >= 6) {
      Alert.alert('Max photos', 'You can upload up to 6 portfolio photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: false,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPortfolio(prev => [...prev, result.assets[0].uri]);
    }
  };

  const removePhoto = (index: number) => {
    setPortfolio(prev => prev.filter((_, i) => i !== index));
  };

  const canContinue = () => {
    if (step === 1) return name.trim().length > 0 && bio.trim().length > 0;
    if (step === 2) return city.trim().length > 0 && state.trim().length > 0;
    if (step === 3) return selectedTags.length > 0;
    if (step === 4) return true;
    if (step === 5) return portfolio.length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) setStep(s => s + 1);
    else router.replace('/(tabs)/Feed');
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

          {/* Step 1 — Name + Bio */}
          {step === 1 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>✂️</Text>
              <Text style={styles.heading}>Let's set up your profile</Text>
              <Text style={styles.subheading}>This is what clients will see when they find you.</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name or business name"
                placeholderTextColor="#AEAEA6"
                value={name}
                onChangeText={setName}
                autoFocus
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Tell clients about yourself — your experience, your vibe, what makes you you ✨"
                placeholderTextColor="#AEAEA6"
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={4}
                maxLength={300}
              />
              <Text style={styles.charCount}>{bio.length}/300</Text>
            </View>
          )}

          {/* Step 2 — Location */}
          {step === 2 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>📍</Text>
              <Text style={styles.heading}>Where are you based?</Text>
              <Text style={styles.subheading}>We'll show you to clients in your area.</Text>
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
                  <Text style={styles.sliderLabel}>Willing to travel to clients</Text>
                  <Text style={styles.sliderValue}>
                    {travelDistance === 0 ? 'No travel' : `Up to ${travelDistance} mi`}
                  </Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 40 }}
                  minimumValue={0}
                  maximumValue={50}
                  step={1}
                  value={travelDistance}
                  onValueChange={setTravelDistance}
                  minimumTrackTintColor="#2C5F2D"
                  maximumTrackTintColor="#E0E0D8"
                  thumbTintColor="#2C5F2D"
                />
                <View style={styles.sliderEnds}>
                  <Text style={styles.sliderEnd}>No travel</Text>
                  <Text style={styles.sliderEnd}>50 mi</Text>
                </View>
              </View>
            </View>
          )}

          {/* Step 3 — Specialties */}
          {step === 3 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>💅🏾</Text>
              <Text style={styles.heading}>What are your specialties?</Text>
              <Text style={styles.subheading}>Select everything you offer — clients will be matched based on this.</Text>
              <View style={styles.tagsWrap}>
                {SPECIALTY_TAGS.map(tag => (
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
                    placeholder="Describe your specialty..."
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

          {/* Step 4 — Pricing */}
          {step === 4 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>💸</Text>
              <Text style={styles.heading}>What's your price range?</Text>
              <Text style={styles.subheading}>Set the range you typically charge per appointment. Clients outside this budget won't be matched with you.</Text>

              <View style={styles.budgetDisplay}>
                <Text style={styles.budgetAmount}>${priceMin} – ${priceMax}</Text>
                <Text style={styles.budgetSub}>per appointment</Text>
              </View>

              <View style={styles.sliderBlock}>
                <View style={styles.sliderLabelRow}>
                  <Text style={styles.sliderLabel}>Minimum</Text>
                  <Text style={styles.sliderValue}>${priceMin}</Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 40 }}
                  minimumValue={0}
                  maximumValue={500}
                  step={5}
                  value={priceMin}
                  onValueChange={val => {
                    if (val <= priceMax - 10) setPriceMin(val);
                  }}
                  minimumTrackTintColor="#CDE77F"
                  maximumTrackTintColor="#E0E0D8"
                  thumbTintColor="#2C5F2D"
                />
              </View>

              <View style={styles.sliderBlock}>
                <View style={styles.sliderLabelRow}>
                  <Text style={styles.sliderLabel}>Maximum</Text>
                  <Text style={styles.sliderValue}>${priceMax}</Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 40 }}
                  minimumValue={0}
                  maximumValue={500}
                  step={5}
                  value={priceMax}
                  onValueChange={val => {
                    if (val >= priceMin + 10) setPriceMax(val);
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

          {/* Step 5 — Portfolio */}
          {step === 5 && (
            <View style={styles.stepContainer}>
              <Text style={styles.emoji}>📸</Text>
              <Text style={styles.heading}>Show off your work</Text>
              <Text style={styles.subheading}>Upload at least 1 photo of your work. Up to 6 photos — make them your best!</Text>

              <View style={styles.portfolioGrid}>
                {portfolio.map((uri, index) => (
                  <View key={index} style={styles.photoWrapper}>
                    <Image source={{ uri }} style={styles.photo} />
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => removePhoto(index)}
                    >
                      <Text style={styles.removeBtnText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                {portfolio.length < 6 && (
                  <TouchableOpacity style={styles.addPhoto} onPress={pickImage}>
                    <Text style={styles.addPhotoIcon}>+</Text>
                    <Text style={styles.addPhotoText}>Add photo</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.photoCount}>{portfolio.length} / 6 photos</Text>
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
                {step === TOTAL_STEPS ? 'Start taking clients ✂️' : 'Continue'}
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
    borderWidth: 1.5, borderColor: '#E0E0D8',
    borderRadius: 12, padding: 14,
    fontSize: 15, color: '#1A1A1A', backgroundColor: '#fff',
  },
  textArea: { height: 110, textAlignVertical: 'top', marginTop: 12 },
  charCount: { fontSize: 11, color: '#AEAEA6', textAlign: 'right', marginTop: 4 },
  sliderBlock: { marginTop: 24 },
  sliderLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sliderLabel: { fontSize: 13, color: '#6B6B6B' },
  sliderValue: { fontSize: 13, fontWeight: '600', color: '#2C5F2D' },
  sliderEnds: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderEnd: { fontSize: 11, color: '#AEAEA6' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5, borderColor: '#E0E0D8', backgroundColor: '#fff',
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
  budgetSub: { fontSize: 12, color: '#6B6B6B', marginTop: 2 },
  portfolioGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8,
  },
  photoWrapper: { position: 'relative' },
  photo: { width: 100, height: 100, borderRadius: 12 },
  removeBtn: {
    position: 'absolute', top: -6, right: -6,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center',
  },
  removeBtnText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  addPhoto: {
    width: 100, height: 100, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E0E0D8', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff',
  },
  addPhotoIcon: { fontSize: 24, color: '#2C5F2D', fontWeight: '300' },
  addPhotoText: { fontSize: 11, color: '#6B6B6B', marginTop: 2 },
  photoCount: { fontSize: 11, color: '#AEAEA6', textAlign: 'right' },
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