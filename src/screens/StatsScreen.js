// src/screens/StatsScreen.js
import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES, getCategoryById } from '../constants';
import { useApp } from '../context/AppContext';
import { getLast6MonthsData, getExpensesByCategory, formatAmount } from '../utils';
import { Card, SectionHeader, ProgressBar } from '../components/UI';

const { width } = Dimensions.get('window');
const BAR_MAX_HEIGHT = 120;

function BarChart({ data, currency }) {
  const animations = useRef(data.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const maxVal = Math.max(...data.map((d) => Math.max(d.income, d.expense)), 1);
    Animated.stagger(80, animations.map((anim, i) =>
      Animated.spring(anim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: false })
    )).start();
  }, []);

  const maxVal = Math.max(...data.map((d) => Math.max(d.income, d.expense)), 1);

  return (
    <View style={chartStyles.container}>
      {data.map((d, i) => (
        <View key={i} style={chartStyles.barGroup}>
          <View style={chartStyles.barsRow}>
            {/* Income bar */}
            <Animated.View
              style={[
                chartStyles.bar,
                {
                  height: animations[i].interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.max((d.income / maxVal) * BAR_MAX_HEIGHT, d.income > 0 ? 4 : 0)],
                  }),
                  backgroundColor: COLORS.success,
                  marginRight: 2,
                },
              ]}
            />
            {/* Expense bar */}
            <Animated.View
              style={[
                chartStyles.bar,
                {
                  height: animations[i].interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.max((d.expense / maxVal) * BAR_MAX_HEIGHT, d.expense > 0 ? 4 : 0)],
                  }),
                  backgroundColor: COLORS.danger,
                },
              ]}
            />
          </View>
          <Text style={chartStyles.label}>{d.month}</Text>
        </View>
      ))}
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'flex-end',
    justifyContent: 'space-around', height: BAR_MAX_HEIGHT + 30,
    paddingTop: 8,
  },
  barGroup: { alignItems: 'center', flex: 1 },
  barsRow: { flexDirection: 'row', alignItems: 'flex-end', height: BAR_MAX_HEIGHT },
  bar: { width: 10, borderRadius: 6 },
  label: { fontSize: 10, color: COLORS.gray500, marginTop: 6, ...FONTS.medium },
});

