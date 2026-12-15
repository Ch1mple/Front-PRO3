import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  deleteEvent,
  getEventsByUserUid,
  getUserByUserUid,
  postSolicitud,
} from "@/services/apiService";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";

import CreateEvent from "@/components/CreateEvent";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { showToast } from "@/components/toastBus";
import { Ionicons } from "@expo/vector-icons";
<<<<<<< HEAD
import { ActivityIndicator, FlatList, Image, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, TextInput, TouchableOpacity } from '@/components/rn';
=======
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f
import AdminPanel from "./AdminPanel";

export default function ProfileScreen() {
  const [accessPanel, setAccessPanel] = useState<"login" | "request">("login");
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [pendingDeleteEvent, setPendingDeleteEvent] = useState<any | null>(null);
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [userUid, setUserUid] = useState("");
  const [enteredUid, setEnteredUid] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [requestName, setRequestName] = useState("");
  const [requestContact, setRequestContact] = useState("");
  const [requestDescription, setRequestDescription] = useState("");
  const [requestError, setRequestError] = useState("");
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const columns = width >= 1100 ? 3 : width >= 620 ? 2 : 1;
  const logout = () => {
    setUser(null);
    setUserUid("");
    setEnteredUid("");
    setEvents([]);
  };

  const handleAccountRequest = async () => {
    const name = requestName.trim();
    const contact = requestContact.trim();
    const description = requestDescription.trim();
    if (!name || !contact || !description) {
      setRequestError(
        "Completa el nombre, el correo y la descripción de la solicitud.",
      );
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
        descripcion: description,
      });
      setRequestName("");
      setRequestContact("");
      setRequestDescription("");
      showToast("Tu solicitud se ha guardado correctamente.", "success");
    } catch (error) {
      console.error("Failed to submit account request:", error);
      setRequestError(
        "No se pudo guardar la solicitud. Comprueba la conexión e inténtalo de nuevo.",
      );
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

  const deleteOrganizerEvent = async (event: any) => {
    try {
      setDeletingEventId(event.id);
      await deleteEvent(event.id, userUid);
      setEvents((current) => current.filter((item) => item.id !== event.id));
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "No se pudo borrar el evento.",
        "error",
      );
    } finally {
      setDeletingEventId(null);
    }
  };

  const confirmDeleteEvent = (event: any) => setPendingDeleteEvent(event);

  if (showAdminPanel) {
    return <AdminPanel onLogout={() => setShowAdminPanel(false)} />;
  }

  if (showCreateEvent) {
    return (
      <CreateEvent
        event={editingEvent}
        userUid={userUid}
        onSaved={(savedEvent) => {
          setEvents((current) =>
            editingEvent
              ? current.map((item) => item.id === savedEvent.id ? savedEvent : item)
              : [savedEvent, ...current],
          );
        }}
        onClose={() => {
          setShowCreateEvent(false);
          setEditingEvent(null);
        }}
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
                color="#0B5C6B"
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
                <Ionicons name="mail-outline" size={24} color="#0B5C6B" />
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
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.planEventButton}
            onPress={() => navigation.navigate("PlanEvent", { userUid })}
          >
            <Ionicons name="calendar-outline" size={18} color="#fff" />
            <Text style={styles.planEventButtonText}>Saturación por día</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: "row", gap: 12, marginTop: 12 }}>
            <TouchableOpacity accessibilityRole="button" style={styles.primary} onPress={() => { setEditingEvent(null); setShowCreateEvent(true); }}>
              <Text style={styles.primaryText}>Crear evento</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={logout}>
              <Text style={styles.secondaryText}>Cerrar sesión</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Grid de eventos */}
        {events.length > 0 ? (
          <FlatList
            data={events}
            keyExtractor={(item) => item.id}
            key={columns}
          numColumns={columns}
            contentContainerStyle={styles.eventsGrid}
            renderItem={({ item }) => (
              <View style={[styles.eventItem, { maxWidth: `${100 / columns}%` }]}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("FullEvent", { eventId: item.id })
                  }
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
                    <Text style={styles.eventDate}>{new Date(item.date).toLocaleDateString("es-ES", { dateStyle: "long", timeZone: "UTC" })}</Text>
                    <Text style={styles.eventLocation}>{item.location}</Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.eventActions}>
                  <TouchableOpacity
                    style={[styles.eventActionButton, styles.editEventButton]}
                    onPress={() => {
                      setEditingEvent(item);
                      setShowCreateEvent(true);
                    }}
                  >
                    <Ionicons name="create-outline" size={17} color="#fff" />
                    <Text style={styles.eventActionText}>Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.eventActionButton, styles.deleteEventButton]}
                    disabled={deletingEventId === item.id}
                    onPress={() => confirmDeleteEvent(item)}
                  >
                    {deletingEventId === item.id ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="trash-outline" size={16} color="#fff" />
                        <Text style={styles.eventActionText}>Borrar</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        ) : (
          <Text style={{ textAlign: "center", marginVertical: 20 }}>
            Aún no has publicado eventos. Pulsa «Crear evento» para publicar el primero.
          </Text>
        )}
      </ThemedView>
      <ConfirmDialog
        visible={pendingDeleteEvent !== null}
        title="Borrar evento"
        message={`¿Quieres borrar "${pendingDeleteEvent?.title ?? ''}"?`}
        confirmLabel="Borrar"
        destructive
        onCancel={() => setPendingDeleteEvent(null)}
        onConfirm={() => {
          const event = pendingDeleteEvent;
          setPendingDeleteEvent(null);
          if (event) void deleteOrganizerEvent(event);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  primary: { minHeight: 44, paddingHorizontal: 20, borderRadius: 10, justifyContent: "center", backgroundColor: "#0B5C6B" },
  primaryText: { color: "#fff", fontWeight: "700" },
  secondary: { minHeight: 44, paddingHorizontal: 20, borderRadius: 10, justifyContent: "center", borderWidth: 1, borderColor: "#0B5C6B" },
  secondaryText: { color: "#0B5C6B", fontWeight: "700" },
  container: { alignItems: "center", padding: 24 },
  planEventButton: {
    alignItems: "center",
    backgroundColor: "#0B5C6B",
    borderRadius: 10,
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  planEventButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  loginContainer: { flex: 1 },
  loginContent: { flexGrow: 1, justifyContent: "center", gap: 28, padding: 24 },
  accessPanelSwitcher: { width: '100%', maxWidth: 480, alignSelf: 'center', 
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
  accessPanelButtonActive: { backgroundColor: "#0B5C6B" },
  accessPanelButtonText: { color: "#666", fontSize: 14, fontWeight: "600" },
  accessPanelButtonTextActive: { color: "#fff" },
  loginCard: { width: '100%', maxWidth: 480, alignSelf: 'center',  alignItems: "center", gap: 16 },
  requestCard: { width: '100%', maxWidth: 480, alignSelf: 'center', 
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
    backgroundColor: "#0B5C6B",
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
  eventsGrid: { width: '100%', maxWidth: 960, alignSelf: 'center', 
    alignSelf: "center",
    maxWidth: 1120,
    paddingHorizontal: 16,
    paddingBottom: 40,
    width: "100%",
  },
  eventCard: {
    flex: 1,
    maxWidth: 520,
    margin: 0,
    backgroundColor: "#fff", borderWidth: 1, borderColor: "#DCE3E6",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    overflow: "hidden",
  },
  eventItem: {
    flex: 1,
    margin: 8,
  },
  eventActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  eventActionButton: {
    flex: 1,
    minHeight: 36,
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  editEventButton: {
    backgroundColor: "#1677c8",
  },
  deleteEventButton: {
    backgroundColor: "#c62828",
  },
  eventActionText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  eventImage: {
    width: "100%",
    maxWidth: 500,
    height: 220,
    marginBottom: 8,
    borderRadius: 0,
    alignSelf: "center",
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
    backgroundColor: "#0B5C6B",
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
