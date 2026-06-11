import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { postsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, Spacing, Typography, Radius } from '../theme';

const MAX_CONTENT = 2000;

function ErrorToast({ message, onHide, colors }: { message: string; onHide: () => void; colors: ThemeColors }) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(3000),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(onHide);
  }, []);

  return (
    <Animated.View style={[{
      position: 'absolute', top: 60, left: Spacing.lg, right: Spacing.lg,
      backgroundColor: colors.danger, borderRadius: Radius.md,
      paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
      zIndex: 100, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2, shadowRadius: 4, elevation: 6,
    }, { opacity }]}>
      <Text style={{ ...Typography.small, color: '#fff', fontWeight: '500' }}>⚠ {message}</Text>
    </Animated.View>
  );
}

export default function CreatePostScreen() {
  const navigation = useNavigation<any>();
  const { token } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const validate = () => {
    const e: typeof errors = {};
    if (!title.trim()) e.title = 'Título obrigatório';
    else if (title.trim().length < 10) e.title = 'Mínimo 10 caracteres';
    if (!content.trim()) e.content = 'Descrição obrigatória';
    else if (content.trim().length < 30) e.content = 'Mínimo 30 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!token) { navigation.navigate('Auth'); return; }
    if (!validate()) return;
    setLoading(true);
    try {
      const post = await postsApi.create(title.trim(), content.trim(), token);
      setTitle('');
      setContent('');
      navigation.replace('PostDetail', { postId: post.id });
    } catch (e: any) {
      setToastMessage(e.message ?? 'Não foi possível publicar. Tente novamente.');
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {toastMessage && (
        <ErrorToast message={toastMessage} onHide={() => setToastMessage(null)} colors={colors} />
      )}

      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.cancelBtn}>Cancelar</Text>
        </TouchableOpacity>
        <Text style={styles.topbarTitle}>Novo relato</Text>
        <TouchableOpacity
          style={[styles.publishBtn, (loading || !title.trim() || !content.trim()) && styles.publishBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading || !title.trim() || !content.trim()}
        >
          {loading
            ? <ActivityIndicator color={colors.textOnPrimary} size="small" />
            : <Text style={styles.publishBtnText}>Publicar</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.hintCard}>
          <Text style={styles.hintIcon}>💡</Text>
          <Text style={styles.hintText}>
            Seu relato pode ajudar outras pessoas. Evite dados pessoais e foque nos sinais de alerta que você percebeu.
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Título</Text>
          <TextInput
            style={[styles.textInput, errors.title && styles.inputError]}
            placeholder="Ex: Golpe do Pix por SMS..."
            placeholderTextColor={colors.textTertiary}
            value={title}
            onChangeText={v => { setTitle(v); if (errors.title) setErrors(p => ({ ...p, title: undefined })); }}
            maxLength={200}
            returnKeyType="next"
          />
          {errors.title
            ? <Text style={styles.errorText}>{errors.title}</Text>
            : <Text style={styles.charCount}>{title.length} / 200</Text>}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Descrição</Text>
          <TextInput
            style={[styles.textArea, errors.content && styles.inputError]}
            placeholder="Descreva o que aconteceu, como reconheceu o golpe e como se protegeu..."
            placeholderTextColor={colors.textTertiary}
            value={content}
            onChangeText={v => { setContent(v); if (errors.content) setErrors(p => ({ ...p, content: undefined })); }}
            multiline
            maxLength={MAX_CONTENT}
            textAlignVertical="top"
          />
          {errors.content
            ? <Text style={styles.errorText}>{errors.content}</Text>
            : <Text style={styles.charCount}>{content.length} / {MAX_CONTENT}</Text>}
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min((content.length / MAX_CONTENT) * 100, 100)}%` }]} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.surface },

  topbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: c.surface, borderBottomWidth: 0.5, borderBottomColor: c.border,
    paddingHorizontal: Spacing.lg, paddingTop: 52, paddingBottom: Spacing.md,
  },
  cancelBtn: { ...Typography.body, color: c.textSecondary },
  topbarTitle: { ...Typography.body, fontWeight: '500', color: c.textPrimary },
  publishBtn: {
    backgroundColor: c.primary, paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Radius.full, minWidth: 80, alignItems: 'center',
  },
  publishBtnDisabled: { opacity: 0.4 },
  publishBtnText: { ...Typography.small, fontWeight: '500', color: c.textOnPrimary },

  hintCard: {
    flexDirection: 'row', gap: Spacing.sm, backgroundColor: c.primaryLight,
    margin: Spacing.lg, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'flex-start',
  },
  hintIcon: { fontSize: 16 },
  hintText: { ...Typography.small, color: c.primary, flex: 1, lineHeight: 18 },

  fieldGroup: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  fieldLabel: { ...Typography.label, color: c.textSecondary, marginBottom: Spacing.xs },

  textInput: {
    backgroundColor: c.bg, borderWidth: 0.5, borderColor: c.borderMed,
    borderRadius: Radius.sm, paddingHorizontal: Spacing.md, paddingVertical: 11,
    fontSize: 14, color: c.textPrimary,
  },
  textArea: {
    backgroundColor: c.bg, borderWidth: 0.5, borderColor: c.borderMed,
    borderRadius: Radius.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md,
    fontSize: 14, color: c.textPrimary, minHeight: 160,
  },
  inputError: { borderColor: c.danger },
  errorText: { ...Typography.tiny, color: c.danger, marginTop: 3 },
  charCount: { ...Typography.tiny, color: c.textTertiary, textAlign: 'right', marginTop: 3 },

  progressBar: { height: 2, backgroundColor: c.border, marginHorizontal: Spacing.lg, borderRadius: 1 },
  progressFill: { height: 2, backgroundColor: c.primary, borderRadius: 1 },
});
