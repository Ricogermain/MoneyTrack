// src/screens/HomeScreen.js
import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../constants';
import { useApp } from '../context/AppContext';
import { formatDate, formatAmount } from '../utils';
import { Card, SectionHeader, ProgressBar } from '../components/UI';
import TransactionItem from '../components/TransactionItem';

function AnimatedNumber({ value, style }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = React.useState('0');

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: value, duration: 800, useNativeDriver: false }).start();
    const id = anim.addListener(({ value: v }) => {
      setDisplay(Math.round(v).toLocaleString('fr-FR'));
    });
    return () => anim.removeListener(id);
  }, [value]);

  return <Text style={style}>{display}</Text>;
}

export default function HomeScreen({ navigation }) {
  const {
    user, transactions,
    getTotalIncome, getTotalExpense, getBalance,
    getThisMonthTransactions, getBudgetProgress,
  } = useApp();

  const headerOp = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.9)).current;
  const contentY  = useRef(new Animated.Value(30)).current;
  const contentOp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headerOp, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(cardScale, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(contentOp, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(contentY, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const balance = getBalance();
  const monthTx = getThisMonthTransactions();
  const monthIncome  = getTotalIncome(monthTx);
  const monthExpense = getTotalExpense(monthTx);
  const budget = getBudgetProgress();
  const recent = transactions.slice(0, 5);

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary, '#8B7FF0']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        <SafeAreaView>
          {/* Top bar */}
          <Animated.View style={[styles.topBar, { opacity: headerOp }]}>
            <View>
              <Text style={styles.greeting}>Bonjour,</Text>
              <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'Utilisateur'}</Text>
            </View>
            <TouchableOpacity
              style={styles.notifBtn}
              onPress={() => navigation.navigate('Profile')}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(user?.name || 'U')[0].toUpperCase()}
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* Balance card */}
          <Animated.View style={{ transform: [{ scale: cardScale }] }}>
            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Solde total</Text>
              <View style={styles.balanceRow}>
                <Text style={styles.balanceCurrency}>{user?.currency || 'Ar'}</Text>
                <AnimatedNumber value={balance} style={styles.balanceValue} />
              </View>
              <Text style={styles.balanceDate}>{today}</Text>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <View style={styles.statIconRow}>
                    <View style={[styles.statIcon, { backgroundColor: COLORS.success + '25' }]}>
                      <MaterialIcons name="trending-up" size={14} color={COLORS.success} />
                    </View>
                    <Text style={styles.statType}>Revenus</Text>
                  </View>
                  <Text style={styles.statAmount}>
                    {formatAmount(monthIncome, user?.currency)}
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <View style={styles.statIconRow}>
                    <View style={[styles.statIcon, { backgroundColor: COLORS.danger + '25' }]}>
                      <MaterialIcons name="trending-down" size={14} color={COLORS.danger} />
                    </View>
                    <Text style={styles.statType}>Dépenses</Text>
                  </View>
                  <Text style={[styles.statAmount, { color: COLORS.danger }]}>
                    {formatAmount(monthExpense, user?.currency)}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: contentOp, transform: [{ translateY: contentY }] }}>
          {/* Quick actions */}
          <View style={styles.quickActions}>
            {[
              { icon: 'add-circle', label: 'Dépense',  type: 'expense', color: COLORS.danger },
              { icon: 'add-circle', label: 'Revenu',   type: 'income',  color: COLORS.success },
              { icon: 'swap-horiz', label: 'Historique', screen: 'History', color: COLORS.primary },
              { icon: 'bar-chart',  label: 'Stats',    screen: 'Stats',    color: COLORS.warning },
            ].map((a) => (
              <TouchableOpacity
                key={a.label}
                style={styles.actionBtn}
                onPress={() => {
                  if (a.screen) navigation.navigate(a.screen);
                  else navigation.navigate('AddTransaction', { defaultType: a.type });
                }}
                activeOpacity={0.8}
              >
                <View style={[styles.actionIcon, { backgroundColor: a.color + '15' }]}>
                  <MaterialIcons name={a.icon} size={24} color={a.color} />
                </View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Budget progress */}
          {budget && (
            <Card style={{ marginBottom: 16 }}>
              <View style={styles.budgetHeader}>
                <View>
                  <Text style={styles.budgetTitle}>Budget mensuel</Text>
                  <Text style={styles.budgetSub}>
                    {formatAmount(budget.spent, user?.currency)} /{' '}
                    {formatAmount(budget.budget, user?.currency)}
                  </Text>
                </View>
                <View style={[
                  styles.budgetBadge,
                  { backgroundColor: budget.isOver ? COLORS.expenseLight : COLORS.incomeLight },
                ]}>
                  <Text style={[
                    styles.budgetPct,
                    { color: budget.isOver ? COLORS.danger : COLORS.success },
                  ]}>
                    {Math.round(budget.percent)}%
                  </Text>
                </View>
              </View>
              <ProgressBar
                percent={budget.percent}
                color={budget.isOver ? COLORS.danger : COLORS.primary}
                style={{ marginTop: 10 }}
              />
              {budget.isOver && (
                <View style={styles.budgetAlert}>
                  <MaterialIcons name="warning" size={14} color={COLORS.danger} />
                  <Text style={styles.budgetAlertText}>Budget dépassé ce mois-ci</Text>
                </View>
              )}
            </Card>
          )}

          {/* Recent transactions */}
          <SectionHeader
            title="Transactions récentes"
            action={transactions.length > 5 ? 'Voir tout' : null}
            onAction={() => navigation.navigate('History')}
          />

          {recent.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialIcons name="receipt-long" size={48} color={COLORS.gray300} />
              <Text style={styles.emptyTitle}>Aucune transaction</Text>
              <Text style={styles.emptySub}>
                Ajoutez votre première dépense ou revenu
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('AddTransaction')}
              >
                <Text style={styles.emptyBtnText}>Ajouter maintenant</Text>
              </TouchableOpacity>
            </View>
          ) : (
            recent.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                onPress={() => navigation.navigate('AddTransaction', { transaction: tx })}
              />
            ))
          )}
        </Animated.View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.fabGradient}
        >
          <MaterialIcons name="add" size={28} color={COLORS.white} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { paddingHorizontal: 20, paddingBottom: 20 },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 12,
  },
  greeting: { fontSize: SIZES.sm, color: 'rgba(255,255,255,0.7)', ...FONTS.regular },
  userName: { fontSize: SIZES.xl, ...FONTS.bold, color: COLORS.white },
  notifBtn: { padding: 4 },
  avatar: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: { fontSize: SIZES.lg, ...FONTS.bold, color: COLORS.white },
  balanceCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20, padding: 20, marginVertical: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  balanceLabel: { fontSize: SIZES.sm, color: 'rgba(255,255,255,0.7)', ...FONTS.medium },
  balanceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginVertical: 4 },
  balanceCurrency: { fontSize: SIZES.lg, color: 'rgba(255,255,255,0.7)', marginBottom: 6, ...FONTS.medium },
  balanceValue: { fontSize: 38, ...FONTS.bold, color: COLORS.white },
  balanceDate: { fontSize: SIZES.xs, color: 'rgba(255,255,255,0.5)', marginBottom: 16, ...FONTS.regular },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 14, padding: 14 },
  statBox: { flex: 1 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 14 },
  statIconRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  statIcon: { width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  statType: { fontSize: SIZES.xs, color: 'rgba(255,255,255,0.6)', ...FONTS.regular },
  statAmount: { fontSize: SIZES.md, ...FONTS.semiBold, color: COLORS.white },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  quickActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  actionBtn: { alignItems: 'center', width: '22%' },
  actionIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  actionLabel: { fontSize: SIZES.xs, ...FONTS.medium, color: COLORS.gray700, textAlign: 'center' },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  budgetTitle: { fontSize: SIZES.md, ...FONTS.semiBold, color: COLORS.black },
  budgetSub: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2, ...FONTS.regular },
  budgetBadge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  budgetPct: { fontSize: SIZES.sm, ...FONTS.bold },
  budgetAlert: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  budgetAlertText: { fontSize: SIZES.xs, color: COLORS.danger, ...FONTS.medium },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { fontSize: SIZES.lg, ...FONTS.semiBold, color: COLORS.gray600, marginTop: 12 },
  emptySub: { fontSize: SIZES.sm, color: COLORS.gray400, marginTop: 4, textAlign: 'center', ...FONTS.regular },
  emptyBtn: {
    marginTop: 16, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: COLORS.primary + '15', borderRadius: 12,
  },
  emptyBtnText: { fontSize: SIZES.sm, color: COLORS.primary, ...FONTS.semiBold },
  fab: {
    position: 'absolute', right: 20, bottom: 90,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  fabGradient: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
