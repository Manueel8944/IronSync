import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from "react-native";
import { useState, useCallback, useRef } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import TabBar from "../../components/TabBar";
import { calcLevel } from "../../utils/levelSystem";
import { useFriendsStore } from "../../stores/friendsStore";

const TABS = ["Explorar", "Solicitudes", "Amigos"];

export default function FriendsScreen() {
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const searchTimer = useRef(null);

  const {
    users,
    requests,
    friends,
    loading,
    actionLoading,
    loadAll,
    searchUsers,
    sendRequest,
    acceptRequest,
    rejectRequest,
    removeFriend,
  } = useFriendsStore();

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, []),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  }, []);

  const handleSearch = (text) => {
    setSearch(text);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => searchUsers(text), 350);
  };

  const goProfile = (userId) =>
    router.push({ pathname: "/(shared)/viewProfile", params: { userId } });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#c9ee01" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* header */}
      <View style={styles.topBar}>
        <Text style={styles.topLabel}>AMIGOS</Text>
        {requests.length > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{requests.length}</Text>
          </View>
        )}
      </View>

      {/* tabs */}
      <View style={styles.tabRow}>
        {TABS.map((t, i) => (
          <Pressable
            key={t}
            style={[styles.tabBtn, tab === i && styles.tabBtnActive]}
            onPress={() => setTab(i)}
          >
            <Text style={[styles.tabText, tab === i && styles.tabTextActive]}>
              {t}
              {i === 1 && requests.length > 0 ? ` (${requests.length})` : ""}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* buscar */}
      {tab === 0 && (
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={15} color="#555" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar usuario…"
            placeholderTextColor="#444"
            value={search}
            onChangeText={handleSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {search.length > 0 && (
            <Pressable
              onPress={() => {
                setSearch("");
                searchUsers("");
              }}
            >
              <Ionicons name="close-circle" size={16} color="#555" />
            </Pressable>
          )}
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#c9ee01"
          />
        }
      >
        {/*tab 1 */}
        {tab === 0 && (
          <>
            {users.length === 0 ? (
              <EmptyState icon="people-outline" text="Sin resultados" />
            ) : (
              users.map((u) => (
                <UserCard
                  key={String(u._id)}
                  user={u}
                  loading={!!actionLoading[String(u._id)]}
                  onProfile={() => goProfile(String(u._id))}
                  action={
                    u.status === "friend"
                      ? null
                      : u.status === "sent"
                        ? {
                            label: "Enviada",
                            icon: "time-outline",
                            disabled: true,
                            color: "#444",
                          }
                        : u.status === "received"
                          ? {
                              label: "Aceptar",
                              icon: "checkmark-outline",
                              color: "#c9ee01",
                              onPress: () => acceptRequest(String(u._id)),
                            }
                          : {
                              label: "Añadir",
                              icon: "person-add-outline",
                              color: "#c9ee01",
                              onPress: () => sendRequest(String(u._id)),
                            }
                  }
                  friendBadge={u.status === "friend"}
                />
              ))
            )}
          </>
        )}

        {/* tab 2 */}
        {tab === 1 && (
          <>
            {requests.length === 0 ? (
              <EmptyState
                icon="mail-outline"
                text="Sin solicitudes pendientes"
              />
            ) : (
              requests.map((u) => (
                <UserCard
                  key={String(u._id)}
                  user={u}
                  loading={!!actionLoading[String(u._id)]}
                  onProfile={() => goProfile(String(u._id))}
                  action={{
                    label: "Aceptar",
                    icon: "checkmark-outline",
                    color: "#c9ee01",
                    onPress: () => acceptRequest(String(u._id)),
                  }}
                  secondAction={{
                    label: "Rechazar",
                    icon: "close-outline",
                    color: "#ff4444",
                    onPress: () => rejectRequest(String(u._id)),
                  }}
                />
              ))
            )}
          </>
        )}

        {/* tab 3 */}
        {tab === 2 && (
          <>
            {friends.length === 0 ? (
              <EmptyState icon="heart-outline" text="Aún no tienes amigos" />
            ) : (
              friends.map((u) => (
                <UserCard
                  key={String(u._id)}
                  user={u}
                  loading={!!actionLoading[String(u._id)]}
                  onProfile={() => goProfile(String(u._id))}
                  action={{
                    label: "Eliminar",
                    icon: "person-remove-outline",
                    color: "#ff4444",
                    onPress: () => removeFriend(String(u._id)),
                  }}
                />
              ))
            )}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
      <TabBar />
    </View>
  );
}

// mostrar usuario
function UserCard({
  user,
  loading,
  onProfile,
  action,
  secondAction,
  friendBadge,
}) {
  const { level } = calcLevel(user.xp ?? 0);
  const initials = user.username?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <View style={styles.card}>
      <Pressable style={styles.cardLeft} onPress={onProfile}>
        <View style={styles.cardAvatar}>
          <Text style={styles.cardAvatarText}>{initials}</Text>
        </View>
        <View style={styles.cardMeta}>
          <View style={styles.cardNameRow}>
            <Text style={styles.cardName}>{user.username}</Text>
            {friendBadge && (
              <View style={styles.friendBadge}>
                <Ionicons name="people" size={9} color="#c9ee01" />
                <Text style={styles.friendBadgeText}>Amigo</Text>
              </View>
            )}
          </View>
          <Text style={styles.cardSub}>Nivel {level}</Text>
        </View>
      </Pressable>
      <View style={styles.cardActions}>
        <Pressable style={styles.profileBtn} onPress={onProfile}>
          <Ionicons name="eye-outline" size={14} color="#666" />
        </Pressable>
        {action && <ActionBtn btn={action} loading={loading} />}
        {secondAction && <ActionBtn btn={secondAction} loading={loading} />}
      </View>
    </View>
  );
}

function ActionBtn({ btn, loading }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.actionBtn,
        { borderColor: btn.color + "44" },
        btn.disabled && styles.actionBtnDisabled,
        pressed && !btn.disabled && { opacity: 0.7 },
      ]}
      onPress={btn.disabled ? undefined : btn.onPress}
      disabled={loading || btn.disabled}
    >
      {loading ? (
        <ActivityIndicator size={12} color={btn.color} />
      ) : (
        <Ionicons name={btn.icon} size={14} color={btn.color} />
      )}
      <Text style={[styles.actionBtnText, { color: btn.color }]}>
        {btn.label}
      </Text>
    </Pressable>
  );
}

function EmptyState({ icon, text }) {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={28} color="#333" />
      </View>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
  },
  center: {
    flex: 1,
    backgroundColor: "#090302",
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 80,
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  topLabel: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  badge: {
    backgroundColor: "#c9ee01",
    borderRadius: 20,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  badgeText: {
    color: "#090302",
    fontSize: 10,
    fontWeight: "800",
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

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
    padding: 0,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#1e1e1e",
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#1e2600",
    borderWidth: 1.5,
    borderColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
  cardAvatarText: {
    color: "#c9ee01",
    fontSize: 16,
    fontWeight: "900",
  },
  cardMeta: {
    gap: 3,
  },
  cardNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
  },
  friendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  friendBadgeText: {
    color: "#c9ee01",
    fontSize: 9,
    fontWeight: "700",
  },
  cardSub: {
    color: "#444",
    fontSize: 11,
    fontWeight: "500",
  },
  cardActions: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },

  profileBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 0.5,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "#0e0e0e",
  },
  actionBtnDisabled: {
    opacity: 0.4,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: "700",
  },

  emptyWrap: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: "#333",
    fontSize: 13,
    fontWeight: "600",
  },
});
