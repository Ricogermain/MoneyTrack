// src/screens/OnboardingScreen.js
import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions,
  TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants';

const { width, height } = Dimensions.get('window');

const FEATURES = [
  { icon: 'account-balance-wallet', label: 'Suivez vos revenus', color: COLORS.accent },
  { icon: 'trending-down',          label: 'Gérez vos dépenses', color: COLORS.warning },
  { icon: 'bar-chart',              label: 'Analysez vos stats',  color: COLORS.secondary },
];

export default function OnboardingScreen({ navigation }) {
  const logoScale   = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY       = useRef(new Animated.Value(30)).current;
  const featuresY   = useRef(new Animated.Value(50)).current;
  const featuresOp  = useRef(new Animated.Value(0)).current;
  const btnOpacity  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale,   { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(textY,       { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(featuresOp, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(featuresY,  { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
      Animated.timing(btnOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary, '#8B7FF0']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Decorative circles */}
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />

        {/* Logo */}
        <Animated.View
          style={[styles.logoArea, {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          }]}
        >
          <View style={styles.logoBox}>
            <MaterialIcons name="account-balance-wallet" size={48} color={COLORS.primary} />
          </View>
          <Animated.View style={{ opacity: textOpacity, transform: [{ translateY: textY }] }}>
            <Text style={styles.appName}>MoneyTrack</Text>
            <Text style={styles.tagline}>Votre argent, sous contrôle</Text>
          </Animated.View>
        </Animated.View>

        {/* Feature pills */}
        <Animated.View
          style={[styles.features, {
            opacity: featuresOp,
            transform: [{ translateY: featuresY }],
          }]}
        >
          {FEATURES.map((f) => (
            <View key={f.icon} style={styles.featurePill}>
              <View style={[styles.featureIconBox, { backgroundColor: f.color + '30' }]}>
                <MaterialIcons name={f.icon} size={18} color={f.color} />
              </View>
              <Text style={styles.featureLabel}>{f.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Buttons */}
        <Animated.View style={[styles.btnArea, { opacity: btnOpacity }]}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => navigation.navigate('Register')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnPrimaryText}>Créer un compte</Text>
            <MaterialIcons name="arrow-forward" size={18} color={COLORS.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnSecondaryText}>Se connecter</Text>
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, justifyContent: 'space-between', paddingVertical: 60, paddingHorizontal: 28 },
  circle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.06)' },
  circle1: { width: 300, height: 300, top: -80, right: -80 },
  circle2: { width: 200, height: 200, bottom: 120, left: -60 },
  circle3: { width: 120, height: 120, top: 180, left: 20 },
  logoArea: { alignItems: 'center', marginTop: 40 },
  logoBox: {
    width: 96, height: 96, borderRadius: 28,
    backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2, shadowRadius: 16, elevation: 12,
  },
  appName: {
    fontSize: 34, ...FONTS.bold, color: COLORS.white,
    textAlign: 'center', letterSpacing: 0.5,
  },
  tagline: {
    fontSize: SIZES.base, color: 'rgba(255,255,255,0.75)',
    textAlign: 'center', marginTop: 8, ...FONTS.regular,
  },
  features: { gap: 12 },
  featurePill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 50, paddingVertical: 12, paddingHorizontal: 18,
  },
  featureIconBox: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  featureLabel: { fontSize: SIZES.md, color: COLORS.white, ...FONTS.medium },
  btnArea: { gap: 12 },
  btnPrimary: {
    backgroundColor: COLORS.white, borderRadius: 14, height: 54,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  btnPrimaryText: { fontSize: SIZES.base, ...FONTS.semiBold, color: COLORS.primary },
  btnSecondary: {
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 14, height: 54, alignItems: 'center', justifyContent: 'center',
  },
  btnSecondaryText: { fontSize: SIZES.base, ...FONTS.semiBold, color: COLORS.white },
});
