import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Input, Button } from '../components/ui';
import { Colors, Spacing, Typography, Radius } from '../theme';

type Tab = 'login' | 'register';

export default function AuthScreen() {
  const navigation = useNavigation<any>();
  const { signIn } = useAuth();
  const [tab, setTab] = useState<Tab>('login');
  const [loading, setLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState<{ email?: string; password?: string }>({});

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regErrors, setRegErrors] = useState<{ name?: string; email?: string; password?: string }>({});

  const validateLogin = () => {
    const errs: typeof loginErrors = {};
    if (!loginEmail.trim()) errs.email = 'E-mail obrigatório';
    if (!loginPassword) errs.password = 'Senha obrigatória';
    setLoginErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateRegister = () => {
    const errs: typeof regErrors = {};
    if (!regName.trim()) errs.name = 'Nome obrigatório';
    if (!regEmail.trim()) errs.email = 'E-mail obrigatório';
    if (regPassword.length < 6) errs.password = 'Mínimo 6 caracteres';
    setRegErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async () => {
    if (!validateLogin()) return;
    setLoading(true);
    try {
      const res = await authApi.login(loginEmail.trim(), loginPassword);
      await signIn(res.token, res.user);
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro ao entrar', e.message ?? 'Credenciais incorretas.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!validateRegister()) return;
    setLoading(true);
    try {
      await authApi.register(regName.trim(), regEmail.trim(), regPassword);
      // Auto-login after register
      const res = await authApi.login(regEmail.trim(), regPassword);
      await signIn(res.token, res.user);
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro ao cadastrar', e.message ?? 'Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

        {/* Close button */}
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>

        {/* Logo */}
        <View style={styles.logoBlock}>
          <Text style={styles.logo}>Alerta<Text style={styles.logoAccent}>Digital</Text></Text>
          <Text style={styles.tagline}>Compartilhe. Proteja. Conscientize.</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === 'login' && styles.tabActive]}
            onPress={() => setTab('login')}
          >
            <Text style={[styles.tabText, tab === 'login' && styles.tabTextActive]}>Entrar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === 'register' && styles.tabActive]}
            onPress={() => setTab('register')}
          >
            <Text style={[styles.tabText, tab === 'register' && styles.tabTextActive]}>Criar conta</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {tab === 'login' ? (
            <>
              <Input
                label="E-mail"
                placeholder="seu@email.com"
                value={loginEmail}
                onChangeText={setLoginEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={loginErrors.email}
              />
              <Input
                label="Senha"
                placeholder="••••••••"
                value={loginPassword}
                onChangeText={setLoginPassword}
                secureTextEntry
                error={loginErrors.password}
              />
              <Button label="Entrar" onPress={handleLogin} loading={loading} style={{ marginTop: Spacing.sm }} />
            </>
          ) : (
            <>
              <Input
                label="Nome"
                placeholder="Seu nome"
                value={regName}
                onChangeText={setRegName}
                autoCapitalize="words"
                error={regErrors.name}
              />
              <Input
                label="E-mail"
                placeholder="seu@email.com"
                value={regEmail}
                onChangeText={setRegEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={regErrors.email}
              />
              <Input
                label="Senha"
                placeholder="Mínimo 6 caracteres"
                value={regPassword}
                onChangeText={setRegPassword}
                secureTextEntry
                error={regErrors.password}
              />
              <Button label="Criar conta" onPress={handleRegister} loading={loading} style={{ marginTop: Spacing.sm }} />
            </>
          )}

          <Text style={styles.footer}>
            Ao continuar, você concorda com os termos de uso da plataforma.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  closeBtn: {
    position: 'absolute',
    top: 52,
    right: Spacing.lg,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: { fontSize: 16, color: Colors.textSecondary },

  logoBlock: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: Spacing.xl,
  },
  logo: { fontSize: 28, fontWeight: '500', color: Colors.textPrimary },
  logoAccent: { color: Colors.primary },
  tagline: { ...Typography.small, color: Colors.textTertiary, marginTop: Spacing.xs },

  tabs: {
    flexDirection: 'row',
    marginHorizontal: Spacing.xl,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: Radius.md,
    padding: 3,
    marginBottom: Spacing.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: Radius.sm,
  },
  tabActive: { backgroundColor: Colors.surface },
  tabText: { ...Typography.small, color: Colors.textTertiary },
  tabTextActive: { ...Typography.small, color: Colors.textPrimary, fontWeight: '500' },

  form: { paddingHorizontal: Spacing.xl },

  footer: {
    ...Typography.tiny,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 16,
  },
});
