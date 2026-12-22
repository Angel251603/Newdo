import {
  View, Text, StyleSheet, Image, ScrollView,
  TouchableOpacity, Modal, Dimensions, SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
  interpolate, Extrapolation, runOnJS,
} from 'react-native-reanimated';
import { useState, useCallback, useMemo, useEffect } from 'react';
import { useClientPrefs } from '../../lib/ClientPrefs';

const { width: SCREEN_W } = Dimensions.get('window');
const THRESHOLD = SCREEN_W * 0.28;

type Stylist = {
  id: string;
  name: string;
  city: string;
  state: string;
  priceMin: number;
  priceMax: number;
  distance: number;
  specialties: string[];
  bio: string;
  photo: string;
  portfolio: string[];
  likesYou: boolean; // fake "they already swiped right on you" for testing matches
};

// Temporary fake data until Supabase is connected
const STYLISTS: Stylist[] = [
  {
    id: '1', name: 'Amara J.', city: 'Starkville', state: 'MS',
    priceMin: 60, priceMax: 180, distance: 4,
    specialties: ['Braids', 'Faux Locs', 'Protective Styles'],
    bio: 'Braider with 6 years of experience. I love a clean part and a client who falls asleep in my chair. ✨',
    photo: 'https://picsum.photos/seed/amara/600/800',
    portfolio: [
      'https://picsum.photos/seed/a1/300/300',
      'https://picsum.photos/seed/a2/300/300',
      'https://picsum.photos/seed/a3/300/300',
      'https://picsum.photos/seed/a4/300/300',
    ],
    likesYou: true,
  },
  {
    id: '2', name: 'Tiana R.', city: 'Columbus', state: 'MS',
    priceMin: 40, priceMax: 120, distance: 22,
    specialties: ['Silk Press', 'Natural Styles', 'Cuts & Trims'],
    bio: 'Healthy hair first, always. Silk presses that last and trims that actually look like a trim.',
    photo: 'https://picsum.photos/seed/tiana/600/800',
    portfolio: [
      'https://picsum.photos/seed/t1/300/300',
      'https://picsum.photos/seed/t2/300/300',
      'https://picsum.photos/seed/t3/300/300',
    ],
    likesYou: false,
  },
  {
    id: '3', name: 'Imani K.', city: 'West Point', state: 'MS',
    priceMin: 80, priceMax: 250, distance: 18,
    specialties: ['Locs', 'Sisterlocks', 'Twist Out'],
    bio: 'Loc specialist. Starter locs, retwists, and maintenance. Patience is my love language.',
    photo: 'https://picsum.photos/seed/imani/600/800',
    portfolio: [
      'https://picsum.photos/seed/i1/300/300',
      'https://picsum.photos/seed/i2/300/300',
      'https://picsum.photos/seed/i3/300/300',
      'https://picsum.photos/seed/i4/300/300',
      'https://picsum.photos/seed/i5/300/300',
    ],
    likesYou: true,
  },
];

export default function Feed() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [matched, setMatched] = useState<Stylist | null>(null);
  const translateX = useSharedValue(0);

  const { wantedStyles, setWantedStyles } = useClientPrefs();

// Only show stylists who offer at least one style the client wants
const visible = useMemo(
  () =>
    STYLISTS.filter(
      s => wantedStyles.length === 0 || s.specialties.some(t => wantedStyles.includes(t))
    ),
  [wantedStyles]
);

// Start the stack over whenever the client changes their styles
useEffect(() => {
  setIndex(0);
  translateX.value = 0;
}, [wantedStyles]);

