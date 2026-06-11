import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { Avatar, Button } from '../components/ui';
import { ThemeColors, Spacing, Typography, Radius } from '../theme';

export default function ProfileScreen() {
  const { user, token, signOut } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const navigation = useNavigation<any>();
  const [signingOut, setSigningOut] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleSignOut = async () => {
    setSigningOut(true);
    Animated.timing(fadeAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start(async () => {
      await signOut();
      navigation.navigate('Auth');
    });
  };

  if (!token || !user) {
    return (
      <View style={styles.container}>
        <View style={styles.topbar}>
          <Text style={styles.logo}>Alerta<Text style={styles.logoAccent}>Digital</Text></Text>
          <TouchableOpacity onPress={toggleTheme} style={styles.themeToggle}>
            <Text style={styles.themeToggleText}>{isDark ? '☀' : '☾'}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.guestBlock}>
          <Text style={styles.guestIcon}>👤</Text>
          <Text style={styles.guestTitle}>Você não está autenticado</Text>
          <Text style={styles.guestSubtitle}>Entre para publicar relatos, comentar e avaliar.</Text>
          <Button
            label="Entrar / Criar conta"
            onPress={() => navigation.navigate('Auth')}
            style={{ marginTop: Spacing.xl, paddingHorizontal: Spacing.xl }}
          />
        </View>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.topbar}>
        <Text style={styles.logo}>Alerta<Text style={styles.logoAccent}>Digital</Text></Text>
        <TouchableOpacity onPress={toggleTheme} style={styles.themeToggle}>
          <Text style={styles.themeToggleText}>{isDark ? '☀' : '☾'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.profileCard}>
        <Avatar name={user.name} size={64} />
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Nome</Text>
          <Text style={styles.infoValue}>{user.name}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>E-mail</Text>
          <Text style={styles.infoValue}>{user.email}</Text>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <TouchableOpacity style={styles.dangerBtn} onPress={handleSignOut} disabled={signingOut}>
          {signingOut
            ? <ActivityIndicator color={colors.danger} size="small" />
            : <Text style={styles.dangerBtnText}>Sair da conta</Text>}
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.bg },

  topbar: {
    backgroundColor: c.surface, borderBottomWidth: 0.5, borderBottomColor: c.border,
    paddingHorizontal: Spacing.lg, paddingTop: 52, paddingBottom: Spacing.md,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  logo: { ...Typography.h2, color: c.textPrimary },
  logoAccent: { color: c.primary },

  themeToggle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: c.surfaceSecondary, alignItems: 'center', justifyContent: 'center',
  },
  themeToggleText: { fontSize: 18 },

  guestBlock: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  guestIcon: { fontSize: 48, marginBottom: Spacing.lg },
  guestTitle: { ...Typography.h3, color: c.textSecondary, textAlign: 'center' },
  guestSubtitle: { ...Typography.small, color: c.textTertiary, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 18 },

  profileCard: { alignItems: 'center', padding: Spacing.xl, gap: Spacing.sm },
  userName: { ...Typography.h2, color: c.textPrimary },
  userEmail: { ...Typography.small, color: c.textTertiary },

  infoSection: {
    marginHorizontal: Spacing.lg, backgroundColor: c.surface,
    borderRadius: Radius.lg, borderWidth: 0.5, borderColor: c.border, overflow: 'hidden',
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md },
  divider: { height: 0.5, backgroundColor: c.border },
  infoLabel: { ...Typography.small, color: c.textSecondary },
  infoValue: { ...Typography.small, color: c.textPrimary, fontWeight: '500' },

  actionsSection: { padding: Spacing.xl },
  dangerBtn: {
    padding: 13, borderRadius: Radius.md,
    borderWidth: 0.5, borderColor: c.danger, alignItems: 'center',
  },
  dangerBtnText: { ...Typography.body, color: c.danger, fontWeight: '500' },
});
