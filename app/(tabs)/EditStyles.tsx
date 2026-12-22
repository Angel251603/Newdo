import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useClientPrefs, ALL_STYLE_TAGS } from '../../lib/ClientPrefs';

export default function EditStyles() {
  const router = useRouter();
  const { wantedStyles, setWantedStyles } = useClientPrefs();
  const [selected, setSelected] = useState<string[]>(wantedStyles);
  const [custom, setCustom] = useState('');

  const toggle = (tag: string) =>
    setSelected(prev => (prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]));

  const addCustom = () => {
    const t = custom.trim();
    if (t && !selected.includes(t)) setSelected(prev => [...prev, t]);
    setCustom('');
  };
  const [showOther, setShowOther] = useState(false);

  const save = () => {
    setWantedStyles(selected);
    router.back();
  };

  // show presets plus any custom tags already chosen
  const allTags = [...ALL_STYLE_TAGS, ...selected.filter(t => !ALL_STYLE_TAGS.includes(t))];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.emoji}>✨</Text>
        <Text style={styles.heading}>What are you wanting now?</Text>
        <Text style={styles.sub}>Change it up anytime — your feed updates right away.</Text>

        <View style={styles.tagsWrap}>
          {allTags.map(tag => (
            <TouchableOpacity
              key={tag}
              style={[styles.tag, selected.includes(tag) && styles.tagSelected]}
              onPress={() => toggle(tag)}
              activeOpacity={0.75}
            >
              <Text style={[styles.tagText, selected.includes(tag) && styles.tagTextSelected]}>{tag}</Text>
            </TouchableOpacity>
          ))}
            <TouchableOpacity
    style={[styles.tag, showOther && styles.tagSelected]}
    onPress={() => setShowOther(v => !v)}
    activeOpacity={0.75}
    >
    <Text style={[styles.tagText, showOther && styles.tagTextSelected]}>Other</Text>
    </TouchableOpacity>
        </View>

{showOther && (
  <View style={styles.customRow}>
    <TextInput
      style={styles.customInput}
      placeholder="Describe the style you want..."
      placeholderTextColor="#AEAEA6"
      value={custom}
      onChangeText={setCustom}
      onSubmitEditing={addCustom}
      returnKeyType="done"
      autoFocus
    />
    <TouchableOpacity style={styles.addBtn} onPress={addCustom}>
      <Text style={styles.addBtnText}>Add</Text>
    </TouchableOpacity>
  </View>
)}

        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={save} activeOpacity={0.85}>
            <Text style={styles.saveText}>Update my feed</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFEF5' },
  scroll: { padding: 24 },
  emoji: { fontSize: 40, marginBottom: 12 },
  heading: { fontSize: 22, fontWeight: '700', color: '#1A1A1A', marginBottom: 6 },
  sub: { fontSize: 13, color: '#6B6B6B', marginBottom: 24 },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: '#E0E0D8', backgroundColor: '#fff',
  },
  tagSelected: { borderColor: '#2C5F2D', backgroundColor: '#F3FAF0' },
  tagText: { fontSize: 13, color: '#6B6B6B' },
  tagTextSelected: { color: '#2C5F2D', fontWeight: '600' },
  customRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  customInput: {
    flex: 1, borderWidth: 1.5, borderColor: '#E0E0D8', borderRadius: 12,
    padding: 12, fontSize: 14, color: '#1A1A1A', backgroundColor: '#fff',
  },
  addBtn: { backgroundColor: '#2C5F2D', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 32 },
  cancelBtn: {
    borderWidth: 1.5, borderColor: '#E0E0D8', borderRadius: 14,
    padding: 16, paddingHorizontal: 24, alignItems: 'center',
  },
  cancelText: { fontSize: 15, color: '#6B6B6B', fontWeight: '500' },
  saveBtn: { flex: 1, backgroundColor: '#2C5F2D', borderRadius: 14, padding: 16, alignItems: 'center' },
  saveText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});