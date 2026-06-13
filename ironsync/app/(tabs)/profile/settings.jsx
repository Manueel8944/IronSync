import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useProfileStore } from "../../../stores/profileStore";
import { useAuthStore } from "../../../stores/authStore";
import Toast from "react-native-toast-message";

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

// logout modal
function LogoutModal({ visible, onCancel, onConfirm }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalIconWrap}>
            <Ionicons name="log-out-outline" size={28} color="#ff4444" />
          </View>
          <Text style={styles.modalTitle}>¿Cerrar sesión?</Text>
          <Text style={styles.modalBody}>
            Se cerrará tu sesión en este dispositivo. Tendrás que volver a
            iniciar sesión para acceder.
          </Text>
          <View style={styles.modalBtns}>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtnCancel,
                pressed && styles.pressed,
              ]}
              onPress={onCancel}
            >
              <Text style={styles.modalBtnCancelText}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtnConfirm,
                pressed && styles.pressed,
              ]}
              onPress={onConfirm}
            >
              <Text style={styles.modalBtnConfirmText}>Salir</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Field({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  editable = true,
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View
        style={[
          styles.fieldRow,
          focused && styles.fieldRowFocused,
          !editable && styles.fieldRowDisabled,
        ]}
      >
        <Ionicons
          name={icon}
          size={15}
          color={focused ? "#c9ee01" : "#444"}
          style={{ marginRight: 10 }}
        />
        <TextInput
          style={[styles.fieldInput, !editable && { color: "#444" }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? ""}
          placeholderTextColor="#333"
          keyboardType={keyboardType ?? "default"}
          secureTextEntry={secureTextEntry ?? false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          editable={editable}
          autoCapitalize="none"
        />
      </View>
    </View>
  );
}

// text area
function TextAreaField({ label, icon, value, onChangeText, placeholder }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View
        style={[
          styles.fieldRow,
          styles.textAreaRow,
          focused && styles.fieldRowFocused,
        ]}
      >
        <Ionicons
          name={icon}
          size={15}
          color={focused ? "#c9ee01" : "#444"}
          style={{ marginRight: 10, marginTop: 2 }}
        />
        <TextInput
          style={[styles.fieldInput, styles.textAreaInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? ""}
          placeholderTextColor="#333"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
    </View>
  );
}

// section header
function SectionHeader({ label }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{label}</Text>
      <View style={styles.sectionHeaderLine} />
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const { getProfile, updateProfile, updatePassword } = useProfileStore();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  // profile fields
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [weight, setWeight] = useState("");
  const [birthday, setBirthday] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getProfile();
        const u = data.user;
        setUsername(u.username ?? "");
        setBio(u.bio ?? "");
        setWeight(u.weight ? String(u.weight) : "");
        if (u.birthday) setBirthday(new Date(u.birthday));
      } catch (e) {
        console.log("SETTINGS LOAD:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSaveProfile = async () => {
    if (!username.trim()) {
      Toast.show({
        type: "error",
        text1: "Campo vacío",
        text2: "El nombre de usuario es obligatorio",
      });
      return;
    }
    const birthdayStr = birthday
      ? `${birthday.getFullYear()}-${String(birthday.getMonth() + 1).padStart(2, "0")}-${String(birthday.getDate()).padStart(2, "0")}`
      : null;

    setSavingProfile(true);
    const result = await updateProfile({
      username: username.trim(),
      bio: bio.trim(),
      weight: weight ? parseFloat(weight) : null,
      birthday: birthdayStr,
    });
    setSavingProfile(false);

    if (!result.success) {
      Toast.show({
        type: "error",
        text1: "Error al guardar",
        text2: result.message,
      });
    }
  };

  const handleSavePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Campos vacíos",
        text2: "Rellena todos los campos",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Las contraseñas nuevas no coinciden",
      });
      return;
    }
    setSavingPassword(true);
    const result = await updatePassword({ currentPassword, newPassword });
    setSavingPassword(false);

    if (result.success) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      Toast.show({ type: "error", text1: "Error", text2: result.message });
    }
  };

  const birthdayLabel = birthday
    ? `${birthday.getDate()} de ${MONTHS[birthday.getMonth()]} de ${birthday.getFullYear()}`
    : "Sin seleccionar";

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#c9ee01" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <LogoutModal
          visible={logoutModal}
          onCancel={() => setLogoutModal(false)}
          onConfirm={() => {
            setLogoutModal(false);
            logout();
            router.replace("/");
          }}
        />
        {Platform.OS === "android" ? (
          showDatePicker && (
            <DateTimePicker
              value={birthday ?? new Date(2000, 0, 1)}
              mode="date"
              display="default"
              maximumDate={new Date()}
              minimumDate={new Date(1920, 0, 1)}
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (event.type === "set" && date) setBirthday(date);
              }}
            />
          )
        ) : (
          <Modal
            visible={showDatePicker}
            transparent
            animationType="slide"
            onRequestClose={() => setShowDatePicker(false)}
          >
            <View style={styles.dateModalOverlay}>
              <View style={styles.dateModalContent}>
                <Text style={styles.dateModalTitle}>Fecha de nacimiento</Text>
                <DateTimePicker
                  value={birthday ?? new Date(2000, 0, 1)}
                  mode="date"
                  display="spinner"
                  maximumDate={new Date()}
                  minimumDate={new Date(1920, 0, 1)}
                  onChange={(event, date) => {
                    if (date) setBirthday(date);
                  }}
                  themeVariant="dark"
                  locale="es-ES"
                />
                <View style={styles.dateModalBtns}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.dateModalBtnCancel,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => {
                      setBirthday(null);
                      setShowDatePicker(false);
                    }}
                  >
                    <Text style={styles.dateModalBtnCancelText}>Quitar</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.dateModalBtnConfirm,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.dateModalBtnConfirmText}>
                      Confirmar
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Modal>
        )}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* top bar */}
          <View style={styles.topBar}>
            <Pressable
              style={({ pressed }) => [
                styles.backBtn,
                pressed && styles.pressed,
              ]}
              onPress={() => router.back()}
            >
              <Ionicons name="chevron-back" size={18} color="#fff" />
            </Pressable>
            <Text style={styles.topLabel}>AJUSTES</Text>
            <View style={{ width: 36 }} />
          </View>

          {/* perfil */}
          <SectionHeader label="PERFIL" />

          <Field
            label="Nombre de usuario"
            icon="person-outline"
            value={username}
            onChangeText={setUsername}
            placeholder="Tu usuario"
          />
          <TextAreaField
            label="Biografía"
            icon="pencil-outline"
            value={bio}
            onChangeText={setBio}
            placeholder="Algo sobre ti..."
          />
          <Field
            label="Peso (kg)"
            icon="barbell-outline"
            value={weight}
            onChangeText={setWeight}
            placeholder="70"
            keyboardType="decimal-pad"
          />

          {/* birthday */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Fecha de nacimiento</Text>
            <Pressable
              style={({ pressed }) => [
                styles.fieldRow,
                pressed && styles.pressed,
              ]}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons
                name="calendar-outline"
                size={15}
                color="#444"
                style={{ marginRight: 10 }}
              />
              <Text
                style={[
                  styles.fieldInput,
                  { color: birthday ? "#fff" : "#333" },
                ]}
              >
                {birthdayLabel}
              </Text>
              {birthday ? (
                <Pressable hitSlop={10} onPress={() => setBirthday(null)}>
                  <Ionicons name="close-circle" size={16} color="#333" />
                </Pressable>
              ) : (
                <Ionicons name="chevron-forward" size={14} color="#333" />
              )}
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              pressed && styles.pressed,
              savingProfile && styles.saveBtnDisabled,
            ]}
            onPress={handleSaveProfile}
            disabled={savingProfile}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={16}
              color="#090302"
            />
            <Text style={styles.saveBtnText}>Guardar perfil</Text>
          </Pressable>

          {/* contraseña */}
          <SectionHeader label="CONTRASEÑA" />

          <Field
            label="Contraseña actual"
            icon="lock-closed-outline"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <Field
            label="Nueva contraseña"
            icon="lock-open-outline"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <Field
            label="Confirmar nueva contraseña"
            icon="shield-checkmark-outline"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="••••••••"
            secureTextEntry
          />

          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              pressed && styles.pressed,
              savingPassword && styles.saveBtnDisabled,
            ]}
            onPress={handleSavePassword}
            disabled={savingPassword}
          >
            <Ionicons name="key-outline" size={16} color="#090302" />
            <Text style={styles.saveBtnText}>Cambiar contraseña</Text>
          </Pressable>

          {/* cuenta */}
          <SectionHeader label="CUENTA" />

          <Pressable
            style={({ pressed }) => [
              styles.dangerBtn,
              pressed && styles.pressed,
            ]}
            onPress={() => setLogoutModal(true)}
          >
            <Ionicons name="log-out-outline" size={16} color="#ff4444" />
            <Text style={styles.dangerBtnText}>Cerrar sesión</Text>
          </Pressable>

          <View style={{ height: 60 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
    paddingTop: 60,
  },
  center: {
    flex: 1,
    backgroundColor: "#090302",
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    padding: 16,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    width: "100%",
  },
  modalIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#1a0000",
    borderWidth: 0.5,
    borderColor: "#3a0000",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 8,
  },
  modalBody: {
    color: "#555",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 24,
  },
  modalBtns: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  modalBtnCancel: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  modalBtnCancelText: {
    color: "#888",
    fontSize: 14,
    fontWeight: "700",
  },
  modalBtnConfirm: {
    flex: 1,
    flexDirection: "row",
    gap: 7,
    backgroundColor: "#2a0000",
    borderWidth: 0.5,
    borderColor: "#5a0000",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBtnConfirmText: {
    color: "#ff4444",
    fontSize: 14,
    fontWeight: "700",
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
  },
  topLabel: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
    marginTop: 8,
  },
  sectionHeaderText: {
    color: "#444",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  sectionHeaderLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: "#222",
  },

  fieldWrap: {
    marginBottom: 14,
  },
  fieldLabel: {
    color: "#555",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fieldRowFocused: {
    borderColor: "#c9ee01",
  },
  fieldRowDisabled: {
    opacity: 0.5,
  },
  fieldInput: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },

  textAreaRow: {
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  textAreaInput: {
    minHeight: 80,
    lineHeight: 20,
  },

  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#c9ee01",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 6,
    marginBottom: 24,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: "#090302",
    fontSize: 14,
    fontWeight: "800",
  },

  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1a0000",
    borderWidth: 0.5,
    borderColor: "#3a0000",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 6,
    marginBottom: 8,
  },
  dangerBtnText: {
    color: "#ff4444",
    fontSize: 14,
    fontWeight: "700",
  },

  pressed: {
    opacity: 0.65,
  },

  dateModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "flex-end",
  },
  dateModalContent: {
    backgroundColor: "#111",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    borderTopWidth: 0.5,
    borderColor: "#222",
  },
  dateModalTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },
  dateModalBtns: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  dateModalBtnCancel: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  dateModalBtnCancelText: {
    color: "#888",
    fontWeight: "700",
  },
  dateModalBtnConfirm: {
    flex: 1,
    backgroundColor: "#c9ee01",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  dateModalBtnConfirmText: {
    color: "#090302",
    fontWeight: "800",
  },
});
