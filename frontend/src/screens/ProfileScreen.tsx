import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { Avatar, Button } from '../components/ui';
import { Colors, Spacing, Typography, Radius } from '../theme';

export default function ProfileScreen() {
  const { user, token, signOut } = useAuth();
  const navigation = useNavigation<any>();

  const handleSignOut = () => {
    Alert.alert('Sair', 'Deseja mesmo sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: signOut },
    ]);
  };

  if (!token || !user) {
    return (
      <View style={styles.container}>
        <View style={styles.topbar}>
          <Text style={styles.logo}>Alerta<Text style={styles.logoAccent}>Digital</Text></Text>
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
    <View style={styles.container}>
      <View style={styles.topbar}>
        <Text style={styles.logo}>Alerta<Text style={styles.logoAccent}>Digital</Text></Text>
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
        <TouchableOpacity style={styles.dangerBtn} onPress={handleSignOut}>
          <Text style={styles.dangerBtnText}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  topbar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingTop: 52,
    paddingBottom: Spacing.md,
  },
  logo: { ...Typography.h2, color: Colors.textPrimary },
  logoAccent: { color: Colors.primary },

  guestBlock: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  guestIcon: { fontSize: 48, marginBottom: Spacing.lg },
  guestTitle: { ...Typography.h3, color: Colors.textSecondary, textAlign: 'center' },
  guestSubtitle: { ...Typography.small, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 18 },

  profileCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  userName: { ...Typography.h2, color: Colors.textPrimary },
  userEmail: { ...Typography.small, color: Colors.textTertiary },

  infoSection: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
  },
  divider: { height: 0.5, backgroundColor: Colors.border },
  infoLabel: { ...Typography.small, color: Colors.textSecondary },
  infoValue: { ...Typography.small, color: Colors.textPrimary, fontWeight: '500' },

  actionsSection: { padding: Spacing.xl },
  dangerBtn: {
    padding: 13,
    borderRadius: Radius.md,
    borderWidth: 0.5,
    borderColor: Colors.danger,
    alignItems: 'center',
  },
  dangerBtnText: { ...Typography.body, color: Colors.danger, fontWeight: '500' },
});
