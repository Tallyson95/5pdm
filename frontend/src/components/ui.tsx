import React, { useMemo } from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle, TextInput, TextInputProps,
} from 'react-native';
import { ThemeColors, Radius, Spacing, Typography } from '../theme';
import { useTheme } from '../context/ThemeContext';

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({ label, onPress, variant = 'primary', loading, disabled, style }: ButtonProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.btn,
        isPrimary && styles.btnPrimary,
        isSecondary && styles.btnSecondary,
        variant === 'ghost' && styles.btnGhost,
        (disabled || loading) && styles.btnDisabled,
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={isPrimary ? colors.textOnPrimary : colors.primary} size="small" />
        : <Text style={[styles.btnText, isPrimary && styles.btnTextPrimary, isSecondary && styles.btnTextSecondary]}>
            {label}
          </Text>
      }
    </TouchableOpacity>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export function Input({ label, error, containerStyle, style, ...props }: InputProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={[{ marginBottom: Spacing.md }, containerStyle]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[styles.input, error ? styles.inputError : null, style as TextStyle]}
        placeholderTextColor={colors.textTertiary}
        {...props}
      />
      {error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return <View style={[styles.card, style]}>{children}</View>;
}

// ─── Tag / Badge ──────────────────────────────────────────────────────────────

interface TagProps {
  label: string;
  color?: 'green' | 'amber' | 'coral' | 'purple';
}

export function Tag({ label, color = 'green' }: TagProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const tagColors = {
    green:  { bg: colors.primaryLight, text: colors.primaryDark },
    amber:  { bg: colors.amberLight,   text: colors.amber },
    coral:  { bg: colors.coralLight,   text: colors.coral },
    purple: { bg: colors.purpleLight,  text: colors.purple },
  };
  const c = tagColors[color];
  return (
    <View style={[styles.tag, { backgroundColor: c.bg }]}>
      <Text style={[styles.tagText, { color: c.text }]}>{label}</Text>
    </View>
  );
}

// ─── StarRating ───────────────────────────────────────────────────────────────

interface StarRatingProps {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
  readonly?: boolean;
}

export function StarRating({ value, onChange, size = 28, readonly = false }: StarRatingProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <TouchableOpacity
          key={n}
          onPress={() => !readonly && onChange?.(n)}
          disabled={readonly}
          activeOpacity={0.7}
        >
          <Text style={{ fontSize: size, color: n <= value ? colors.amber : colors.border }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const { colors } = useTheme();
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ fontSize: size * 0.35, color: colors.primaryDark, fontWeight: '500' }}>{initials}</Text>
    </View>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
    </View>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────────

export function Divider({ style }: { style?: ViewStyle }) {
  const { colors } = useTheme();
  return <View style={[{ height: 0.5, backgroundColor: colors.border, marginVertical: Spacing.sm }, style]} />;
}

// ─── Styles factory ───────────────────────────────────────────────────────────

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  btn: {
    paddingVertical: 13,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  btnPrimary: { backgroundColor: c.primary },
  btnSecondary: { backgroundColor: 'transparent', borderWidth: 0.5, borderColor: c.borderMed },
  btnGhost: { backgroundColor: 'transparent' },
  btnDisabled: { opacity: 0.5 },
  btnText: { ...Typography.body, fontWeight: '500', color: c.textPrimary },
  btnTextPrimary: { color: c.textOnPrimary },
  btnTextSecondary: { color: c.textPrimary },

  inputLabel: { ...Typography.label, color: c.textSecondary, marginBottom: Spacing.xs },
  input: {
    backgroundColor: c.surface,
    borderWidth: 0.5,
    borderColor: c.borderMed,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    color: c.textPrimary,
    minHeight: 46,
  },
  inputError: { borderColor: c.danger },
  inputErrorText: { ...Typography.tiny, color: c.danger, marginTop: 3 },

  card: {
    backgroundColor: c.surface,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    borderColor: c.border,
    padding: Spacing.md,
  },

  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  tagText: { ...Typography.tiny, fontWeight: '500' },

  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl, paddingHorizontal: Spacing.xl },
  emptyIcon: { fontSize: 40, marginBottom: Spacing.md },
  emptyTitle: { ...Typography.h3, color: c.textSecondary, textAlign: 'center' },
  emptySubtitle: { ...Typography.small, color: c.textTertiary, textAlign: 'center', marginTop: Spacing.xs },
});
