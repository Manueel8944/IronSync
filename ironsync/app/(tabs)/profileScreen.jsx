import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useState, useCallback } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { useFocusEffect } from "@react-navigation/native";
import { calcLevel, getRank } from "../../utils/levelSystem";
import TabBar from "../../components/TabBar";
import { useProfileStore } from "../../stores/profileStore";
import { formatVolume } from "../../utils/formatVolume";

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [allAchievements, setAllAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bioExpanded, setBioExpanded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        setLoading(true);
        try {
          const [profileData, achievements] = await Promise.all([
            useProfileStore.getState().getProfile(),
            useProfileStore.getState().loadAllAchievements(),
          ]);
          if (profileData?.user) {
            setUser(profileData.user);
          } else {
            Toast.show({
              type: "error",
              text1: "Error",
              text2: "No se pudieron cargar los datos del perfil",
            });
          }
          setAllAchievements(achievements ?? []);
        } catch (e) {
          Toast.show({
            type: "error",
            text1: "Error inesperado",
            text2: "Inténtalo de nuevo",
          });
        } finally {
          setLoading(false);
        }
      };
      loadProfile();
    }, []),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#c9ee01" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Sin datos de usuario</Text>
        <TabBar />
      </View>
    );
  }

  const xp = user.xp ?? 0;
  const { level, currentXp, neededXp, progress } = calcLevel(xp);
  const rank = getRank(level);
  const unlockedIds = new Set(
    user.achievements?.map((a) => a.idAchievement) ?? [],
  );
  const unlockedAchs = user.achievements ?? [];
  const age = user.birthday
    ? Math.floor(
        (Date.now() - new Date(user.birthday)) / (365.25 * 24 * 3600 * 1000),
      )
    : null;
  const initials = user.username?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.topBar}>
        <Text style={styles.topLabel}>PERFIL</Text>
        <Pressable
          style={({ pressed }) => [
            styles.settingsBtn,
            pressed && styles.pressed,
          ]}
          onPress={() => router.push("/profile/settings")}
        >
          <Ionicons name="settings-outline" size={18} color="#fff" />
        </Pressable>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        bounces={true}
      >
        {/* avatar e info */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>NVL {level}</Text>
            </View>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.username}>{user.username}</Text>
            <View style={[styles.rankTag, { borderColor: rank.color }]}>
              <Ionicons
                name="shield-half-outline"
                size={11}
                color={rank.color}
              />
              <Text style={[styles.rankText, { color: rank.color }]}>
                {rank.name}
              </Text>
            </View>
            <View style={styles.metaPills}>
              {!!user.weight && (
                <View style={styles.metaPill}>
                  <Ionicons name="barbell-outline" size={11} color="#c9ee01" />
                  <Text style={styles.metaPillText}>{user.weight} kg</Text>
                </View>
              )}
              {age !== null && (
                <View style={styles.metaPill}>
                  <Ionicons name="calendar-outline" size={11} color="#c9ee01" />
                  <Text style={styles.metaPillText}>{age} años</Text>
                </View>
              )}
              <View style={styles.metaPill}>
                <Ionicons name="people-outline" size={11} color="#c9ee01" />
                <Text style={styles.metaPillText}>
                  {user.friendsCount ?? user.friends?.length ?? 0} amigos
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* xp bar */}
        <View style={styles.xpSection}>
          <View style={styles.xpRow}>
            <Text style={styles.xpLabel}>EXPERIENCIA</Text>
            <Text style={styles.xpValue}>
              {currentXp.toLocaleString()} / {neededXp.toLocaleString()} XP
            </Text>
          </View>
          <View style={styles.xpBarBg}>
            <View style={[styles.xpBarFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.xpNext}>
            Nivel {level + 1} en{" "}
            <Text style={{ color: "#c9ee01" }}>
              {(neededXp - currentXp).toLocaleString()} XP
            </Text>
          </Text>
        </View>

        {/* stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{user.workoutsCount ?? 0}</Text>
            <Text style={styles.statLbl}>entrenos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>
              {formatVolume(user.totalVolume ?? 0)}
            </Text>
            <Text style={styles.statLbl}>kg volumen</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>
              {user.streak ?? 0}
              <Text style={styles.statUnit}>d</Text>
            </Text>
            <Text style={styles.statLbl}>racha</Text>
          </View>
        </View>

        {/* bio */}
        {!!user.bio && (
          <View style={styles.bioCard}>
            <View style={styles.bioHeader}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={13}
                color="#c9ee01"
              />
              <Text style={styles.bioLabel}>SOBRE MÍ</Text>
            </View>
            <Pressable
              onPress={() => setBioExpanded((v) => !v)}
              disabled={user.bio.length <= 80}
            >
              <Text
                style={styles.bioText}
                numberOfLines={bioExpanded ? undefined : 3}
              >
                {user.bio}
              </Text>
              {user.bio.length > 80 && (
                <Text style={styles.bioToggle}>
                  {bioExpanded ? "ver menos" : "ver más"}
                </Text>
              )}
            </Pressable>
          </View>
        )}

        {/* logros */}
        {allAchievements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Logros</Text>
            <View style={styles.achGrid}>
              {allAchievements.map((ach) => {
                const unlocked = unlockedIds.has(ach.id);
                const unlockedData = unlockedAchs.find(
                  (a) => a.idAchievement === ach.id,
                );
                return (
                  <View
                    key={ach.id}
                    style={[styles.achCard, !unlocked && styles.achLocked]}
                  >
                    <View
                      style={[
                        styles.achIcon,
                        !unlocked && styles.achIconLocked,
                      ]}
                    >
                      <Ionicons
                        name={unlocked ? ach.icon : "lock-closed-outline"}
                        size={18}
                        color={unlocked ? "#c9ee01" : "#333"}
                      />
                    </View>
                    <Text
                      style={[styles.achName, !unlocked && { color: "#333" }]}
                      numberOfLines={2}
                    >
                      {unlocked ? ach.label : "???"}
                    </Text>
                    {unlocked && unlockedData?.unlockedAt && (
                      <Text style={styles.achDate}>
                        {new Date(unlockedData.unlockedAt).toLocaleDateString(
                          "es-ES",
                          {
                            day: "numeric",
                            month: "short",
                          },
                        )}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
      <TabBar />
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
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 80,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  topLabel: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  settingsBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 24,
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#1e2600",
    borderWidth: 2,
    borderColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#c9ee01",
    fontSize: 26,
    fontWeight: "900",
  },
  levelBadge: {
    position: "absolute",
    bottom: -10,
    alignSelf: "center",
    backgroundColor: "#c9ee01",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  levelBadgeText: {
    color: "#090302",
    fontSize: 10,
    fontWeight: "800",
  },
  userInfo: {
    flex: 1,
    gap: 6,
  },
  username: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  rankTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    borderWidth: 0.5,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: "#0e0e00",
  },
  rankText: {
    fontSize: 11,
    fontWeight: "700",
  },
  metaPills: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#131313",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  metaPillText: {
    color: "#666",
    fontSize: 11,
    fontWeight: "600",
  },

  xpSection: {
    marginBottom: 16,
  },
  xpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  xpLabel: {
    color: "#444",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  xpValue: {
    color: "#777",
    fontSize: 11,
    fontWeight: "600",
  },
  xpBarBg: {
    height: 6,
    backgroundColor: "#1a1a1a",
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  xpBarFill: {
    height: "100%",
    backgroundColor: "#c9ee01",
    borderRadius: 10,
  },
  xpNext: {
    color: "#444",
    fontSize: 10,
    marginTop: 6,
  },

  statsGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#151515",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    gap: 3,
  },
  statVal: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
  },
  statUnit: {
    fontSize: 11,
    color: "#555",
    fontWeight: "600",
  },
  statLbl: {
    color: "#444",
    fontSize: 10,
    letterSpacing: 0.5,
  },

  bioCard: {
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  bioHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  bioLabel: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  bioText: {
    color: "#888",
    fontSize: 13,
    lineHeight: 20,
  },
  bioToggle: {
    color: "#c9ee01",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 6,
  },

  section: { marginBottom: 24 },
  sectionTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  achGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  achCard: {
    backgroundColor: "#151515",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    gap: 6,
    width: "31.5%",
  },
  achLocked: { opacity: 1 },
  achIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
  achIconLocked: {
    backgroundColor: "#111",
    borderColor: "#2a2a2a",
  },
  achName: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 13,
  },
  achDate: {
    color: "#444",
    fontSize: 9,
  },

  pressed: {
    opacity: 0.65,
  },
});
