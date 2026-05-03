// src/screens/HistoryScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Animated, TextInput, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../constants';
import { useApp } from '../context/AppContext';
import { groupTransactionsByDate, formatDate, formatAmount } from '../utils';
import TransactionItem from '../components/TransactionItem';

const FILTERS = [
  { id: 'all',     label: 'Tout' },
  { id: 'expense', label: 'Dépenses' },
  { id: 'income',  label: 'Revenus' },
];

export default function HistoryScreen({ navigation }) {
  const { transactions, user, getTotalIncome, getTotalExpense } = useApp();
  const [filter, setFilter]   = useState('all');
  const [search, setSearch]   = useState('');
  const [searchVisible, setSearchVisible] = useState(false);

  const headerOp = useRef(new Animated.Value(0)).current;
  const listOp   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOp, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(listOp,   { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const filtered = transactions.filter((t) => {
    const matchType = filter === 'all' || t.type === filter;
    const matchSearch = !search || t.note?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const grouped = groupTransactionsByDate(filtered);
  const totalFiltered = filter === 'income'
    ? getTotalIncome(filtered)
    : filter === 'expense'
      ? getTotalExpense(filtered)
      : getTotalIncome(filtered) - getTotalExpense(filtered);

  const renderGroup = ({ item }) => (
    <View style={styles.group}>
      <View style={styles.groupHeader}>
        <Text style={styles.groupDate}>{formatDate(item.date)}</Text>
        <Text style={styles.groupTotal}>
          {item.items.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0).toLocaleString('fr-FR')} {user?.currency}
        </Text>
      </View>
      {item.items.map((tx) => (
        <TransactionItem
          key={tx.id}
          transaction={tx}
          showDate={false}
          onPress={() => navigation.navigate('AddTransaction', { transaction: tx })}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
      >
        <SafeAreaView>
          <Animated.View style={[styles.topBar, { opacity: headerOp }]}>
            <Text style={styles.title}>Historique</Text>
            <TouchableOpacity onPress={() => setSearchVisible(!searchVisible)} style={styles.iconBtn}>
              <MaterialIcons name={searchVisible ? 'search-off' : 'search'} size={22} color={COLORS.white} />
            </TouchableOpacity>
          </Animated.View>

          {/* Search bar */}
          {searchVisible && (
            <Animated.View style={[styles.searchBox, { opacity: headerOp }]}>
              <MaterialIcons name="search" size={18} color={COLORS.gray400} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Rechercher une transaction..."
                placeholderTextColor={COLORS.gray400}
                autoFocus
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <MaterialIcons name="close" size={18} color={COLORS.gray400} />
                </TouchableOpacity>
              )}
            </Animated.View>
          )}

          {/* Summary */}
          <Animated.View style={[styles.summary, { opacity: headerOp }]}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Transactions</Text>
              <Text style={styles.summaryValue}>{filtered.length}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>
                {filter === 'income' ? 'Total revenus' : filter === 'expense' ? 'Total dépenses' : 'Solde net'}
              </Text>
              <Text style={[
                styles.summaryValue,
                { color: totalFiltered >= 0 ? COLORS.accent : '#ff9999' },
              ]}>
                {totalFiltered >= 0 ? '+' : ''}{formatAmount(totalFiltered, user?.currency)}
              </Text>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.filterBtn, filter === f.id && styles.filterBtnActive]}
            onPress={() => setFilter(f.id)}
          >
            <Text style={[styles.filterText, filter === f.id && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <Animated.View style={[{ flex: 1, opacity: listOp }]}>
        {grouped.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="receipt-long" size={60} color={COLORS.gray300} />
            <Text style={styles.emptyTitle}>Aucune transaction</Text>
            <Text style={styles.emptySub}>
              {search ? 'Aucun résultat pour votre recherche' : 'Ajoutez votre première transaction'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={grouped}
            renderItem={renderGroup}
            keyExtractor={(item) => item.date}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { paddingHorizontal: 20, paddingBottom: 20 },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingVertical: 14,
  },
  title: { fontSize: SIZES.xl, ...FONTS.bold, color: COLORS.white },
  iconBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 12,
    paddingHorizontal: 14, height: 44, marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: SIZES.md, color: COLORS.black, ...FONTS.regular },
  summary: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14, padding: 14, marginBottom: 4,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  summaryLabel: { fontSize: SIZES.xs, color: 'rgba(255,255,255,0.6)', ...FONTS.regular, marginBottom: 2 },
  summaryValue: { fontSize: SIZES.md, ...FONTS.bold, color: COLORS.white },
  filterRow: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    paddingHorizontal: 16, paddingVertical: 10, gap: 8,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
  },
  filterBtn: {
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: 20, backgroundColor: COLORS.gray100,
  },
  filterBtnActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: SIZES.sm, ...FONTS.medium, color: COLORS.gray600 },
  filterTextActive: { color: COLORS.white },
  listContent: { padding: 16, paddingBottom: 40 },
  group: { marginBottom: 16 },
  groupHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 8,
  },
  groupDate: { fontSize: SIZES.sm, ...FONTS.semiBold, color: COLORS.gray600 },
  groupTotal: { fontSize: SIZES.sm, ...FONTS.medium, color: COLORS.gray500 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: SIZES.lg, ...FONTS.semiBold, color: COLORS.gray500, marginTop: 16 },
  emptySub: { fontSize: SIZES.sm, color: COLORS.gray400, marginTop: 6, textAlign: 'center', ...FONTS.regular },
});
