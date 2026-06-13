import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useState, useCallback } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import TabBar from "../../components/TabBar";
import CreatePostModal from "../../components/CreatePostModal";
import { calcLevel } from "../../utils/levelSystem";
import { useFeedStore } from "../../stores/feedStore";
import { useAuthStore } from "../../stores/authStore";
import { formatVolume } from "../../utils/formatVolume";

const TABS = ["Global", "Amigos"];

export default function FeedScreen() {
  const router = useRouter();
  const currentUserId = useAuthStore((s) => s.user?._id);

  const {
    posts,
    loading,
    refreshing,
    hasMore,
    tab,
    actionLoading,
    loadFeed,
    refresh,
    toggleLike,
    deletePost,
    setTab,
  } = useFeedStore();

  const [createVisible, setCreateVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadFeed(tab, true);
    }, []),
  );

  const handleEndReached = () => {
    if (!loading && hasMore) loadFeed();
  };

  const goProfile = (userId) =>
    router.push({ pathname: "/(shared)/viewProfile", params: { userId } });

  const renderPost = ({ item }) => (
    <PostCard
      post={item}
      currentUserId={currentUserId}
      onLike={() => toggleLike(item._id)}
      onDelete={() => deletePost(item._id)}
      onProfile={() => goProfile(item.userId?._id)}
      onComments={() =>
        router.push({
          pathname: "/(shared)/postComments",
          params: { postId: item._id },
        })
      }
      actionLoading={!!actionLoading[item._id]}
    />
  );

  return (
    <View style={styles.container}>
      {/* header */}
      <View style={styles.topBar}>
        <Text style={styles.topLabel}>FEED</Text>
        <Pressable
          style={styles.createBtn}
          onPress={() => setCreateVisible(true)}
        >
          <Ionicons name="add" size={18} color="#090302" />
        </Pressable>
      </View>

      {/* tabs global amigos */}
      <View style={styles.tabRow}>
        {TABS.map((t, i) => {
          const key = i === 0 ? "global" : "friends";
          return (
            <Pressable
              key={t}
              style={[styles.tabBtn, tab === key && styles.tabBtnActive]}
              onPress={() => setTab(key)}
            >
              <Text
                style={[styles.tabText, tab === key && styles.tabTextActive]}
              >
                {t}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={renderPost}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#c9ee01"
          />
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyFeed tab={tab} onCreate={() => setCreateVisible(true)} />
          ) : null
        }
        ListFooterComponent={
          loading && posts.length > 0 ? (
            <ActivityIndicator
              color="#c9ee01"
              style={{ paddingVertical: 24 }}
            />
          ) : (
            <View style={{ height: 100 }} />
          )
        }
      />

      {loading && posts.length === 0 && (
        <View style={styles.fullLoader}>
          <ActivityIndicator color="#c9ee01" />
        </View>
      )}

      <CreatePostModal
        visible={createVisible}
        onClose={() => setCreateVisible(false)}
      />

      <TabBar />
    </View>
  );
}

function PostCard({
  post,
  currentUserId,
  onLike,
  onDelete,
  onProfile,
  onComments,
  actionLoading,
}) {
  const user = post.userId;
  const initials = user?.username?.slice(0, 2).toUpperCase() ?? "??";
  const { level } = calcLevel(user?.xp ?? 0);
  const timeAgo = formatTime(post.createdAt);
  return (
    <View style={styles.card}>
      {/* parte del avatar */}
      <View style={styles.cardHeader}>
        <Pressable style={styles.cardHeaderLeft} onPress={onProfile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View>
            <Text style={styles.username}>{user?.username ?? "Usuario"}</Text>
            <Text style={styles.meta}>
              Nv. {level} · {timeAgo}
            </Text>
          </View>
        </Pressable>
        {post.isOwn && (
          <Pressable style={styles.moreBtn} onPress={onDelete}>
            <Ionicons name="trash-outline" size={14} color="#444" />
          </Pressable>
        )}
      </View>

      {!!post.content && <Text style={styles.content}>{post.content}</Text>}

      {/* mostrar wokout */}
      {post.workoutSnapshot && (
        <View style={styles.workoutCard}>
          <View style={styles.workoutCardHeader}>
            <View style={styles.workoutIconBox}>
              <Ionicons name="barbell-outline" size={16} color="#c9ee01" />
            </View>
            <Text style={styles.workoutCardTitle}>ENTRENO COMPLETADO</Text>
          </View>
          <View style={styles.workoutGrid}>
            {!!post.workoutSnapshot.durationSeconds && (
              <StatBlock
                icon="time-outline"
                label="Duración"
                value={formatDuration(post.workoutSnapshot.durationSeconds)}
              />
            )}
            {!!post.workoutSnapshot.totalVolume && (
              <StatBlock
                icon="barbell-outline"
                label="Volumen"
                value={formatVolume(post.workoutSnapshot.totalVolume)}
              />
            )}
            {!!post.workoutSnapshot.totalExercises && (
              <StatBlock
                icon="body-outline"
                label="Ejercicios"
                value={String(post.workoutSnapshot.totalExercises)}
              />
            )}
            {!!post.workoutSnapshot.totalSets && (
              <StatBlock
                icon="layers-outline"
                label="Series"
                value={String(post.workoutSnapshot.totalSets)}
              />
            )}
          </View>
        </View>
      )}

      {/* acciones del post */}
      <View style={styles.cardActions}>
        <Pressable style={styles.actionChip} onPress={onLike}>
          <Ionicons
            name={post.isLiked ? "heart" : "heart-outline"}
            size={16}
            color={post.isLiked ? "#ff5c5c" : "#444"}
          />
          <Text
            style={[
              styles.actionChipText,
              post.isLiked && { color: "#ff5c5c" },
            ]}
          >
            {post.likesCount ?? 0}
          </Text>
        </Pressable>

        <Pressable style={styles.actionChip} onPress={onComments}>
          <Ionicons name="chatbubble-outline" size={15} color="#444" />
          <Text style={styles.actionChipText}>{post.commentsCount ?? 0}</Text>
        </Pressable>

        <View style={{ flex: 1 }} />

        {post.visibility === "friends" && (
          <View style={styles.visibilityTag}>
            <Ionicons name="people-outline" size={10} color="#555" />
            <Text style={styles.visibilityText}>Amigos</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// bloque para las stats
function StatBlock({ icon, label, value }) {
  return (
    <View style={styles.statBlock}>
      <Ionicons name={icon} size={14} color="#c9ee01" />
      <Text style={styles.statBlockValue}>{value}</Text>
      <Text style={styles.statBlockLabel}>{label}</Text>
    </View>
  );
}

// Feed vacio
function EmptyFeed({ tab, onCreate }) {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name={tab === "friends" ? "people-outline" : "newspaper-outline"}
          size={28}
          color="#333"
        />
      </View>
      <Text style={styles.emptyTitle}>
        {tab === "friends" ? "Nada de tus amigos aún" : "Feed vacío"}
      </Text>
      <Text style={styles.emptyText}>
        {tab === "friends"
          ? "Tus amigos no han publicado nada todavía."
          : "Sé el primero en compartir un entreno."}
      </Text>
      {tab === "global" && (
        <Pressable style={styles.emptyBtn} onPress={onCreate}>
          <Ionicons name="add" size={16} color="#090302" />
          <Text style={styles.emptyBtnText}>Crear post</Text>
        </Pressable>
      )}
    </View>
  );
}

function formatTime(iso) {
  if (!iso) return "";
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "Ahora";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function formatDuration(secs) {
  if (!secs) return "";
  const m = Math.floor(secs / 60);
  if (m < 60) return `${m}min`;
  return `${Math.floor(m / 60)}h ${m % 60}min`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  fullLoader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 80,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topLabel: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  createBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },

  tabRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 14,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    alignItems: "center",
  },
  tabBtnActive: {
    backgroundColor: "#1e2600",
    borderColor: "#c9ee01",
  },
  tabText: {
    color: "#444",
    fontSize: 12,
    fontWeight: "700",
  },
  tabTextActive: {
    color: "#c9ee01",
  },

  card: {
    backgroundColor: "#111",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#1e1e1e",
    padding: 14,
    marginBottom: 10,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#1e2600",
    borderWidth: 1.5,
    borderColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#c9ee01",
    fontSize: 14,
    fontWeight: "900",
  },
  username: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
  },
  meta: {
    color: "#444",
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  moreBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    color: "#ccc",
    fontSize: 14,
    lineHeight: 21,
  },

  workoutCard: {
    backgroundColor: "#0a1200",
    borderWidth: 0.5,
    borderColor: "#c9ee0130",
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  workoutCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  workoutIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee0150",
    alignItems: "center",
    justifyContent: "center",
  },
  workoutCardTitle: {
    color: "#c9ee01",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    opacity: 0.7,
  },
  workoutGrid: {
    flexDirection: "row",
    gap: 6,
  },
  statBlock: {
    flex: 1,
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#1e1e1e",
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
    gap: 3,
  },
  statBlockValue: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
  statBlockLabel: {
    color: "#444",
    fontSize: 9,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: "#1a1a1a",
  },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  actionChipText: {
    color: "#444",
    fontSize: 13,
    fontWeight: "700",
  },
  visibilityTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  visibilityText: {
    color: "#333",
    fontSize: 10,
    fontWeight: "600",
  },

  emptyWrap: {
    alignItems: "center",
    paddingVertical: 64,
    gap: 10,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  emptyText: {
    color: "#333",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    backgroundColor: "#c9ee01",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  emptyBtnText: {
    color: "#090302",
    fontSize: 13,
    fontWeight: "700",
  },
});
