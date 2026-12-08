import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import ScissorsIcon from '../../assets/scissors.svg';
import type { UserRole } from '../../types/index';

function DoodleScissors({ size = 22 }: { size?: number }) {
  return <ScissorsIcon width={size} height={size} />;
}

function ClientIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Circle cx="12" cy="8" r="4" stroke="#2C5F2D" strokeWidth="1.8" fill="none" />
      <Path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#2C5F2D" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

function CheckIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 12 12">
      <Path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function RoleCard({
  title,
  description,
  selected,
  onPress,
  icon,
}: {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  icon: 'client' | 'stylist';
}) {
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.cardIcon, selected && styles.cardIconSelected]}>
        {icon === 'stylist' ? <DoodleScissors size={20} /> : <ClientIcon />}
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDesc}>{description}</Text>
      </View>
      {selected && (
        <View style={styles.check}>
          <CheckIcon />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function RoleSelect() {
  const router = useRouter();
  const [selected, setSelected] = useState<UserRole | null>(null);

  const handleContinue = () => {
    if (!selected) return;
    if (selected === 'client') router.push('/(auth)/ClientOnboarding');
    else router.push('/(auth)/StylistOnboarding');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.logoRow}>
          <DoodleScissors size={26} />
          <Text style={styles.logoText}>NewDo</Text>
        </View>
        <Text style={styles.tagline}>find your newdo</Text>

        <Text style={styles.prompt}>I am a…</Text>

        <View style={styles.cards}>
          <RoleCard
            title="Client"
            description="Find stylists that match your vibe & budget"
            selected={selected === 'client'}
            onPress={() => setSelected('client')}
            icon="client"
          />
          <RoleCard
            title="Stylist"
            description="Showcase your work and grow your clientele"
            selected={selected === 'stylist'}
            onPress={() => setSelected('stylist')}
            icon="stylist"
          />
        </View>

        <TouchableOpacity
          style={[styles.btn, !selected && styles.btnDisabled]}
          onPress={handleContinue}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Text style={[styles.btnText, !selected && styles.btnTextDisabled]}>
            Continue
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerNote}>You can change this later in settings</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFEF5' },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    alignItems: 'center',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoText: {
    fontFamily: 'DancingScript_600SemiBold',
    fontSize: 34,
    color: '#2C5F2D',
  },
  tagline: { fontSize: 13, color: '#6B6B6B', marginTop: 4, letterSpacing: 0.3 },
  prompt: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1A1A1A',
    marginTop: 36,
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  cards: { width: '100%', gap: 12 },
  card: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E0E0D8',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardSelected: { borderColor: '#2C5F2D', backgroundColor: '#F3FAF0' },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EAF7E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconSelected: { backgroundColor: '#CDE77F' },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '500', color: '#1A1A1A' },
  cardDesc: { fontSize: 12, color: '#6B6B6B', marginTop: 2 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#2C5F2D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    width: '100%',
    backgroundColor: '#2C5F2D',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  btnDisabled: { backgroundColor: '#E8E8E0' },
  btnText: { fontSize: 15, fontWeight: '500', color: '#fff' },
  btnTextDisabled: { color: '#AEAEA6' },
  footerNote: { fontSize: 11, color: '#AEAEA6', marginTop: 12 },
});