const stylist = visible[index];

  const finishSwipe = useCallback((dir: 'left' | 'right') => {
    const swiped = visible[index];
    if (dir === 'right' && swiped?.likesYou) setMatched(swiped);
    translateX.value = 0;
    setIndex(i => i + 1);
  }, [index,visible, translateX]);

  const flyOff = (dir: 'left' | 'right') => {
    translateX.value = withTiming(
      dir === 'right' ? SCREEN_W * 1.5 : -SCREEN_W * 1.5,
      { duration: 250 },
      finished => { if (finished) runOnJS(finishSwipe)(dir); }
    );
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-15, 15]) // only start when dragging sideways...
    .failOffsetY([-12, 12])   // ...so vertical scrolling still works
    .onUpdate(e => { translateX.value = e.translationX; })
    .onEnd(e => {
      if (e.translationX > THRESHOLD) {
        translateX.value = withTiming(SCREEN_W * 1.5, { duration: 250 }, f => {
          if (f) runOnJS(finishSwipe)('right');
        });
      } else if (e.translationX < -THRESHOLD) {
        translateX.value = withTiming(-SCREEN_W * 1.5, { duration: 250 }, f => {
          if (f) runOnJS(finishSwipe)('left');
        });
      } else {
        translateX.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${interpolate(translateX.value, [-SCREEN_W, 0, SCREEN_W], [-12, 0, 12])}deg` },
    ],
  }));
  const likeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));
  const nopeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.logo}>NewDo</Text>
      <View style={styles.chipsRow}>
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={{ gap: 8, paddingHorizontal: 16, alignItems: 'center' }}
  >
    {wantedStyles.map(t => (
      <TouchableOpacity
        key={t}
        style={styles.chip}
        onPress={() => setWantedStyles(wantedStyles.filter(x => x !== t))}
      >
        <Text style={styles.chipText}>{t}  ✕</Text>
      </TouchableOpacity>
    ))}
    <TouchableOpacity
      style={[styles.chip, styles.chipAdd]}
      onPress={() => router.push('/(tabs)/EditStyles')}
    >
      <Text style={styles.chipAddText}>+ Edit styles</Text>
    </TouchableOpacity>
  </ScrollView>
</View>

      {stylist ? (
        <>
          <GestureDetector gesture={pan}>
            <Animated.View key={stylist.id} style={[styles.card, cardStyle]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Image source={{ uri: stylist.photo }} style={styles.hero} />

                <View style={styles.body}>
                  <Text style={styles.name}>{stylist.name}</Text>
                  <Text style={styles.meta}>
                    📍 {stylist.city}, {stylist.state} · {stylist.distance} mi away
                  </Text>

                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>PRICE RANGE</Text>
                    <Text style={styles.price}>${stylist.priceMin} – ${stylist.priceMax}</Text>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>SPECIALTIES</Text>
                    <View style={styles.tagsWrap}>
                      {stylist.specialties.map(t => (
                        <View key={t} style={styles.tag}>
                          <Text style={styles.tagText}>{t}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>ABOUT</Text>
                    <Text style={styles.bio}>{stylist.bio}</Text>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>PORTFOLIO</Text>
                    <View style={styles.grid}>
                      {stylist.portfolio.map((uri, i) => (
                        <Image key={i} source={{ uri }} style={styles.gridPhoto} />
                      ))}
                    </View>
                  </View>
                </View>
              </ScrollView>

              {/* Swipe stamps */}
              <Animated.View style={[styles.stamp, styles.stampLike, likeStyle]} pointerEvents="none">
                <Text style={styles.stampLikeText}>✓</Text>
              </Animated.View>
              <Animated.View style={[styles.stamp, styles.stampNope, nopeStyle]} pointerEvents="none">
                <Text style={styles.stampNopeText}>✕</Text>
              </Animated.View>
            </Animated.View>
          </GestureDetector>

          <View style={styles.actions}>
            <TouchableOpacity style={[styles.circleBtn, styles.nopeBtn]} onPress={() => flyOff('left')}>
              <Text style={styles.nopeBtnText}>✕</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.circleBtn, styles.likeBtn]} onPress={() => flyOff('right')}>
              <Text style={styles.likeBtnText}>✓</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>✂️</Text>
          <Text style={styles.emptyTitle}>You're all caught up!</Text>
          <Text style={styles.emptySub}>Check back soon — new stylists join every day.</Text>
        </View>
      )}

      {/* Match screen */}
      <Modal visible={!!matched} transparent animationType="fade">
        <View style={styles.matchOverlay}>
          <Text style={styles.matchTitle}>It's a match!</Text>
          <Text style={styles.matchSub}>
            You and {matched?.name} both said yes 🎉
          </Text>

          <View style={styles.matchPhotos}>
            <View style={styles.matchCircle}>
              <Text style={{ fontSize: 44 }}>🙂</Text>
            </View>
            <View style={[styles.matchCircle, { marginLeft: -24 }]}>
              {matched && <Image source={{ uri: matched.photo }} style={styles.matchPhoto} />}
            </View>
          </View>

          <TouchableOpacity
            style={styles.matchPrimary}
            onPress={() => setMatched(null)} // will open chat once chat exists
          >
            <Text style={styles.matchPrimaryText}>Send a message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.matchSecondary} onPress={() => setMatched(null)}>
            <Text style={styles.matchSecondaryText}>Keep browsing</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFEF5', alignItems: 'center' },
  logo: {
    fontFamily: 'DancingScript_600SemiBold',
    fontSize: 30, color: '#2C5F2D', marginTop: 12, marginBottom: 10,
  },
  card: {
    flex: 1, width: SCREEN_W - 32, backgroundColor: '#fff',
    borderRadius: 24, overflow: 'hidden',
    borderWidth: 1, borderColor: '#E0E0D8',
  },
  hero: { width: '100%', height: 420, backgroundColor: '#EAF7E4' },
  body: { padding: 20 },
  name: { fontSize: 26, fontWeight: '700', color: '#1A1A1A' },
  meta: { fontSize: 13, color: '#6B6B6B', marginTop: 4 },
  section: { marginTop: 22 },
  sectionLabel: { fontSize: 11, letterSpacing: 1, color: '#AEAEA6', fontWeight: '600', marginBottom: 8 },
  price: { fontSize: 20, fontWeight: '700', color: '#2C5F2D' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: '#F3FAF0', borderWidth: 1, borderColor: '#CDE77F',
  },
  tagText: { fontSize: 12, color: '#2C5F2D', fontWeight: '600' },
  bio: { fontSize: 14, color: '#1A1A1A', lineHeight: 21 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridPhoto: { width: (SCREEN_W - 32 - 40 - 16) / 3, aspectRatio: 1, borderRadius: 10, backgroundColor: '#EAF7E4' },

  stamp: {
    position: 'absolute', top: 40, width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', borderWidth: 5, backgroundColor: 'rgba(255,255,255,0.9)',
  },
  stampLike: { left: 24, borderColor: '#2C5F2D', transform: [{ rotate: '-12deg' }] },
  stampNope: { right: 24, borderColor: '#D64545', transform: [{ rotate: '12deg' }] },
  stampLikeText: { fontSize: 44, color: '#2C5F2D', fontWeight: '800' },
  stampNopeText: { fontSize: 40, color: '#D64545', fontWeight: '800' },

  actions: { flexDirection: 'row', gap: 32, paddingVertical: 16 },
  circleBtn: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center', borderWidth: 2,
  },
  nopeBtn: { borderColor: '#D64545' },
  likeBtn: { borderColor: '#2C5F2D', backgroundColor: '#2C5F2D' },
  nopeBtnText: { fontSize: 26, color: '#D64545', fontWeight: '700' },
  likeBtnText: { fontSize: 28, color: '#fff', fontWeight: '700' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C5F2D' },
  emptySub: { fontSize: 13, color: '#6B6B6B', textAlign: 'center', marginTop: 6 },

  matchOverlay: {
    flex: 1, backgroundColor: 'rgba(44,95,45,0.97)',
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32,
  },
  matchTitle: { fontFamily: 'DancingScript_600SemiBold', fontSize: 52, color: '#F9E784' },
  matchSub: { fontSize: 15, color: '#fff', marginTop: 8, marginBottom: 32 },
  matchPhotos: { flexDirection: 'row', marginBottom: 40 },
  matchCircle: {
    width: 110, height: 110, borderRadius: 55, backgroundColor: '#CDE77F',
    borderWidth: 4, borderColor: '#FFFEF5', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  matchPhoto: { width: '100%', height: '100%' },
  matchPrimary: {
    width: '100%', backgroundColor: '#F9E784', borderRadius: 14, padding: 16, alignItems: 'center',
  },
  matchPrimaryText: { fontSize: 15, fontWeight: '700', color: '#2C5F2D' },
  matchSecondary: { padding: 16, marginTop: 4 },
  matchSecondaryText: { fontSize: 14, color: '#fff' },
  chipsRow: { height: 40, alignSelf: 'stretch', marginBottom: 10 },
chip: {
  paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16,
  backgroundColor: '#F3FAF0', borderWidth: 1, borderColor: '#2C5F2D',
},
chipText: { fontSize: 12, color: '#2C5F2D', fontWeight: '600' },
chipAdd: { backgroundColor: '#CDE77F', borderColor: '#CDE77F' },
chipAddText: { fontSize: 12, color: '#2C5F2D', fontWeight: '700' },
});