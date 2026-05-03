// src/components/UI.js
import React, { useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants';

// ─── GradientButton ───────────────────────────────────────────────────────────
export function GradientButton({ label, onPress, loading, style, colors, icon }) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        disabled={loading}
      >
        <LinearGradient
          colors={colors || [COLORS.primary, COLORS.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBtn}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <View style={styles.gradientBtnInner}>
              {icon && <MaterialIcons name={icon} size={18} color={COLORS.white} style={{ marginRight: 8 }} />}
              <Text style={styles.gradientBtnText}>{label}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── OutlineButton ────────────────────────────────────────────────────────────
export function OutlineButton({ label, onPress, style, color, icon }) {
  const btnColor = color || COLORS.primary;
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.outlineBtn, { borderColor: btnColor }, style]}
      activeOpacity={0.7}
    >
      {icon && <MaterialIcons name={icon} size={16} color={btnColor} style={{ marginRight: 6 }} />}
      <Text style={[styles.outlineBtnText, { color: btnColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── InputField ──────────────────────────────────────────────────────────────
export function InputField({
  label, value, onChangeText, placeholder, secureTextEntry,
  keyboardType, error, icon, autoCapitalize, style,
}) {
  const [focused, setFocused] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <View style={[styles.inputWrapper, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={[
        styles.inputContainer,
        focused && styles.inputFocused,
        error && styles.inputError,
      ]}>
        {icon && (
          <MaterialIcons
            name={icon}
            size={20}
            color={focused ? COLORS.primary : COLORS.gray500}
            style={styles.inputIcon}
          />
        )}
        <TextInput
          style={styles.textInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.gray400}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType || 'default'}
          autoCapitalize={autoCapitalize || 'none'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
            <MaterialIcons
              name={showPassword ? 'visibility-off' : 'visibility'}
              size={20}
              color={COLORS.gray500}
            />
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────
export function Card({ children, style, onPress }) {
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.card, style]}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

// ─── SectionHeader ────────────────────────────────────────────────────────────
export function SectionHeader({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── AmountDisplay ────────────────────────────────────────────────────────────
export function AmountDisplay({ amount, currency, type, large }) {
  const isIncome = type === 'income';
  const color = type
    ? isIncome ? COLORS.success : COLORS.danger
    : COLORS.black;
  const prefix = type ? (isIncome ? '+' : '-') : '';
  const size = large ? SIZES.xxxl : SIZES.lg;

  return (
    <Text style={[styles.amount, { color, fontSize: size }]}>
      {prefix}{Math.abs(amount).toLocaleString('fr-FR')} {currency || ''}
    </Text>
  );
}

// ─── Badge ───────────────────────────────────────────────────────────────────
export function Badge({ label, color, bg }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg || COLORS.gray200 }]}>
      <Text style={[styles.badgeText, { color: color || COLORS.gray700 }]}>{label}</Text>
    </View>
  );
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────
export function ProgressBar({ percent, color, trackColor, height = 8 }) {
  const anim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(anim, {
      toValue: percent,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [percent]);

  const width = anim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.progressTrack, { backgroundColor: trackColor || COLORS.gray200, height }]}>
      <Animated.View
        style={[styles.progressFill, { width, backgroundColor: color || COLORS.primary, height }]}
      />
    </View>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────────
export function Divider({ style }) {
  return <View style={[styles.divider, style]} />;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  gradientBtn: {
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientBtnInner: { flexDirection: 'row', alignItems: 'center' },
  gradientBtnText: { color: COLORS.white, fontSize: SIZES.base, ...FONTS.semiBold },
  outlineBtn: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  outlineBtnText: { fontSize: SIZES.base, ...FONTS.semiBold },
  inputWrapper: { marginBottom: 16 },
  inputLabel: { fontSize: SIZES.sm, ...FONTS.medium, color: COLORS.gray700, marginBottom: 6 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    paddingHorizontal: 14,
    height: 52,
  },
  inputFocused: { borderColor: COLORS.primary, backgroundColor: COLORS.white },
  inputError: { borderColor: COLORS.danger },
  inputIcon: { marginRight: 10 },
  textInput: {
    flex: 1,
    fontSize: SIZES.base,
    color: COLORS.black,
    ...FONTS.regular,
    paddingVertical: 0,
  },
  errorText: { fontSize: SIZES.xs, color: COLORS.danger, marginTop: 4, marginLeft: 4 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  sectionTitle: { fontSize: SIZES.base, ...FONTS.semiBold, color: COLORS.black },
  sectionAction: { fontSize: SIZES.sm, ...FONTS.medium, color: COLORS.primary },
  amount: { ...FONTS.bold },
  badge: {
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start',
  },
  badgeText: { fontSize: SIZES.xs, ...FONTS.medium },
  progressTrack: { borderRadius: 100, overflow: 'hidden', width: '100%' },
  progressFill: { borderRadius: 100 },
  divider: { height: 1, backgroundColor: COLORS.gray200, marginVertical: 8 },
});
