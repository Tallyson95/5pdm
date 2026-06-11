import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { postsApi, tipsApi, PostItem, Tip } from '../services/api';
import { Avatar, Card, Divider, EmptyState, StarRating, Tag } from '../components/ui';
import { ThemeColors, Spacing, Typography, Radius } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { formatRelative } from '../utils/date';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [tip, setTip] = useState<Tip | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadTip = useCallback(async () => {
    try { const t = await tipsApi.random(); setTip(t); } catch {}
  }, []);

  const loadPosts = useCallback(async (pageNum = 0, replace = true) => {
    try {
      const data = await postsApi.list(pageNum);
      setPosts(prev => replace ? data.content : [...prev, ...data.content]);
      setTotalPages(data.total_pages);
      setPage(pageNum);
    } catch {}
  }, []);

  useEffect(() => {
    Promise.all([loadPosts(0), loadTip()]).finally(() => setLoading(false));
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadPosts(0), loadTip()]);
    setRefreshing(false);
  };

  const loadMore = async () => {
    if (loadingMore || page + 1 >= totalPages) return;
    setLoadingMore(true);
    await loadPosts(page + 1, false);
    setLoadingMore(false);
  };

  const renderPost = ({ item }: { item: PostItem }) => (
    <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('PostDetail', { postId: item.id })}>
      <Card style={styles.postCard}>
        <Tag label="Relato" />
        <Text style={styles.postTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.postExcerpt} numberOfLines={2}>{item.content}</Text>
        <Divider style={{ marginVertical: Spacing.sm }} />
        <View style={styles.postMeta}>
          <View style={styles.postAuthorRow}>
            <Avatar name={item.author?.name ?? '?'} size={20} />
            <Text style={styles.postAuthorText}>{item.author?.name ?? 'Anônimo'}</Text>
            <Text style={styles.postDate}> · {formatRelative(item.created_at)}</Text>
          </View>
          <View style={styles.postStats}>
            <View style={styles.stat}>
              <Text style={styles.statStar}>★</Text>
              <Text style={styles.statText}>{item.avg_rating > 0 ? item.avg_rating.toFixed(1) : '—'}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statText}>💬 {item.comment_count}</Text>
            </View>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  const ListHeader = () => (
    <>
      <View style={styles.topbar}>
        <Text style={styles.logo}>Alerta<Text style={styles.logoAccent}>Digital</Text></Text>
      </View>
      {tip && (
        <TouchableOpacity activeOpacity={0.85} style={styles.tipCard}>
          <Text style={styles.tipLabel}>🛡️  Dica do dia</Text>
          <Text style={styles.tipTitle}>{tip.title}</Text>
          <Text style={styles.tipBody} numberOfLines={2}>{tip.content}</Text>
        </TouchableOpacity>
      )}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Relatos recentes</Text>
      </View>
    </>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={i => String(i.id)}
        renderItem={renderPost}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <EmptyState icon="📭" title="Nenhum relato ainda" subtitle="Seja o primeiro a compartilhar." />
        }
        ListFooterComponent={
          loadingMore ? <ActivityIndicator color={colors.primary} style={{ padding: Spacing.lg }} /> : null
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={styles.listContent}
      />
      <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={() => navigation.navigate('CreatePost')}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg },
  listContent: { paddingBottom: 100 },

  topbar: {
    backgroundColor: c.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: c.border,
    paddingHorizontal: Spacing.lg,
    paddingTop: 52,
    paddingBottom: Spacing.md,
  },
  logo: { ...Typography.h2, color: c.textPrimary },
  logoAccent: { color: c.primary },

  tipCard: {
    backgroundColor: c.primaryLight,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  tipLabel: { ...Typography.label, color: c.primaryDark, marginBottom: 4 },
  tipTitle: { ...Typography.body, fontWeight: '500', color: c.primary, marginBottom: 3 },
  tipBody: { ...Typography.small, color: c.primary },

  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  sectionTitle: { ...Typography.label, color: c.textSecondary },

  postCard: { marginHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  postTitle: { ...Typography.body, fontWeight: '500', color: c.textPrimary, marginTop: Spacing.sm, marginBottom: 3 },
  postExcerpt: { ...Typography.small, color: c.textSecondary },

  postMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  postAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  postAuthorText: { ...Typography.tiny, fontWeight: '500', color: c.textSecondary },
  postDate: { ...Typography.tiny, color: c.textTertiary },

  postStats: { flexDirection: 'row', gap: Spacing.md },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statStar: { fontSize: 12, color: c.amber },
  statText: { ...Typography.tiny, color: c.textTertiary },

  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: c.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: { fontSize: 24, color: c.textOnPrimary, lineHeight: 28 },
});
