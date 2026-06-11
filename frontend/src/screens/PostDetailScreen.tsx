import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, Modal, KeyboardAvoidingView,
  Platform, Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { postsApi, tipsApi, PostDetail, Tip } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Avatar, Card, Divider, StarRating, Tag } from '../components/ui';
import { ThemeColors, Spacing, Typography, Radius } from '../theme';
import { formatRelative } from '../utils/date';

export default function PostDetailScreen() {
  const { params } = useRoute<any>();
  const navigation = useNavigation<any>();
  const { token, user } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedRating, setSelectedRating] = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [alreadyRated, setAlreadyRated] = useState(false);

  const [comment, setComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  const [tipModal, setTipModal] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const isAuthor = post?.author?.id === user?.id;

  const load = useCallback(async () => {
    try {
      const data = await postsApi.detail(params.postId);
      setPost(data);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar o relato.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }, [params.postId]);

  useEffect(() => { load(); }, []);

  const submitRating = async () => {
    if (!token) { navigation.navigate('Auth'); return; }
    if (selectedRating === 0) return;
    setRatingLoading(true);
    try {
      await postsApi.rate(params.postId, selectedRating, token);
      setAlreadyRated(true);
      const t = await tipsApi.random();
      setTip(t);
      setTipModal(true);
      load();
    } catch (e: any) {
      if (e.message?.includes('409') || e.message?.includes('Já avaliado')) {
        setAlreadyRated(true);
        Alert.alert('Aviso', 'Você já avaliou este relato.');
      } else {
        Alert.alert('Erro', e.message ?? 'Tente novamente.');
      }
    } finally {
      setRatingLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!token) return;
    Alert.alert('Apagar post', 'Tem certeza? Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar', style: 'destructive', onPress: async () => {
          setDeleteLoading(true);
          try {
            await postsApi.delete(params.postId, token);
            navigation.goBack();
          } catch (e: any) {
            Alert.alert('Erro', e.message ?? 'Não foi possível apagar.');
            setDeleteLoading(false);
          }
        },
      },
    ]);
  };

  const submitComment = async () => {
    if (!token) { navigation.navigate('Auth'); return; }
    if (!comment.trim()) return;
    setCommentLoading(true);
    try {
      await postsApi.comment(params.postId, comment.trim(), token);
      setComment('');
      load();
    } catch (e: any) {
      Alert.alert('Erro', e.message ?? 'Tente novamente.');
    } finally {
      setCommentLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!post) return null;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backBtn}>←</Text>
        </TouchableOpacity>
        <Text style={styles.topbarTitle}>Relato</Text>
        {isAuthor ? (
          <TouchableOpacity onPress={handleDelete} disabled={deleteLoading} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            {deleteLoading
              ? <ActivityIndicator size="small" color={colors.danger} />
              : <Text style={styles.deleteBtn}>Apagar</Text>}
          </TouchableOpacity>
        ) : (
          <View style={{ width: 52 }} />
        )}
      </View>

      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.hero}>
          <Tag label="Relato" />
          <Text style={styles.postTitle}>{post.title}</Text>
          <View style={styles.authorRow}>
            <Avatar name={post.author?.name ?? '?'} size={24} />
            <Text style={styles.authorName}>{post.author?.name ?? 'Anônimo'}</Text>
            <Text style={styles.authorDate}> · {formatRelative(post.created_at)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.postContent}>{post.content}</Text>
        </View>

        <Divider style={{ marginHorizontal: Spacing.lg }} />

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            {alreadyRated ? 'Sua avaliação foi registrada' : 'Quão útil foi este relato?'}
          </Text>
          {post.avg_rating > 0 && (
            <Text style={styles.avgRating}>Média: {post.avg_rating.toFixed(1)} ({post.rating_count} avaliações)</Text>
          )}
          {!alreadyRated ? (
            <View style={styles.ratingRow}>
              <StarRating value={selectedRating} onChange={setSelectedRating} size={32} />
              <TouchableOpacity
                style={[styles.rateBtn, selectedRating === 0 && styles.rateBtnDisabled]}
                onPress={submitRating}
                disabled={selectedRating === 0 || ratingLoading}
              >
                {ratingLoading
                  ? <ActivityIndicator color={colors.textOnPrimary} size="small" />
                  : <Text style={styles.rateBtnText}>Avaliar</Text>}
              </TouchableOpacity>
            </View>
          ) : (
            <StarRating value={selectedRating || Math.round(post.avg_rating)} readonly size={28} />
          )}
        </View>

        <Divider style={{ marginHorizontal: Spacing.lg }} />

        <View style={[styles.section, { paddingBottom: Spacing.sm }]}>
          <Text style={styles.sectionLabel}>Comentários ({post.comments.length})</Text>
        </View>

        {post.comments.length === 0 && (
          <Text style={styles.noComments}>Nenhum comentário ainda. Seja o primeiro!</Text>
        )}

        {post.comments.map((c, i) => (
          <View key={c.id}>
            <View style={styles.commentItem}>
              <Avatar name={c.author?.name ?? '?'} size={28} />
              <View style={{ flex: 1 }}>
                <View style={styles.commentHeader}>
                  <Text style={styles.commentAuthor}>{c.author?.name ?? 'Anônimo'}</Text>
                  <Text style={styles.commentTime}>{formatRelative(c.created_at)}</Text>
                </View>
                <Text style={styles.commentText}>{c.content}</Text>
              </View>
            </View>
            {i < post.comments.length - 1 && <Divider style={{ marginLeft: 52, marginVertical: 0 }} />}
          </View>
        ))}
      </ScrollView>

      <View style={styles.commentInputBar}>
        <TextInput
          style={styles.commentInput}
          placeholder={token ? 'Escreva um comentário...' : 'Entre para comentar'}
          placeholderTextColor={colors.textTertiary}
          value={comment}
          onChangeText={setComment}
          editable={!!token}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!comment.trim() || commentLoading) && { opacity: 0.4 }]}
          onPress={submitComment}
          disabled={!comment.trim() || commentLoading}
        >
          {commentLoading
            ? <ActivityIndicator color={colors.textOnPrimary} size="small" />
            : <Text style={styles.sendIcon}>➤</Text>}
        </TouchableOpacity>
      </View>

      <Modal visible={tipModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalIcon}>🛡️</Text>
            <Text style={styles.modalTitle}>Obrigado pela avaliação!</Text>
            <Text style={styles.modalTipLabel}>Dica de segurança</Text>
            <Text style={styles.modalTipTitle}>{tip?.title}</Text>
            <Text style={styles.modalTipBody}>{tip?.content}</Text>
            <TouchableOpacity style={styles.modalBtn} onPress={() => setTipModal(false)}>
              <Text style={styles.modalBtnText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg },

  topbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: c.surface, borderBottomWidth: 0.5, borderBottomColor: c.border,
    paddingHorizontal: Spacing.lg, paddingTop: 52, paddingBottom: Spacing.md,
  },
  backBtn: { fontSize: 22, color: c.textSecondary },
  topbarTitle: { ...Typography.body, fontWeight: '500', color: c.textPrimary },
  deleteBtn: { ...Typography.small, color: c.danger },

  hero: { backgroundColor: c.primaryLight, padding: Spacing.lg, gap: Spacing.sm },
  postTitle: { ...Typography.h2, color: c.primary, marginTop: Spacing.sm },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  authorName: { ...Typography.small, fontWeight: '500', color: c.primary },
  authorDate: { ...Typography.small, color: c.primaryMid },

  section: { padding: Spacing.lg },
  sectionLabel: { ...Typography.label, color: c.textSecondary, marginBottom: Spacing.sm },
  postContent: { ...Typography.body, color: c.textPrimary },

  avgRating: { ...Typography.tiny, color: c.textTertiary, marginBottom: Spacing.sm },
  ratingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rateBtn: {
    backgroundColor: c.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderRadius: Radius.md, minWidth: 80, alignItems: 'center',
  },
  rateBtnDisabled: { opacity: 0.4 },
  rateBtnText: { ...Typography.small, fontWeight: '500', color: c.textOnPrimary },

  noComments: { ...Typography.small, color: c.textTertiary, textAlign: 'center', paddingVertical: Spacing.lg },

  commentItem: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  commentHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: 3 },
  commentAuthor: { ...Typography.tiny, fontWeight: '500', color: c.textPrimary },
  commentTime: { ...Typography.tiny, color: c.textTertiary },
  commentText: { ...Typography.small, color: c.textSecondary },

  commentInputBar: {
    flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-end',
    padding: Spacing.md, backgroundColor: c.surface, borderTopWidth: 0.5, borderTopColor: c.border,
  },
  commentInput: {
    flex: 1, backgroundColor: c.bg, borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: 14, color: c.textPrimary, maxHeight: 100,
    borderWidth: 0.5, borderColor: c.border,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center',
  },
  sendIcon: { color: c.textOnPrimary, fontSize: 16 },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(4,52,44,0.5)',
    justifyContent: 'center', padding: Spacing.xl,
  },
  modalCard: { backgroundColor: c.surface, borderRadius: Radius.lg, padding: Spacing.xl },
  modalIcon: { fontSize: 32, marginBottom: Spacing.sm },
  modalTitle: { ...Typography.h3, color: c.textPrimary, marginBottom: Spacing.md },
  modalTipLabel: { ...Typography.label, color: c.primary, marginBottom: 4 },
  modalTipTitle: { ...Typography.body, fontWeight: '500', color: c.textPrimary, marginBottom: 4 },
  modalTipBody: { ...Typography.small, color: c.textSecondary, marginBottom: Spacing.lg },
  modalBtn: { backgroundColor: c.primary, borderRadius: Radius.md, paddingVertical: 13, alignItems: 'center' },
  modalBtnText: { ...Typography.body, fontWeight: '500', color: c.textOnPrimary },
});
