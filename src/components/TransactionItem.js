// src/components/TransactionItem.js
import React, { useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, PanResponder, Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, getCategoryById } from '../constants';
import { formatDateShort } from '../utils';
import { useApp } from '../context/AppContext';

const SWIPE_THRESHOLD = -80;

export default function TransactionItem({ transaction, onPress, showDate = true }) {
  const { deleteTransaction, user } = useApp();
  const translateX = useRef(new Animated.Value(0)).current;
  const deleteOpacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  const category = getCategoryById(transaction.category);
  const isIncome = transaction.type === 'income';

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dy) < 20,
      onPanResponderMove: (_, g) => {
        if (g.dx < 0) {
          translateX.setValue(Math.max(g.dx, -120));
          deleteOpacity.setValue(Math.min(Math.abs(g.dx) / 80, 1));
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < SWIPE_THRESHOLD) {
          Animated.spring(translateX, { toValue: -100, useNativeDriver: true }).start();
          Alert.alert(
            'Supprimer la transaction',
            'Cette action est irréversible.',
            [
              {
                text: 'Annuler',
                onPress: () =>
                  Animated.spring(translateX, {
                    toValue: 0, useNativeDriver: true,
                  }).start(() => deleteOpacity.setValue(0)),
                style: 'cancel',
              },
              {
                text: 'Supprimer',
                style: 'destructive',
                onPress: () => {
                  Animated.parallel([
                    Animated.timing(scale, { toValue: 0, duration: 250, useNativeDriver: true }),
                    Animated.timing(translateX, { toValue: -400, duration: 250, useNativeDriver: true }),
                  ]).start(() => deleteTransaction(transaction.id));
                },
              },
            ]
          );
        } else {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
          Animated.timing(deleteOpacity, { toValue: 0, duration: 200, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }] }]}>
      {/* Delete background */}
      <Animated.View style={[styles.deleteBg, { opacity: deleteOpacity }]}>
        <MaterialIcons name="delete-outline" size={24} color={COLORS.white} />
        <Text style={styles.deleteText}>Supprimer</Text>
      </Animated.View>

      {/* Main row */}
      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.8}
          style={styles.row}
        >
          {/* Icon */}
          <View style={[styles.iconBox, { backgroundColor: category.bg }]}>
            <MaterialIcons name={category.icon} size={22} color={category.color} />
          </View>

          {/* Info */}
          <View style={styles.info}>
            <Text style={styles.label} numberOfLines={1}>
              {transaction.note || category.label}
            </Text>
            <Text style={styles.sub}>
              {category.label}
              {showDate ? `  •  ${formatDateShort(transaction.date)}` : ''}
            </Text>
          </View>

          {/* Amount */}
          <View style={styles.right}>
            <Text style={[styles.amount, { color: isIncome ? COLORS.success : COLORS.danger }]}>
              {isIncome ? '+' : '-'}{transaction.amount.toLocaleString('fr-FR')}
            </Text>
            <Text style={styles.currency}>{user?.currency || 'Ar'}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 8,
    borderRadius: 14,
    overflow: 'hidden',
  },
  deleteBg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: COLORS.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 20,
    borderRadius: 14,
    width: '100%',
  },
  deleteText: {
    color: COLORS.white,
    fontSize: SIZES.sm,
    ...FONTS.medium,
    marginLeft: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: { flex: 1, marginRight: 8 },
  label: { fontSize: SIZES.md, ...FONTS.semiBold, color: COLORS.black, marginBottom: 3 },
  sub: { fontSize: SIZES.xs, color: COLORS.gray500, ...FONTS.regular },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: SIZES.md, ...FONTS.bold },
  currency: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2, ...FONTS.regular },
});