export default function StatsScreen() {
  const { transactions, user, getTotalIncome, getTotalExpense, getBalance,
          getThisMonthTransactions } = useApp();
  const [period, setPeriod] = useState('month');

  const headerOp = useRef(new Animated.Value(0)).current;
  const contentOp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOp, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(contentOp, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const periodTx = period === 'month' ? getThisMonthTransactions() : transactions;
  const income  = getTotalIncome(periodTx);
  const expense = getTotalExpense(periodTx);
  const balance = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

  const last6 = getLast6MonthsData(transactions);
  const catBreakdown = getExpensesByCategory(periodTx);
  const totalExp = expense || 1;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[COLORS.warning, '#c85a00']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        <SafeAreaView>
          <Animated.View style={[styles.topBar, { opacity: headerOp }]}>
            <Text style={styles.title}>Statistiques</Text>
          </Animated.View>

          {/* Period toggle */}
          <Animated.View style={[styles.periodToggle, { opacity: headerOp }]}>
            {[
              { id: 'month', label: 'Ce mois' },
              { id: 'all',   label: 'Tout' },
            ].map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.periodBtn, period === p.id && styles.periodBtnActive]}
                onPress={() => setPeriod(p.id)}
              >
                <Text style={[styles.periodText, period === p.id && styles.periodTextActive]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          {/* KPIs */}
          <Animated.View style={[styles.kpiRow, { opacity: headerOp }]}>
            {[
              { label: 'Revenus',  value: formatAmount(income, user?.currency),  color: COLORS.accent },
              { label: 'Dépenses', value: formatAmount(expense, user?.currency), color: '#ff9999' },
              { label: 'Épargne',  value: `${savingsRate}%`,                     color: COLORS.white },
            ].map((k) => (
              <View key={k.label} style={styles.kpiBox}>
                <Text style={[styles.kpiValue, { color: k.color }]}>{k.value}</Text>
                <Text style={styles.kpiLabel}>{k.label}</Text>
              </View>
            ))}
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: contentOp }}>
          {/* Bar chart 6 months */}
          <Card style={{ marginBottom: 16 }}>
            <SectionHeader title="6 derniers mois" />
            <BarChart data={last6} currency={user?.currency} />
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.success }]} />
                <Text style={styles.legendText}>Revenus</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.danger }]} />
                <Text style={styles.legendText}>Dépenses</Text>
              </View>
            </View>
          </Card>

          {/* Category breakdown */}
          <Card style={{ marginBottom: 16 }}>
            <SectionHeader title="Dépenses par catégorie" />
            {catBreakdown.length === 0 ? (
              <View style={styles.noData}>
                <MaterialIcons name="pie-chart-outline" size={40} color={COLORS.gray300} />
                <Text style={styles.noDataText}>Pas de dépenses enregistrées</Text>
              </View>
            ) : (
              catBreakdown.slice(0, 6).map((item) => {
                const cat = getCategoryById(item.category);
                const pct = Math.round((item.amount / totalExp) * 100);
                return (
                  <View key={item.category} style={styles.catRow}>
                    <View style={[styles.catIcon, { backgroundColor: cat.bg }]}>
                      <MaterialIcons name={cat.icon} size={16} color={cat.color} />
                    </View>
                    <View style={{ flex: 1, marginHorizontal: 10 }}>
                      <View style={styles.catHeader}>
                        <Text style={styles.catName}>{cat.label}</Text>
                        <Text style={styles.catPct}>{pct}%</Text>
                      </View>
                      <ProgressBar percent={pct} color={cat.color} height={6} />
                    </View>
                    <Text style={styles.catAmount}>
                      {item.amount.toLocaleString('fr-FR')} {user?.currency}
                    </Text>
                  </View>
                );
              })
            )}
          </Card>

          {/* Balance summary */}
          <Card>
            <SectionHeader title="Bilan" />
            <View style={styles.balanceRow}>
              <View style={[styles.balanceBox, { backgroundColor: COLORS.incomeLight }]}>
                <MaterialIcons name="trending-up" size={20} color={COLORS.success} />
                <Text style={styles.balanceLabel}>Revenus</Text>
                <Text style={[styles.balanceAmt, { color: COLORS.success }]}>
                  +{formatAmount(income, user?.currency)}
                </Text>
              </View>
              <View style={[styles.balanceBox, { backgroundColor: COLORS.expenseLight }]}>
                <MaterialIcons name="trending-down" size={20} color={COLORS.danger} />
                <Text style={styles.balanceLabel}>Dépenses</Text>
                <Text style={[styles.balanceAmt, { color: COLORS.danger }]}>
                  -{formatAmount(expense, user?.currency)}
                </Text>
              </View>
            </View>
            <View style={styles.balanceNetRow}>
              <Text style={styles.balanceNetLabel}>Solde net</Text>
              <Text style={[
                styles.balanceNetAmt,
                { color: balance >= 0 ? COLORS.success : COLORS.danger },
              ]}>
                {balance >= 0 ? '+' : ''}{formatAmount(balance, user?.currency)}
              </Text>
            </View>
          </Card>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { paddingHorizontal: 20, paddingBottom: 24 },
  topBar: { paddingVertical: 14 },
  title: { fontSize: SIZES.xl, ...FONTS.bold, color: COLORS.white },
  periodToggle: {
    flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 12, padding: 4, marginBottom: 16, alignSelf: 'flex-start',
  },
  periodBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 10 },
  periodBtnActive: { backgroundColor: COLORS.white },
  periodText: { fontSize: SIZES.sm, ...FONTS.semiBold, color: 'rgba(255,255,255,0.7)' },
  periodTextActive: { color: COLORS.warning },
  kpiRow: { flexDirection: 'row', gap: 0 },
  kpiBox: { flex: 1, alignItems: 'center' },
  kpiValue: { fontSize: SIZES.md, ...FONTS.bold },
  kpiLabel: { fontSize: SIZES.xs, color: 'rgba(255,255,255,0.6)', marginTop: 2, ...FONTS.regular },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: SIZES.xs, color: COLORS.gray500, ...FONTS.regular },
  noData: { alignItems: 'center', paddingVertical: 20 },
  noDataText: { fontSize: SIZES.sm, color: COLORS.gray400, marginTop: 8, ...FONTS.regular },
  catRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  catIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  catName: { fontSize: SIZES.sm, ...FONTS.medium, color: COLORS.black },
  catPct: { fontSize: SIZES.xs, color: COLORS.gray500, ...FONTS.regular },
  catAmount: { fontSize: SIZES.xs, ...FONTS.semiBold, color: COLORS.gray600, minWidth: 70, textAlign: 'right' },
  balanceRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  balanceBox: {
    flex: 1, alignItems: 'center', borderRadius: 14,
    padding: 14, gap: 4,
  },
  balanceLabel: { fontSize: SIZES.xs, color: COLORS.gray500, ...FONTS.regular },
  balanceAmt: { fontSize: SIZES.sm, ...FONTS.bold },
  balanceNetRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: COLORS.gray100, paddingTop: 12,
  },
  balanceNetLabel: { fontSize: SIZES.md, ...FONTS.semiBold, color: COLORS.black },
  balanceNetAmt: { fontSize: SIZES.md, ...FONTS.bold },
});
