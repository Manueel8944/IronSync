import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useState, useEffect, useRef } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import Toast from "react-native-toast-message";
import { BASE_URL } from "../../constants/consts";
import { useAuthStore } from "../../stores/authStore";
import { useFeedStore } from "../../stores/feedStore";
import { calcLevel } from "../../utils/levelSystem";
import { formatVolume } from "../../utils/formatVolume";

function formatDuration(secs) {
  if (!secs) return "";
  const m = Math.floor(secs / 60);
  if (m < 60) return `${m}min`;
  return `${Math.floor(m / 60)}h ${m % 60}min`;
}

export default function PostCommentsScreen() {
  const { postId } = useLocalSearchParams();
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const currentUserId = useAuthStore((s) => s.user?._id);
  const { addComment, deleteComment } = useFeedStore();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");
  const inputRef = useRef(null);

  const headers = { headers: { Authorization: token } };

  useEffect(() => {
    loadPost();
  }, []);

  const loadPost = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${BASE_URL}/posts/${postId}`, headers);
      setPost(data);
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo cargar el post",
      });
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const newComment = await addComment(postId, text.trim());
      setPost((p) => ({
        ...p,
        comments: [
          ...p.comments,
          {
            _id: newComment._id,
            text: newComment.text,
            createdAt: newComment.createdAt,
            userId: { _id: currentUserId, username: newComment.user?.username },
          },
        ],
      }));
      setText("");
    } catch {
    } finally {
      setSending(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(postId, commentId);
      setPost((p) => ({
        ...p,
        comments: p.comments.filter((c) => c._id !== commentId),
      }));
    } catch {
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#c9ee01" />
      </View>
    );
  }

  const author = post?.userId;
  const initials = author?.username?.slice(0, 2).toUpperCase() ?? "??";
  const { level } = calcLevel(author?.xp ?? 0);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={18} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Comentarios</Text>
        <View style={{ width: 36 }} />
      </View>

      <FlatList
        data={post?.comments ?? []}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <PostPreview post={post} initials={initials} level={level} />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="chatbubble-outline" size={28} color="#333" />
            <Text style={styles.emptyText}>Sin comentarios aún</Text>
            <Text style={styles.emptySubText}>Sé el primero en comentar</Text>
          </View>
        }
        renderItem={({ item }) => (
          <CommentRow
            comment={item}
            currentUserId={currentUserId}
            postOwnerId={String(author?._id)}
            onDelete={() => handleDeleteComment(item._id)}
          />
        )}
      />

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Escribe un comentario…"
          placeholderTextColor="#333"
          value={text}
          onChangeText={setText}
          multiline
          maxLength={500}
        />
        <Pressable
          style={[
            styles.sendBtn,
            (!text.trim() || sending) && styles.sendBtnDisabled,
          ]}
          onPress={handleSend}
          disabled={!text.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator size={14} color="#090302" />
          ) : (
            <Ionicons name="send" size={14} color="#090302" />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function StatBlock({ icon, label, value }) {
  return (
    <View style={styles.statBlock}>
      <Ionicons name={icon} size={14} color="#c9ee01" />
      <Text style={styles.statBlockValue}>{value}</Text>
      <Text style={styles.statBlockLabel}>{label}</Text>
    </View>
  );
}

// Post
function PostPreview({ post, initials, level }) {
  if (!post) return null;
  return (
    <View style={styles.postPreview}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View>
          <Text style={styles.username}>
            {post.userId?.username ?? "Usuario"}
          </Text>
          <Text style={styles.userMeta}>Nv. {level}</Text>
        </View>
      </View>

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

      {!!post.content && <Text style={styles.postContent}>{post.content}</Text>}

      <View style={styles.divider} />
      <Text style={styles.commentsLabel}>
        {post.comments?.length ?? 0} comentarios
      </Text>
    </View>
  );
}

// Comentarios
function CommentRow({ comment, currentUserId, postOwnerId, onDelete }) {
  const user = comment.userId;
  const initials = user?.username?.slice(0, 2).toUpperCase() ?? "??";
  const isOwn =
    String(user?._id) === String(currentUserId) ||
    String(postOwnerId) === String(currentUserId);

  return (
    <View style={styles.commentRow}>
      <View style={styles.commentAvatar}>
        <Text style={styles.commentAvatarText}>{initials}</Text>
      </View>
      <View style={styles.commentBody}>
        <View style={styles.commentTop}>
          <Text style={styles.commentUsername}>
            {user?.username ?? "Usuario"}
          </Text>
          <Text style={styles.commentTime}>
            {formatTime(comment.createdAt)}
          </Text>
        </View>
        <Text style={styles.commentText}>{comment.text}</Text>
      </View>
      {isOwn && (
        <Pressable style={styles.deleteBtn} onPress={onDelete}>
          <Ionicons name="trash-outline" size={13} color="#333" />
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#090302" },
  center: {
    flex: 1,
    backgroundColor: "#090302",
    alignItems: "center",
    justifyContent: "center",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  postPreview: {
    backgroundColor: "#111",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#1e1e1e",
    padding: 14,
    marginBottom: 20,
    gap: 10,
  },
  postHeader: {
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
  userMeta: {
    color: "#444",
    fontSize: 11,
    marginTop: 1,
  },
  workoutBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#0e1600",
    borderWidth: 0.5,
    borderColor: "#2a3300",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  workoutBadgeName: {
    color: "#c9ee01",
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
  },

  workoutCard: {
    backgroundColor: "#0a1200",
    borderWidth: 0.5,
    borderColor: "#c9ee0130",
    borderRadius: 14,
    padding: 12,
    gap: 10,
    marginTop: 8,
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
  },
  postContent: {
    color: "#ccc",
    fontSize: 14,
    lineHeight: 21,
  },
  divider: {
    height: 0.5,
    backgroundColor: "#1e1e1e",
  },
  commentsLabel: {
    color: "#444",
    fontSize: 12,
    fontWeight: "600",
  },

  commentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 14,
  },
  commentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#151515",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  commentAvatarText: {
    color: "#888",
    fontSize: 11,
    fontWeight: "800",
  },
  commentBody: {
    flex: 1,
    gap: 3,
  },
  commentTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  commentUsername: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  commentTime: {
    color: "#333",
    fontSize: 11,
  },
  commentText: {
    color: "#aaa",
    fontSize: 13,
    lineHeight: 19,
  },
  deleteBtn: {
    paddingTop: 2,
    paddingLeft: 4,
  },

  emptyWrap: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    color: "#444",
    fontSize: 14,
    fontWeight: "700",
  },
  emptySubText: {
    color: "#2a2a2a",
    fontSize: 12,
  },

  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === "ios" ? 32 : 16,
    borderTopWidth: 0.5,
    borderTopColor: "#1a1a1a",
    backgroundColor: "#090302",
  },
  input: {
    flex: 1,
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: "#fff",
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: { opacity: 0.3 },
});
