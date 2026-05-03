// src/screens/LoginScreen.js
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
import { validateEmail } from '../utils';

export default function LoginScreen({ navigation }) {
  const { login } = useApp();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);

  const headerY  = useRef(new Animated.Value(-50)).current;
  const headerOp = useRef(new Animated.Value(0)).current;
  const formOp   = useRef(new Animated.Value(0)).current;
  const formY    = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headerOp, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(headerY,  { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(formOp, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(formY,  { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const validate = () => {
    const e = {};
    if (!validateEmail(email)) e.email = 'Email invalide';
    if (!password) e.password = 'Mot de passe requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login({ email, password });
    } catch (err) {
      Alert.alert('Connexion échouée', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header gradient */}
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={styles.headerGradient}
      >
        <SafeAreaView>
          <Animated.View
            style={[styles.header, { opacity: headerOp, transform: [{ translateY: headerY }] }]}
          >
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Connexion</Text>
            <View style={{ width: 40 }} />
          </Animated.View>

          <Animated.View
            style={[styles.heroText, { opacity: headerOp, transform: [{ translateY: headerY }] }]}
          >
            <Text style={styles.heroTitle}>Bon retour !</Text>
            <Text style={styles.heroSub}>Connectez-vous à votre compte</Text>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      {/* Form card */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[styles.formCard, { opacity: formOp, transform: [{ translateY: formY }] }]}
          >
            <InputField
              label="Adresse email"
              value={email}
              onChangeText={setEmail}
              placeholder="vous@exemple.com"
              keyboardType="email-address"
              icon="email"
              error={errors.email}
            />
            <InputField
              label="Mot de passe"
              value={password}
              onChangeText={setPassword}
              placeholder="Votre mot de passe"
              secureTextEntry
              icon="lock"
              error={errors.password}
            />

            <GradientButton
              label="Se connecter"
              onPress={handleLogin}
              loading={loading}
              icon="login"
              style={{ marginTop: 8 }}
            />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ou</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.registerLink}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.registerText}>
                Pas encore de compte ?{' '}
                <Text style={{ color: COLORS.primary, ...FONTS.semiBold }}>
                  Créer un compte
                </Text>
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
  formCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -20,
    flex: 1,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
  },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.gray200 },
  dividerText: { marginHorizontal: 12, color: COLORS.gray500, fontSize: SIZES.sm, ...FONTS.regular },
  registerLink: { alignItems: 'center' },
  registerText: { fontSize: SIZES.sm, color: COLORS.gray600, ...FONTS.regular },
});
