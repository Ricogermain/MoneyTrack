// src/screens/RegisterScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform,
  Animated, StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../constants';
import { InputField, GradientButton } from '../components/UI';
import { useApp } from '../context/AppContext';
import { validateEmail, validatePassword } from '../utils';

const CURRENCIES = ['Ar', 'EUR', 'USD', 'GBP', 'XOF'];

export default function RegisterScreen({ navigation }) {
  const { register } = useApp();
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '', currency: 'Ar' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep]       = useState(1); // 1 = identité, 2 = préférences

  const slideX = useRef(new Animated.Value(0)).current;
  const formOp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(formOp, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const goToStep2 = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Nom requis';
    if (!validateEmail(form.email)) e.email = 'Email invalide';
    if (!validatePassword(form.password)) e.password = 'Au moins 6 caractères';
    if (form.password !== form.confirm) e.confirm = 'Les mots de passe ne correspondent pas';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    Animated.sequence([
      Animated.timing(slideX, { toValue: -400, duration: 250, useNativeDriver: true }),
      Animated.timing(slideX, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]).start();
    setStep(2);
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email,
        password: form.password,
        currency: form.currency,
        monthlyBudget: 0,
      });
    } catch (err) {
      Alert.alert('Inscription échouée', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#00CEC9', '#6C5CE7']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        <SafeAreaView>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => step === 2 ? setStep(1) : navigation.goBack()} style={styles.backBtn}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Inscription</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>
              {step === 1 ? 'Créez votre compte' : 'Vos préférences'}
            </Text>
            <Text style={styles.heroSub}>
              {step === 1 ? 'Étape 1 sur 2 — Vos informations' : 'Étape 2 sur 2 — Devise & budget'}
            </Text>
            {/* Step dots */}
            <View style={styles.stepDots}>
              {[1, 2].map((s) => (
                <View
                  key={s}
                  style={[styles.dot, step >= s && styles.dotActive]}
                />
              ))}
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <Animated.View style={[styles.formCard, { opacity: formOp }]}>
            {step === 1 ? (
              <>
                <InputField
                  label="Nom complet"
                  value={form.name}
                  onChangeText={(v) => update('name', v)}
                  placeholder="Jean Dupont"
                  icon="person"
                  autoCapitalize="words"
                  error={errors.name}
                />
                <InputField
                  label="Adresse email"
                  value={form.email}
                  onChangeText={(v) => update('email', v)}
                  placeholder="vous@exemple.com"
                  keyboardType="email-address"
                  icon="email"
                  error={errors.email}
                />
                <InputField
                  label="Mot de passe"
                  value={form.password}
                  onChangeText={(v) => update('password', v)}
                  placeholder="Minimum 6 caractères"
                  secureTextEntry
                  icon="lock"
                  error={errors.password}
                />
                <InputField
                  label="Confirmer le mot de passe"
                  value={form.confirm}
                  onChangeText={(v) => update('confirm', v)}
                  placeholder="Répétez votre mot de passe"
                  secureTextEntry
                  icon="lock-outline"
                  error={errors.confirm}
                />
                <GradientButton
                  label="Continuer"
                  onPress={goToStep2}
                  icon="arrow-forward"
                  colors={['#00CEC9', '#6C5CE7']}
                  style={{ marginTop: 8 }}
                />
              </>
            ) : (
              <>
                <Text style={styles.label}>Devise principale</Text>
                <View style={styles.currencyRow}>
                  {CURRENCIES.map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.currencyBtn, form.currency === c && styles.currencyBtnActive]}
                      onPress={() => update('currency', c)}
                    >
                      <Text style={[
                        styles.currencyText,
                        form.currency === c && styles.currencyTextActive,
                      ]}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.infoBox}>
                  <MaterialIcons name="info-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.infoText}>
                    Vous pourrez définir votre budget mensuel dans les paramètres après l'inscription.
                  </Text>
                </View>

                <GradientButton
                  label="Créer mon compte"
                  onPress={handleRegister}
                  loading={loading}
                  icon="check-circle"
                  colors={['#00CEC9', '#6C5CE7']}
                  style={{ marginTop: 16 }}
                />
              </>
            )}

            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.loginText}>
                Déjà un compte ?{' '}
                <Text style={{ color: COLORS.primary, ...FONTS.semiBold }}>Se connecter</Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: { paddingBottom: 30, paddingHorizontal: 20 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingVertical: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: SIZES.lg, ...FONTS.semiBold, color: COLORS.white },
  heroText: { marginTop: 16, marginBottom: 10, paddingHorizontal: 4 },
  heroTitle: { fontSize: SIZES.xxl, ...FONTS.bold, color: COLORS.white },
  heroSub: { fontSize: SIZES.md, color: 'rgba(255,255,255,0.75)', marginTop: 4, ...FONTS.regular },
  stepDots: { flexDirection: 'row', gap: 8, marginTop: 12 },
  dot: { width: 24, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotActive: { backgroundColor: COLORS.white, width: 40 },
  formCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    marginTop: -20, flex: 1, padding: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 8,
  },
  label: { fontSize: SIZES.sm, ...FONTS.medium, color: COLORS.gray700, marginBottom: 10 },
  currencyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  currencyBtn: {
    paddingHorizontal: 20, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.gray200,
    backgroundColor: COLORS.gray100,
  },
  currencyBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '15' },
  currencyText: { fontSize: SIZES.md, ...FONTS.medium, color: COLORS.gray600 },
  currencyTextActive: { color: COLORS.primary },
  infoBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12, padding: 14, marginBottom: 8,
  },
  infoText: { flex: 1, fontSize: SIZES.sm, color: COLORS.gray700, ...FONTS.regular, lineHeight: 20 },
  loginLink: { alignItems: 'center', marginTop: 20 },
  loginText: { fontSize: SIZES.sm, color: COLORS.gray600, ...FONTS.regular },
});
