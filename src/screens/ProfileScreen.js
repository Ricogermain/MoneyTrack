// src/screens/ProfileScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, StatusBar, Alert, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../constants';
import { useApp } from '../context/AppContext';
import { InputField, GradientButton, Card } from '../components/UI';
import { formatAmount } from '../utils';

export default function ProfileScreen() {
  const { user, logout, updateUser, transactions, getTotalIncome, getTotalExpense } = useApp();
  const [editing, setEditing]         = useState(false);
  const [name, setName]               = useState(user?.name || '');
  const [budget, setBudget]           = useState(String(user?.monthlyBudget || ''));
  const [loading, setLoading]         = useState(false);

  const headerOp = useRef(new Animated.Value(0)).current;
  const contentY = useRef(new Animated.Value(30)).current;
  const contentOp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOp, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(contentOp, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(contentY, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Erreur', 'Le nom est requis.'); return; }
    setLoading(true);
    try {
      await updateUser({ name: name.trim(), monthlyBudget: parseFloat(budget) || 0 });
      setEditing(false);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: logout },
    ]);
  };

  const income  = getTotalIncome();
  const expense = getTotalExpense();
  const balance = income - expense;
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : '';

  const MENU_ITEMS = [
    { icon: 'edit',             label: 'Modifier le profil',   onPress: () => setEditing(!editing), color: COLORS.primary },
    { icon: 'lock-outline',     label: 'Changer le mot de passe', onPress: () => Alert.alert('Info', 'Fonctionnalité à venir.'), color: COLORS.gray600 },
    { icon: 'info-outline',     label: 'À propos',             onPress: () => Alert.alert('MoneyTrack', 'Version 1.0.0\nJuste un projet test\nDéveloppé par Germain Rico\nTél: 0388217046\nEmail: ricogermain500@gmail.com\n'), color: COLORS.gray600 },
    { icon: 'logout',           label: 'Se déconnecter',       onPress: handleLogout, color: COLORS.danger },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        <SafeAreaView>
          <Animated.View style={[styles.profileHeader, { opacity: headerOp }]}>
            <View style={styles.avatarLarge}>
              <Text style={styles.avatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
            </View>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <Text style={styles.profileSince}>Membre depuis {memberSince}</Text>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: contentOp, transform: [{ translateY: contentY }] }}>
          {/* Stats summary */}
          <Card style={{ marginBottom: 16 }}>
            <Text style={styles.sectionTitle}>Résumé financier</Text>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{transactions.length}</Text>
                <Text style={styles.statLabel}>Transactions</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: COLORS.success }]}>
                  {formatAmount(income, user?.currency)}
                </Text>
                <Text style={styles.statLabel}>Revenus</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: COLORS.danger }]}>
                  {formatAmount(expense, user?.currency)}
                </Text>
                <Text style={styles.statLabel}>Dépenses</Text>
              </View>
            </View>
          </Card>

          {/* Edit form */}
          {editing && (
            <Card style={{ marginBottom: 16 }}>
              <Text style={styles.sectionTitle}>Modifier le profil</Text>
              <InputField
                label="Nom complet"
                value={name}
                onChangeText={setName}
                icon="person"
                autoCapitalize="words"
              />
              <InputField
                label={`Budget mensuel (${user?.currency || 'Ar'})`}
                value={budget}
                onChangeText={setBudget}
                icon="account-balance-wallet"
                keyboardType="decimal-pad"
              />
              <View style={styles.editBtns}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => { setEditing(false); setName(user?.name); setBudget(String(user?.monthlyBudget || '')); }}
                >
                  <Text style={styles.cancelText}>Annuler</Text>
                </TouchableOpacity>
                <GradientButton
                  label="Enregistrer"
                  onPress={handleSave}
                  loading={loading}
                  icon="save"
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          )}

          {/* Settings info */}
          <Card style={{ marginBottom: 16 }}>
            <Text style={styles.sectionTitle}>Paramètres</Text>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: COLORS.primary + '15' }]}>
                  <MaterialIcons name="account-balance-wallet" size={18} color={COLORS.primary} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Budget mensuel</Text>
                  <Text style={styles.settingValue}>
                    {user?.monthlyBudget > 0
                      ? formatAmount(user.monthlyBudget, user?.currency)
                      : 'Non défini'}
                  </Text>
                </View>
              </View>
            </View>
            <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: COLORS.secondary + '15' }]}>
                  <MaterialIcons name="language" size={18} color={COLORS.secondary} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Devise</Text>
                  <Text style={styles.settingValue}>{user?.currency || 'Ar'}</Text>
                </View>
              </View>
            </View>
          </Card>

          {/* Menu */}
          <Card>
            {MENU_ITEMS.map((item, idx) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.menuItem, idx === MENU_ITEMS.length - 1 && { borderBottomWidth: 0 }]}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                  <MaterialIcons name={item.icon} size={20} color={item.color} />
                </View>
                <Text style={[styles.menuLabel, { color: item.color === COLORS.danger ? COLORS.danger : COLORS.black }]}>
                  {item.label}
                </Text>
                <MaterialIcons name="chevron-right" size={20} color={COLORS.gray300} />
              </TouchableOpacity>
            ))}
          </Card>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { paddingHorizontal: 20, paddingBottom: 30 },
  profileHeader: { alignItems: 'center', paddingVertical: 20 },
  avatarLarge: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    marginBottom: 14,
  },
  avatarText: { fontSize: 32, ...FONTS.bold, color: COLORS.white },
  profileName: { fontSize: SIZES.xl, ...FONTS.bold, color: COLORS.white },
  profileEmail: { fontSize: SIZES.sm, color: 'rgba(255,255,255,0.7)', marginTop: 4, ...FONTS.regular },
  profileSince: { fontSize: SIZES.xs, color: 'rgba(255,255,255,0.5)', marginTop: 4, ...FONTS.regular },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40, marginTop: -16 },
  sectionTitle: { fontSize: SIZES.md, ...FONTS.semiBold, color: COLORS.black, marginBottom: 14 },
  statsRow: { flexDirection: 'row' },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: SIZES.md, ...FONTS.bold, color: COLORS.black },
  statLabel: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2, ...FONTS.regular },
  editBtns: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: {
    paddingHorizontal: 20, borderRadius: 14, height: 50,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.gray100, borderWidth: 1, borderColor: COLORS.gray200,
  },
  cancelText: { fontSize: SIZES.md, ...FONTS.medium, color: COLORS.gray600 },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { fontSize: SIZES.sm, ...FONTS.medium, color: COLORS.gray700 },
  settingValue: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 1, ...FONTS.regular },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray100, gap: 12,
  },
  menuIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: SIZES.md, ...FONTS.medium },
});
