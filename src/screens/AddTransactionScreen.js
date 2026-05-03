// src/screens/AddTransactionScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Animated, TextInput,
  StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES, CATEGORIES } from '../constants';
import { GradientButton } from '../components/UI';
import { useApp } from '../context/AppContext';

export default function AddTransactionScreen({ navigation, route }) {
  const { addTransaction, updateTransaction, deleteTransaction, user } = useApp();
  const existing = route.params?.transaction;
  const defaultType = route.params?.defaultType || 'expense';

  const [type, setType]           = useState(existing?.type || defaultType);
  const [amount, setAmount]       = useState(existing ? String(existing.amount) : '');
  const [category, setCategory]   = useState(existing?.category || 'food');
  const [note, setNote]           = useState(existing?.note || '');
  const [date, setDate]           = useState(existing?.date?.slice(0, 10) || new Date().toISOString().slice(0, 10));
  const [loading, setLoading]     = useState(false);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const formOp    = useRef(new Animated.Value(0)).current;
  const amountScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(formOp, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const switchType = (t) => {
    if (t === type) return;
    Animated.sequence([
      Animated.timing(slideAnim, { toValue: t === 'income' ? 1 : -1, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]).start();
    setType(t);
    // Reset category if incompatible
    const cat = CATEGORIES.find((c) => c.id === category);
    if (cat && cat.type !== 'both' && cat.type !== t) setCategory('other');
  };

  const pulseAmount = () => {
    Animated.sequence([
      Animated.spring(amountScale, { toValue: 1.04, useNativeDriver: true, speed: 80 }),
      Animated.spring(amountScale, { toValue: 1, useNativeDriver: true, speed: 80 }),
    ]).start();
  };

  const filteredCategories = CATEGORIES.filter((c) => c.type === 'both' || c.type === type);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Montant invalide', 'Veuillez entrer un montant valide.');
      return;
    }
    setLoading(true);
    try {
      const tx = {
        type,
        amount: parseFloat(amount),
        category,
        note: note.trim(),
        date,
      };
      if (existing) {
        updateTransaction({ ...existing, ...tx });
      } else {
        addTransaction(tx);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  };

  const gradientColors = type === 'income'
    ? [COLORS.success, '#00a381']
    : [COLORS.danger, '#b02222'];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={gradientColors} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <SafeAreaView>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <MaterialIcons name="close" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {existing ? 'Modifier' : type === 'income' ? 'Nouveau revenu' : 'Nouvelle dépense'}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Type toggle */}
          {!existing && (
            <View style={styles.typeToggle}>
              {[
                { id: 'expense', label: 'Dépense', icon: 'trending-down' },
                { id: 'income',  label: 'Revenu',  icon: 'trending-up' },
              ].map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.typeBtn, type === t.id && styles.typeBtnActive]}
                  onPress={() => switchType(t.id)}
                >
                  <MaterialIcons
                    name={t.icon}
                    size={16}
                    color={type === t.id ? gradientColors[0] : 'rgba(255,255,255,0.6)'}
                  />
                  <Text style={[styles.typeBtnText, type === t.id && { color: gradientColors[0] }]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Amount input */}
          <Animated.View style={[styles.amountArea, { transform: [{ scale: amountScale }] }]}>
            <Text style={styles.amountCurrency}>{user?.currency || 'Ar'}</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={(v) => { setAmount(v); pulseAmount(); }}
              placeholder="0"
              placeholderTextColor="rgba(255,255,255,0.4)"
              keyboardType="decimal-pad"
              maxLength={12}
            />
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: formOp }}>
            {/* Category */}
            <Text style={styles.sectionLabel}>Catégorie</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {filteredCategories.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={[
                    styles.catBtn,
                    category === c.id && { borderColor: c.color, borderWidth: 2, backgroundColor: c.bg },
                  ]}
                  onPress={() => { setCategory(c.id); }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.catIcon, { backgroundColor: c.bg }]}>
                    <MaterialIcons name={c.icon} size={20} color={c.color} />
                  </View>
                  <Text style={[
                    styles.catLabel,
                    category === c.id && { color: c.color, ...FONTS.semiBold },
                  ]}>
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Note */}
            <Text style={styles.sectionLabel}>Note (optionnel)</Text>
            <View style={styles.noteBox}>
              <MaterialIcons name="notes" size={20} color={COLORS.gray400} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                placeholder="Ajouter une description..."
                placeholderTextColor={COLORS.gray400}
                multiline
                maxLength={120}
                autoCapitalize="sentences"
              />
            </View>

            {/* Date */}
            <Text style={styles.sectionLabel}>Date</Text>
            <View style={styles.dateBox}>
              <MaterialIcons name="calendar-today" size={20} color={COLORS.gray400} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.dateInput}
                value={date}
                onChangeText={setDate}
                placeholder="AAAA-MM-JJ"
                placeholderTextColor={COLORS.gray400}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            </View>

            <GradientButton
              label={existing ? 'Mettre à jour' : 'Enregistrer'}
              onPress={handleSave}
              loading={loading}
              colors={gradientColors}
              icon={existing ? 'save' : 'check'}
              style={{ marginTop: 8 }}
            />

            {existing && (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => {
                  Alert.alert('Supprimer', 'Voulez-vous supprimer cette transaction ?', [
                    { text: 'Annuler', style: 'cancel' },
                    {
                      text: 'Supprimer', style: 'destructive',
                      onPress: () => {
                        deleteTransaction(existing.id);
                        navigation.goBack();
                      },
                    },
                  ]);
                }}
              >
                <MaterialIcons name="delete-outline" size={18} color={COLORS.danger} />
                <Text style={styles.deleteBtnText}>Supprimer cette transaction</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 20, paddingBottom: 24 },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingVertical: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: SIZES.lg, ...FONTS.semiBold, color: COLORS.white },
  typeToggle: {
    flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 12, padding: 4, marginBottom: 20,
  },
  typeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 10,
  },
  typeBtnActive: { backgroundColor: COLORS.white },
  typeBtnText: { fontSize: SIZES.sm, ...FONTS.semiBold, color: 'rgba(255,255,255,0.7)' },
  amountArea: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  amountCurrency: { fontSize: SIZES.xxl, color: 'rgba(255,255,255,0.7)', marginRight: 8, ...FONTS.medium, marginTop: 8 },
  amountInput: {
    fontSize: 52, ...FONTS.bold, color: COLORS.white,
    minWidth: 80, textAlign: 'center',
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionLabel: { fontSize: SIZES.sm, ...FONTS.semiBold, color: COLORS.gray600, marginBottom: 10 },
  catBtn: {
    alignItems: 'center', marginRight: 10, paddingVertical: 10, paddingHorizontal: 14,
    backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.gray200,
    minWidth: 80,
  },
  catIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  catLabel: { fontSize: SIZES.xs, ...FONTS.medium, color: COLORS.gray600, textAlign: 'center' },
  noteBox: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: COLORS.white, borderRadius: 14, padding: 14,
    borderWidth: 1.5, borderColor: COLORS.gray200, marginBottom: 20,
  },
  noteInput: { flex: 1, fontSize: SIZES.md, color: COLORS.black, ...FONTS.regular, minHeight: 60 },
  dateBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 14, padding: 14,
    borderWidth: 1.5, borderColor: COLORS.gray200, marginBottom: 20,
  },
  dateInput: { flex: 1, fontSize: SIZES.md, color: COLORS.black, ...FONTS.regular },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginTop: 16, paddingVertical: 14,
    borderRadius: 14, backgroundColor: COLORS.danger + '10',
  },
  deleteBtnText: { fontSize: SIZES.sm, color: COLORS.danger, ...FONTS.semiBold },
});
