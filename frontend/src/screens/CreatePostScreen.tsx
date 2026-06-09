import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { postsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Colors, Spacing, Typography, Radius } from '../theme';

const MAX_CONTENT = 2000;

export default function CreatePostScreen() {
  const navigation = useNavigation<any>();
  const { token } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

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
      await postsApi.create(title.trim(), content.trim(), token);
      Alert.alert('Publicado!', 'Seu relato foi compartilhado.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert('Erro', e.message ?? 'Não foi possível publicar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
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
            ? <ActivityIndicator color={Colors.textOnPrimary} size="small" />
            : <Text style={styles.publishBtnText}>Publicar</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Tip hint */}
        <View style={styles.hintCard}>
          <Text style={styles.hintIcon}>💡</Text>
          <Text style={styles.hintText}>
            Seu relato pode ajudar outras pessoas. Evite dados pessoais e foque nos sinais de alerta que você percebeu.
          </Text>
        </View>

        {/* Title */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Título</Text>
          <TextInput
            style={[styles.textInput, errors.title && styles.inputError]}
            placeholder="Ex: Golpe do Pix por SMS..."
            placeholderTextColor={Colors.textTertiary}
            value={title}
            onChangeText={v => { setTitle(v); if (errors.title) setErrors(p => ({ ...p, title: undefined })); }}
            maxLength={200}
            returnKeyType="next"
          />
          {errors.title ? (
            <Text style={styles.errorText}>{errors.title}</Text>
          ) : (
            <Text style={styles.charCount}>{title.length} / 200</Text>
          )}
        </View>

        {/* Content */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Descrição</Text>
          <TextInput
            style={[styles.textArea, errors.content && styles.inputError]}
            placeholder="Descreva o que aconteceu, como reconheceu o golpe e como se protegeu..."
            placeholderTextColor={Colors.textTertiary}
            value={content}
            onChangeText={v => { setContent(v); if (errors.content) setErrors(p => ({ ...p, content: undefined })); }}
            multiline
            maxLength={MAX_CONTENT}
            textAlignVertical="top"
          />
          {errors.content ? (
            <Text style={styles.errorText}>{errors.content}</Text>
          ) : (
            <Text style={styles.charCount}>{content.length} / {MAX_CONTENT}</Text>
          )}
        </View>

        {/* Character progress */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min((content.length / MAX_CONTENT) * 100, 100)}%` }]} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },

  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingTop: 52,
    paddingBottom: Spacing.md,
  },
  cancelBtn: { ...Typography.body, color: Colors.textSecondary },
  topbarTitle: { ...Typography.body, fontWeight: '500', color: Colors.textPrimary },
  publishBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    minWidth: 80,
    alignItems: 'center',
  },
  publishBtnDisabled: { opacity: 0.4 },
  publishBtnText: { ...Typography.small, fontWeight: '500', color: Colors.textOnPrimary },

  hintCard: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    margin: Spacing.lg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'flex-start',
  },
  hintIcon: { fontSize: 16 },
  hintText: { ...Typography.small, color: Colors.primaryDark, flex: 1, lineHeight: 18 },

  fieldGroup: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  fieldLabel: { ...Typography.label, color: Colors.textSecondary, marginBottom: Spacing.xs },

  textInput: {
    backgroundColor: Colors.bg,
    borderWidth: 0.5,
    borderColor: Colors.borderMed,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  textArea: {
    backgroundColor: Colors.bg,
    borderWidth: 0.5,
    borderColor: Colors.borderMed,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    minHeight: 160,
  },
  inputError: { borderColor: Colors.danger },
  errorText: { ...Typography.tiny, color: Colors.danger, marginTop: 3 },
  charCount: { ...Typography.tiny, color: Colors.textTertiary, textAlign: 'right', marginTop: 3 },

  progressBar: {
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
    borderRadius: 1,
  },
  progressFill: {
    height: 2,
    backgroundColor: Colors.primary,
    borderRadius: 1,
  },
});
