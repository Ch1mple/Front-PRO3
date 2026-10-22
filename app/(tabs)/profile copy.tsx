import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  getEventsByUserUid,
  getUserByUserUid,
  postSolicitud,
} from "@/services/apiService";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";

import CreateEvent from "@/components/CreateEvent";
import AdminPanel from "./AdminPanel";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const [accessPanel, setAccessPanel] = useState<"login" | "request">("login");
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [userUid, setUserUid] = useState("");
  const [enteredUid, setEnteredUid] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [requestName, setRequestName] = useState("");
  const [requestContact, setRequestContact] = useState("");
  const [requestTitle, setRequestTitle] = useState("");
  const [requestDescription, setRequestDescription] = useState("");
  const [requestError, setRequestError] = useState("");
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const handleAccountRequest = async () => {
    const name = requestName.trim();
    const contact = requestContact.trim();
    const title = requestTitle.trim();
    const description = requestDescription.trim();
    if (!name || !contact || !title || !description) {
      setRequestError("Completa el nombre, el correo, el título y la descripción de la solicitud.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
      setRequestError("Introduce un correo electrónico válido.");
      return;
    }

    setRequestError("");
    try {
      setSubmittingRequest(true);
      await postSolicitud({
        nombre: name,
        contacto: contact,
        titulo: title,
        descripcion: description,
      });
      setRequestName("");
      setRequestContact("");
      setRequestTitle("");
      setRequestDescription("");
      Alert.alert("Solicitud enviada", "Tu solicitud se ha guardado correctamente.");
    } catch (error) {
      console.error("Failed to submit account request:", error);
      setRequestError("No se pudo guardar la solicitud. Comprueba la conexión e inténtalo de nuevo.");
    } finally {
      setSubmittingRequest(false);
    }
  };

  const handleLogin = async () => {
    const uid = enteredUid.trim();
    if (!uid) {
      setLoginError("Introduce tu ID de usuario.");
      return;
    }

    try {
      setLoginError("");
      setLoading(true);

      if (uid.toLowerCase() === "admin") {
        setShowAdminPanel(true);
        return;
      }

      const userData = await getUserByUserUid(uid);
      if (!userData) {
        setLoginError("No se encontró ningún usuario con ese ID.");
        return;
      }

      setUser(userData);
      setUserUid(uid);

      try {
        const userEvents = await getEventsByUserUid(uid);
        setEvents(Array.isArray(userEvents) ? userEvents : []);
      } catch (error) {
        console.error("Failed to load profile events:", error);
        setEvents([]);
      }
    } catch (e) {
      console.error("Failed to load profile:", e);
      setLoginError(
        "No se pudo iniciar sesión. Comprueba el ID y la conexión.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (showAdminPanel) {
    return <AdminPanel onLogout={() => setShowAdminPanel(false)} />;
  }

  if (showCreateEvent) {
    return (
      <CreateEvent
        userUid={userUid}
        onClose={() => setShowCreateEvent(false)}
      />
    );
  }

  if (!user) {
    return (
      <ThemedView style={styles.loginContainer}>
        <ScrollView
          contentContainerStyle={styles.loginContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.accessPanelSwitcher}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: accessPanel === "login" }}
              onPress={() => setAccessPanel("login")}
              style={[
                styles.accessPanelButton,
                accessPanel === "login" && styles.accessPanelButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.accessPanelButtonText,
                  accessPanel === "login" && styles.accessPanelButtonTextActive,
                ]}
              >
                Iniciar sesión
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: accessPanel === "request" }}
              onPress={() => setAccessPanel("request")}
              style={[
                styles.accessPanelButton,
                accessPanel === "request" && styles.accessPanelButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.accessPanelButtonText,
                  accessPanel === "request" &&
                    styles.accessPanelButtonTextActive,
                ]}
              >
                Solicitar cuenta
              </Text>
            </TouchableOpacity>
          </View>

          {accessPanel === "login" ? (
            <View style={styles.loginCard}>
              <Ionicons
                name="person-circle-outline"
                size={64}
                color="#007AFF"
              />
              <ThemedText type="title">Iniciar sesión</ThemedText>
              <Text style={styles.loginDescription}>
                Introduce tu ID de usuario para publicar y gestionar tus
                eventos.
              </Text>
              <TextInput
                accessibilityLabel="ID de usuario"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                onChangeText={setEnteredUid}
                onSubmitEditing={handleLogin}
                placeholder="Introduce ID" //aB1FNMJV5OOOex6jhLJADZJ6VKF3
                returnKeyType="go"
                style={styles.loginInput}
                value={enteredUid}
              />
              {loginError ? (
                <Text style={styles.loginError}>{loginError}</Text>
              ) : null}
              <TouchableOpacity
                accessibilityRole="button"
                disabled={loading}
                onPress={handleLogin}
                style={[
                  styles.loginButton,
                  loading && styles.loginButtonDisabled,
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.loginButtonText}>Continuar</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.requestCard}>
              <View style={styles.requestHeading}>
                <Ionicons name="mail-outline" size={24} color="#007AFF" />
                <ThemedText type="subtitle">Solicita una cuenta</ThemedText>
              </View>
              <Text style={styles.loginDescription}>
                ¿Todavía no tienes cuenta? Envíanos una solicitud y la
                revisaremos desde el panel de administración.
              </Text>
              <TextInput
                accessibilityLabel="Nombre para la cuenta"
                onChangeText={setRequestName}
                placeholder="Nombre para la cuenta"
                returnKeyType="next"
                style={styles.loginInput}
                value={requestName}
              />
              <TextInput
                accessibilityLabel="Correo electrónico de contacto"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                onChangeText={setRequestContact}
                placeholder="Correo electrónico de contacto"
                returnKeyType="next"
                style={styles.loginInput}
                value={requestContact}
              />
              <TextInput
                accessibilityLabel="Título de la solicitud"
                onChangeText={setRequestTitle}
                placeholder="Tipo de cuenta"
                returnKeyType="next"
                style={styles.loginInput}
                value={requestTitle}
              />
              <TextInput
                accessibilityLabel="Descripción de la solicitud"
                multiline
                onChangeText={setRequestDescription}
                placeholder="Cuéntanos brevemente por qué necesitas una cuenta"
                style={[styles.loginInput, styles.requestDescriptionInput]}
                textAlignVertical="top"
                value={requestDescription}
              />
              {requestError ? (
                <Text style={styles.loginError}>{requestError}</Text>
              ) : null}
              <TouchableOpacity
                accessibilityRole="button"
                disabled={submittingRequest}
                onPress={handleAccountRequest}
                style={[
                  styles.loginButton,
                  submittingRequest && styles.loginButtonDisabled,
                ]}
              >
                {submittingRequest ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.loginButtonText}>Enviar solicitud</Text>
                )}
              </TouchableOpacity>
              <Text style={styles.requestFootnote}>
                La solicitud se guardará para que podamos revisarla.
              </Text>
            </View>
          )}
        </ScrollView>
      </ThemedView>
    );
  }

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <ThemedView style={{ flex: 1 }}>
        {/*<View style={styles.headerContainer}>
          <IconSymbol
            size={310}
            color="#808080"
            name="chevron.left.forwardslash.chevron.right"
            style={styles.headerImage}
          />
        </View>

         Info del perfil
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">Eventos de {user.username}</ThemedText>
        </ThemedView>
*/}
        <View style={styles.container}>
          <Image source={{ uri: user.img_url }} style={styles.avatar} />
          <Text style={styles.username}>{user.username}</Text>
          <Text style={styles.description}>{user.description}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.locationRow}>
            <Image
              source={{ uri: user.location?.country_img }}
              style={styles.flag}
            />
            <Text style={styles.locationText}>
              {user.location?.city}, {user.location?.region},{" "}
              {user.location?.country}
            </Text>
          </View>
        </View>

        {/* Grid de eventos */}
        {events.length > 0 ? (
          <FlatList
            data={events}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.eventsGrid}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("FullEvent", { eventId: item.id })
                }
                style={{ flex: 1 }}
              >
                <View style={styles.eventCard}>
                  <Image
                    source={{
                      uri: item.poster || "https://via.placeholder.com/150",
                    }}
                    style={styles.eventImage}
                    resizeMode="cover"
                  />
                  <Text style={styles.eventTitle}>{item.title}</Text>
                  <Text style={styles.eventDate}>{item.date}</Text>
                  <Text style={styles.eventLocation}>{item.location}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        ) : (
          <Text style={{ textAlign: "center", marginVertical: 20 }}>
            No events found for this user.
          </Text>
        )}
      </ThemedView>

      {/*  Botones */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowCreateEvent(true)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", padding: 24 },
  loginContainer: { flex: 1 },
  loginContent: { flexGrow: 1, justifyContent: "center", gap: 28, padding: 24 },
  accessPanelSwitcher: {
    backgroundColor: "rgba(127, 127, 127, 0.12)",
    borderRadius: 10,
    flexDirection: "row",
    padding: 4,
  },
  accessPanelButton: {
    alignItems: "center",
    borderRadius: 7,
    flex: 1,
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: 8,
  },
  accessPanelButtonActive: { backgroundColor: "#007AFF" },
  accessPanelButtonText: { color: "#666", fontSize: 14, fontWeight: "600" },
  accessPanelButtonTextActive: { color: "#fff" },
  loginCard: { alignItems: "center", gap: 16 },
  requestCard: {
    alignItems: "stretch",
    backgroundColor: "rgba(127, 127, 127, 0.08)",
    borderColor: "rgba(127, 127, 127, 0.2)",
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
    padding: 20,
  },
  requestHeading: { alignItems: "center", flexDirection: "row", gap: 10 },
  requestDescriptionInput: { minHeight: 110, paddingTop: 14 },
  requestFootnote: {
    color: "#777",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  loginDescription: {
    color: "#777",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  loginInput: {
    alignSelf: "stretch",
    backgroundColor: "#fff",
    borderColor: "#ccc",
    borderRadius: 8,
    borderWidth: 1,
    color: "#222",
    padding: 14,
  },
  loginError: { alignSelf: "stretch", color: "#c62828", textAlign: "center" },
  loginButton: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: "#007AFF",
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 48,
    padding: 12,
  },
  loginButtonDisabled: { opacity: 0.65 },
  loginButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  headerContainer: {
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 8,
  },
  avatar: { width: 96, height: 96, borderRadius: 48, marginBottom: 12 },
  username: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#fff",
  },
  description: { fontSize: 15, color: "#fff", marginBottom: 4 },
  email: { fontSize: 14, color: "#fff", marginBottom: 8 },
  locationRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  flag: { width: 32, height: 32, marginRight: 8, borderRadius: 16 },
  locationText: { fontSize: 14, color: "#b3a5a5ff" },
  createdAt: { fontSize: 13, color: "#fff", marginTop: 8 },
  headerImage: {
    color: "#808080",
    bottom: -90,
    left: -35,
    position: "absolute",
  },
  titleContainer: { flexDirection: "row", gap: 8 },
  eventsGrid: { paddingHorizontal: 16, paddingBottom: 40 },
  eventCard: {
    flex: 1,
    margin: 8,
    backgroundColor: "#d7fbfdf3",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    overflow: "hidden",
  },
  eventImage: {
    width: "100%",
    height: 220,
    marginBottom: 8,
    borderRadius: 0,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  eventDate: { fontSize: 12, color: "#666", marginBottom: 2 },
  eventLocation: { fontSize: 12, color: "#444" },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "#007AFF",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
});
