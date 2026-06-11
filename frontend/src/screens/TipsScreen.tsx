import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Linking,
} from 'react-native';
import { tipsApi, redditApi, Tip, RedditPost } from '../services/api';
import { ThemeColors, Spacing, Typography, Radius } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { formatRelative } from '../utils/date';

export default function TipsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [tips, setTips] = useState<Tip[]>([]);
  const [reddit, setReddit] = useState<RedditPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [redditError, setRedditError] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, r] = await Promise.allSettled([tipsApi.list(), redditApi.golpes(8)]);
      if (t.status === 'fulfilled') setTips(t.value);
      if (r.status === 'fulfilled') { setReddit(r.value); setRedditError(false); }
      else setRedditError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.topbar}>
        <Text style={styles.logo}>Alerta<Text style={styles.logoAccent}>Digital</Text></Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Dicas de segurança</Text>
      </View>

      {tips.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma dica disponível no momento.</Text>
      ) : (
        <View style={styles.tipList}>
          {tips.map((tip, i) => (
            <View key={tip.id}>
              <View style={styles.tipRow}>
                <Text style={styles.tipIcon}>🛡️</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                  <Text style={styles.tipBody}>{tip.content}</Text>
                </View>
              </View>
              {i < tips.length - 1 && <View style={styles.tipDivider} />}
            </View>
          ))}
        </View>
      )}

      <View style={[styles.sectionHeader, { marginTop: Spacing.xl }]}>
        <Text style={styles.sectionTitle}>r/golpes — recentes</Text>
        <TouchableOpacity onPress={() => Linking.openURL('https://reddit.com/r/golpes')}>
          <Text style={styles.sectionLink}>Abrir Reddit</Text>
        </TouchableOpacity>
      </View>

      {redditError ? (
        <View style={styles.redditError}>
          <Text style={styles.redditErrorText}>Não foi possível carregar os posts do Reddit.</Text>
        </View>
      ) : reddit.length === 0 ? (
        <Text style={styles.emptyText}>Nenhum post encontrado.</Text>
      ) : (
        reddit.map(post => (
          <TouchableOpacity
            key={post.reddit_id}
            style={styles.redditCard}
            activeOpacity={0.75}
            onPress={() => Linking.openURL(post.url)}
          >
            <View style={styles.redditIconCol}>
              <Text style={styles.redditIcon}>↗</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.redditTitle} numberOfLines={2}>{post.title}</Text>
              <Text style={styles.redditMeta}>u/{post.author} · {formatRelative(post.created_at)}</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg },

  topbar: {
    backgroundColor: c.surface, borderBottomWidth: 0.5, borderBottomColor: c.border,
    paddingHorizontal: Spacing.lg, paddingTop: 52, paddingBottom: Spacing.md,
  },
  logo: { ...Typography.h2, color: c.textPrimary },
  logoAccent: { color: c.primary },

  sectionHeader: {
    paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: Spacing.sm,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  sectionTitle: { ...Typography.label, color: c.textSecondary },
  sectionLink: { ...Typography.small, color: c.primary },

  emptyText: { ...Typography.small, color: c.textTertiary, paddingHorizontal: Spacing.lg, marginTop: Spacing.sm },

  tipList: {
    marginHorizontal: Spacing.lg, backgroundColor: c.surface,
    borderRadius: Radius.lg, borderWidth: 0.5, borderColor: c.border, overflow: 'hidden',
  },
  tipRow: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.md, alignItems: 'flex-start' },
  tipIcon: { fontSize: 18, marginTop: 1 },
  tipTitle: { ...Typography.small, fontWeight: '500', color: c.textPrimary, marginBottom: 2 },
  tipBody: { ...Typography.tiny, color: c.textSecondary, lineHeight: 17 },
  tipDivider: { height: 0.5, backgroundColor: c.border, marginLeft: 46 },

  redditCard: {
    flexDirection: 'row', gap: Spacing.md, marginHorizontal: Spacing.lg, marginBottom: Spacing.sm,
    backgroundColor: c.surface, borderRadius: Radius.lg, borderWidth: 0.5, borderColor: c.border,
    padding: Spacing.md, alignItems: 'flex-start',
  },
  redditIconCol: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: c.coralLight, alignItems: 'center', justifyContent: 'center',
  },
  redditIcon: { fontSize: 14, color: c.coral },
  redditTitle: { ...Typography.small, fontWeight: '500', color: c.textPrimary, marginBottom: 3, flex: 1 },
  redditMeta: { ...Typography.tiny, color: c.textTertiary },

  redditError: { marginHorizontal: Spacing.lg, backgroundColor: c.dangerLight, borderRadius: Radius.md, padding: Spacing.md },
  redditErrorText: { ...Typography.small, color: c.danger },
});
