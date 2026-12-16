import { themed, tint, useThemeMode } from '@/constants/theme';
import { AccessCodeCard } from '@/components/AccessCodeCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { OrganizersAdmin } from '@/components/OrganizersAdmin';
import {
  getAllUsers,
  getEvents,
  getSolicitudes,
  postUser,
  updateSolicitudEstado,
} from "@/services/apiService";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, StyleSheet, View } from 'react-native';
import { Pressable, Text, TouchableOpacity } from '@/components/rn';

type Solicitud = {
  id: number;
  nombre: string;
  contacto?: string;
  descripcion: string;
  fecha_solicitud: string;
  estado: "pendiente" | "aceptada" | "cancelada" | string;
};

type AdminPanelProps = {
  onLogout?: () => void;
};

type SortBy = "estado" | "fecha";
type SortDirection = "asc" | "desc";

const PAGE_SIZE = 5;
const STATUS_ORDER: Record<string, number> = {
  pendiente: 0,
  aceptada: 1,
  cancelada: 2,
};

export default function AdminPanel({ onLogout }: AdminPanelProps) {
  useThemeMode();
  const router = useRouter();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [stats, setStats] = useState<{
    users: number | null;
    events: number | null;
  }>({ users: null, events: null });
  const [statsError, setStatsError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<Solicitud | null>(
    null,
  );
  const [sortBy, setSortBy] = useState<SortBy>("fecha");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(0);
  const [createdProfileRequestIds, setCreatedProfileRequestIds] = useState<
    Set<number>
  >(() => new Set());
  const [updatingRequest, setUpdatingRequest] = useState<{
    id: number;
    estado: "aceptada" | "cancelada";
  } | null>(null);
  const [pendingRejection, setPendingRejection] = useState<Solicitud | null>(
    null,
  );

  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<"pendientes" | "historial" | "organizadores">("pendientes");
  const [createdAccount, setCreatedAccount] = useState<{ name: string; code: string; contact?: string } | null>(null);

  const fetchSolicitudes = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getSolicitudes();
      if (!Array.isArray(data)) {
        throw new Error(
          "La respuesta de solicitudes no tiene un formato válido.",
        );
      }
      setSolicitudes(data);
    } catch (error) {
      console.error("Failed to load account requests:", error);
      setLoadError(
        "No se pudieron cargar las solicitudes. Comprueba la conexión e inténtalo de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    setStatsError("");
    const [usersResult, eventsResult] = await Promise.allSettled([
      getAllUsers(),
      getEvents(),
    ]);

    let users: number | null = null;
    let events: number | null = null;
    if (usersResult.status === "rejected") {
      console.error("Failed to load user count:", usersResult.reason);
    } else if (!Array.isArray(usersResult.value)) {
      console.error("Users endpoint returned an invalid response.");
    } else {
      users = usersResult.value.length;
    }
    if (eventsResult.status === "rejected") {
      console.error("Failed to load event count:", eventsResult.reason);
    } else if (!Array.isArray(eventsResult.value)) {
      console.error("Events endpoint returned an invalid response.");
    } else {
      events = eventsResult.value.length;
    }
    setStats({ users, events });
    if (users === null || events === null) {
      setStatsError("No se pudieron cargar todas las métricas.");
    }
  }, []);

  useEffect(() => {
    void fetchSolicitudes();
    void fetchStats();
  }, [fetchSolicitudes, fetchStats]);

  const changeEstado = async (
    solicitudId: number,
    estado: "aceptada" | "cancelada",
  ) => {
    const solicitud = solicitudes.find((item) => item.id === solicitudId);
    if (!solicitud) {
      setLoadError("No se encontró la solicitud que intentas actualizar.");
      return;
    }

    setUpdatingRequest({ id: solicitudId, estado });
    setLoadError("");
    let profileCreatedNow = false;

    if (
      estado === "aceptada" &&
      solicitud.estado !== "aceptada" &&
      !createdProfileRequestIds.has(solicitudId)
    ) {
      try {
        const created = await postUser({
          nombre: solicitud.nombre,
        });
        setCreatedProfileRequestIds((current) => {
          const updated = new Set(current);
          updated.add(solicitudId);
          return updated;
        });
        profileCreatedNow = true;
        if (created?.access_code) {
          setCreatedAccount({ name: solicitud.nombre, code: created.access_code, contact: solicitud.contacto });
        }
        void fetchStats();
      } catch (error) {
        console.error(
          "Failed to create user profile for account request:",
          error,
        );
        setLoadError(
          "No se pudo crear el perfil. La solicitud sigue sin aceptar; comprueba los datos y vuelve a intentarlo.",
        );
        setUpdatingRequest(null);
        return;
      }
    }

    try {
      await updateSolicitudEstado(solicitudId, estado);
      const updated = (current: Solicitud[]) =>
        current.map((solicitud) =>
          solicitud.id === solicitudId ? { ...solicitud, estado } : solicitud,
        );
      setSolicitudes(updated);
      setSelectedRequest(null); // cierra el detalle de la solicitud
    } catch (error) {
      console.error("Failed to update account request:", error);
      setLoadError(
        profileCreatedNow
          ? "El perfil se creó, pero no se pudo actualizar la solicitud. Vuelve a intentarlo para completar la aceptación."
          : "No se pudo actualizar el estado. Comprueba la conexión e inténtalo de nuevo.",
      );
    } finally {
      setUpdatingRequest(null);
    }
  };

  const requestEstadoChange = (
    solicitudId: number,
    estado: "aceptada" | "cancelada",
  ) => {
    if (estado === "aceptada") {
      void changeEstado(solicitudId, estado);
      return;
    }

    const solicitud = solicitudes.find((item) => item.id === solicitudId);
    if (!solicitud) {
      setLoadError("No se encontró la solicitud que intentas actualizar.");
      return;
    }

    setPendingRejection(solicitud);
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime())
      ? date
      : parsedDate.toLocaleDateString("es-ES");
  };

  const isHistory = tab === "historial";
  const sortedSolicitudes = useMemo(() => {
    // Pendientes arriba; aceptadas y rechazadas en el historial
    const inTab = solicitudes.filter((item) => (item.estado === "aceptada" || item.estado === "cancelada") === isHistory);
    return inTab.sort((first, second) => {
      let comparison = 0;

      if (sortBy === "estado") {
        const firstOrder =
          STATUS_ORDER[first.estado] ?? Number.MAX_SAFE_INTEGER;
        const secondOrder =
          STATUS_ORDER[second.estado] ?? Number.MAX_SAFE_INTEGER;
        comparison =
          firstOrder === secondOrder
            ? first.estado.localeCompare(second.estado, "es")
            : firstOrder - secondOrder;
      } else {
        const firstDate = new Date(first.fecha_solicitud).getTime();
        const secondDate = new Date(second.fecha_solicitud).getTime();
        comparison =
          (Number.isNaN(firstDate) ? 0 : firstDate) -
          (Number.isNaN(secondDate) ? 0 : secondDate);
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [solicitudes, isHistory, sortBy, sortDirection]);

  const totalPages = Math.ceil(sortedSolicitudes.length / PAGE_SIZE);
  const visiblePage = Math.min(currentPage, Math.max(totalPages - 1, 0));
  const visibleSolicitudes = sortedSolicitudes.slice(
    visiblePage * PAGE_SIZE,
    (visiblePage + 1) * PAGE_SIZE,
  );

  const changeSort = (newSortBy: SortBy) => {
    if (newSortBy === sortBy) {
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(newSortBy);
      setSortDirection(newSortBy === "fecha" ? "desc" : "asc");
    }
    setCurrentPage(0);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>ADMINISTRACIÓN</Text>
          <Text style={styles.title}>Resumen general</Text>
        </View>
        <TouchableOpacity
          accessibilityLabel="Cerrar sesión de administrador"
          accessibilityRole="button"
          onPress={onLogout ?? (() => router.back())}
          style={styles.logoutButton}
        >
          <Ionicons name="log-out-outline" size={22} color={tint('#0B5C6B')} />
        </TouchableOpacity>
      </View>

      <View style={styles.metrics}>
        <View style={styles.metricCard}>
          <View style={[styles.metricIcon, styles.usersIcon]}>
            <Ionicons name="people-outline" size={19} color={tint('#0B5C6B')} />
          </View>
          <Text style={styles.metricValue}>
            {stats.users?.toLocaleString("es-ES") ?? "—"}
          </Text>
          <Text style={styles.metricLabel}>Usuarios</Text>
        </View>
        <View style={styles.metricCard}>
          <View style={[styles.metricIcon, styles.eventsIcon]}>
            <Ionicons name="calendar-outline" size={19} color={tint('#16875d')} />
          </View>
          <Text style={styles.metricValue}>
            {stats.events?.toLocaleString("es-ES") ?? "—"}
          </Text>
          <Text style={styles.metricLabel}>Eventos creados</Text>
        </View>
      </View>

      {notice ? <Text selectable accessibilityLiveRegion="polite" style={{ margin: 16, color: tint('#14232B'), fontWeight: "600" }}>{notice}</Text> : null}
      {createdAccount ? (
        <AccessCodeCard name={createdAccount.name} code={createdAccount.code} contact={createdAccount.contact} onClose={() => setCreatedAccount(null)} />
      ) : null}
      {loadError ? <Text style={styles.error}>{loadError}</Text> : null}
      {statsError ? <Text style={styles.statsError}>{statsError}</Text> : null}

      <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
        {(["pendientes", "historial", "organizadores"] as const).map((t) => (
          <TouchableOpacity
            key={t}
            accessibilityRole="button"
            accessibilityState={{ selected: tab === t }}
            onPress={() => { setTab(t); setCurrentPage(0); }}
            style={[styles.sortButton, tab === t && styles.sortButtonActive]}
          >
            <Text style={[styles.sortButtonText, tab === t && styles.sortButtonTextActive]}>
              {t === "pendientes"
                ? `Pendientes (${solicitudes.filter((item) => item.estado !== "aceptada" && item.estado !== "cancelada").length})`
                : t === "historial" ? "Historial" : "Organizadores"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === "organizadores" ? <OrganizersAdmin /> : (
        <>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>{isHistory ? "Historial de solicitudes" : "Solicitudes pendientes"}</Text>
          <Text style={styles.sectionSubtitle}>
            {sortedSolicitudes.length}{" "}
            {sortedSolicitudes.length === 1 ? "solicitud" : "solicitudes"}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityLabel="Actualizar panel"
          accessibilityRole="button"
          disabled={loading}
          onPress={() => {
            void fetchSolicitudes();
            void fetchStats();
          }}
          style={styles.refreshButton}
        >
          <Ionicons name="refresh-outline" size={19} color={tint('#4B5563')} />
        </TouchableOpacity>
      </View>

      {sortedSolicitudes.length > 0 ? (
        <View style={styles.sortControls}>
          <Text style={styles.sortLabel}>Ordenar por</Text>
          {(["estado", "fecha"] as const).map((criterion) => {
            const isActive = sortBy === criterion;
            const label = criterion === "estado" ? "Estado" : "Fecha";
            const directionIcon =
              sortDirection === "asc" ? "arrow-up" : "arrow-down";

            return (
              <TouchableOpacity
                key={criterion}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => changeSort(criterion)}
                style={[styles.sortButton, isActive && styles.sortButtonActive]}
              >
                <Text
                  style={[
                    styles.sortButtonText,
                    isActive && styles.sortButtonTextActive,
                  ]}
                >
                  {label}
                </Text>
                {isActive ? (
                  <Ionicons name={directionIcon} size={13} color={tint('#fff')} />
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator size="large" color={tint('#0B5C6B')} style={styles.loader} />
      ) : sortedSolicitudes.length === 0 && !loadError ? (
        <View style={styles.emptyState}>
          <Ionicons name="file-tray-outline" size={30} color={tint('#9ca3af')} />
          <Text style={styles.emptyMessage}>{isHistory ? "Aún no hay solicitudes aceptadas ni rechazadas." : "No hay solicitudes pendientes."}</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          style={styles.requestList}
        >
          {visibleSolicitudes.map((solicitud) => {
            const statusStyle =
              solicitud.estado === "aceptada"
                ? styles.acceptedStatus
                : solicitud.estado === "cancelada"
                  ? styles.cancelledStatus
                  : styles.pendingStatus;

            return (
              <View key={solicitud.id} style={styles.row}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ver solicitud de ${solicitud.nombre}`}
                  onPress={() => setSelectedRequest(solicitud)}
                  style={styles.rowContent}
                >
                  <View style={styles.rowTopLine}>
                    <Text numberOfLines={1} style={styles.requestName}>
                      {solicitud.nombre}
                    </Text>
                    <Text style={[styles.status, statusStyle]}>
                      {solicitud.estado}
                    </Text>
                  </View>
                  <Text style={styles.date}>
                    {formatDate(solicitud.fecha_solicitud)}
                  </Text>
                </Pressable>

                {!isHistory ? (
                <View style={styles.rowActions}>
                  <TouchableOpacity
                    accessibilityLabel="Aceptar solicitud"
                    accessibilityRole="button"
                    disabled={updatingRequest !== null || solicitud.estado === "aceptada"}
                    onPress={() => void changeEstado(solicitud.id, "aceptada")}
                    style={[styles.iconAction, styles.acceptIconAction]}
                  >
                    {updatingRequest?.id === solicitud.id &&
                    updatingRequest.estado === "aceptada" ? (
                      <ActivityIndicator size="small" color={tint('#16875d')} />
                    ) : (
                      <Ionicons name="checkmark" size={18} color={tint('#16875d')} />
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityLabel="Rechazar solicitud"
                    accessibilityRole="button"
                    disabled={updatingRequest !== null}
                    onPress={() => requestEstadoChange(solicitud.id, "cancelada")}
                    style={[styles.iconAction, styles.cancelIconAction]}
                  >
                    {updatingRequest?.id === solicitud.id &&
                    updatingRequest.estado === "cancelada" ? (
                      <ActivityIndicator size="small" color={tint('#4B5563')} />
                    ) : (
                      <Ionicons name="close" size={18} color={tint('#4B5563')} />
                    )}
                  </TouchableOpacity>
                </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      )}

      {!loading && sortedSolicitudes.length > PAGE_SIZE ? (
        <View style={styles.pagination}>
          <TouchableOpacity
            accessibilityLabel="Página anterior"
            accessibilityRole="button"
            accessibilityState={{ disabled: visiblePage === 0 }}
            disabled={visiblePage === 0}
            onPress={() => setCurrentPage((page) => Math.max(page - 1, 0))}
            style={[
              styles.pageButton,
              visiblePage === 0 && styles.pageButtonDisabled,
            ]}
          >
            <Ionicons name="chevron-back" size={17} color={tint('#4B5563')} />
          </TouchableOpacity>
          <Text style={styles.pageLabel}>
            Página {visiblePage + 1} de {totalPages}
          </Text>
          <TouchableOpacity
            accessibilityLabel="Página siguiente"
            accessibilityRole="button"
            accessibilityState={{ disabled: visiblePage >= totalPages - 1 }}
            disabled={visiblePage >= totalPages - 1}
            onPress={() =>
              setCurrentPage((page) => Math.min(page + 1, totalPages - 1))
            }
            style={[
              styles.pageButton,
              visiblePage >= totalPages - 1 && styles.pageButtonDisabled,
            ]}
          >
            <Ionicons name="chevron-forward" size={17} color={tint('#4B5563')} />
          </TouchableOpacity>
        </View>
      ) : null}
        </>
      )}

      <Modal
        animationType="fade"
        onRequestClose={() => setSelectedRequest(null)}
        transparent
        visible={selectedRequest !== null}
      >
        <Pressable
          onPress={() => setSelectedRequest(null)}
          style={styles.modalBackdrop}
        >
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={styles.detailCard}
          >
            {selectedRequest ? (
              <>
                <View style={styles.detailHeader}>
                  <Text style={styles.detailEyebrow}>DETALLE DE SOLICITUD</Text>
                  <TouchableOpacity
                    accessibilityLabel="Cerrar detalle"
                    accessibilityRole="button"
                    onPress={() => setSelectedRequest(null)}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={22} color={tint('#4B5563')} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.detailName}>{selectedRequest.nombre}</Text>
                <View style={styles.detailDivider} />
                <Text style={styles.detailLabel}>Descripción</Text>
                <Text style={styles.detailDescription}>
                  {selectedRequest.descripcion}
                </Text>
                <Text style={styles.detailLabel}>Correo de contacto</Text>
                <Text style={styles.detailDate}>
                  {selectedRequest.contacto || "No indicado"}
                </Text>
                <Text style={styles.detailLabel}>Fecha de solicitud</Text>
                <Text style={styles.detailDate}>
                  {formatDate(selectedRequest.fecha_solicitud)}
                </Text>
                <Text style={styles.detailLabel}>Estado</Text>
                <Text
                  style={[
                    styles.status,
                    styles.detailStatus,
                    selectedRequest.estado === "aceptada"
                      ? styles.acceptedStatus
                      : selectedRequest.estado === "cancelada"
                        ? styles.cancelledStatus
                        : styles.pendingStatus,
                  ]}
                >
                  {selectedRequest.estado}
                </Text>
                <View style={styles.detailActions}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    disabled={updatingRequest !== null || selectedRequest.estado === "aceptada"}
                    onPress={() =>
                      void changeEstado(selectedRequest.id, "aceptada")
                    }
                    style={styles.detailAcceptButton}
                  >
                    {updatingRequest?.id === selectedRequest.id &&
                    updatingRequest.estado === "aceptada" ? (
                      <ActivityIndicator size="small" color={tint('#fff')} />
                    ) : (
                      <Text style={styles.detailAcceptText}>Aceptar</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    disabled={updatingRequest !== null}
                    onPress={() =>
                      requestEstadoChange(selectedRequest.id, "cancelada")
                    }
                    style={styles.detailCancelButton}
                  >
                    {updatingRequest?.id === selectedRequest.id &&
                    updatingRequest.estado === "cancelada" ? (
                      <ActivityIndicator size="small" color={tint('#4b5563')} />
                    ) : (
                      <Text style={styles.detailCancelText}>Rechazar</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
      <ConfirmDialog
        visible={pendingRejection !== null}
        title="Rechazar solicitud"
        message={`¿Quieres rechazar la solicitud de "${pendingRejection?.nombre ?? ''}"?`}
        confirmLabel="Rechazar"
        destructive
        onCancel={() => setPendingRejection(null)}
        onConfirm={() => {
          const solicitud = pendingRejection;
          setPendingRejection(null);
          if (solicitud) void changeEstado(solicitud.id, "cancelada");
        }}
      />
    </View>
  );
}

const styles = themed({
  container: { width: '100%', maxWidth: 960, alignSelf: 'center',  flex: 1, backgroundColor: "#F4F6F7", paddingTop: 56 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingBottom: 20,
  },
  eyebrow: {
    color: "#5A6B74",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginBottom: 6,
  },
  title: { color: "#14232B", fontSize: 25, fontWeight: "700" },
  logoutButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DCE3E6",
    borderRadius: 12,
    borderWidth: 1,
    height: 42,
    justifyContent: "center",
    width: 42,
  },
  metrics: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 26,
    paddingHorizontal: 20,
  },
  metricCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#DCE3E6",
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    minHeight: 120,
    padding: 15,
  },
  metricIcon: {
    alignItems: "center",
    borderRadius: 9,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  usersIcon: { backgroundColor: "#E3F0F2" },
  eventsIcon: { backgroundColor: "#E3F4EA" },
  metricValue: {
    color: "#14232B",
    fontSize: 25,
    fontWeight: "700",
    marginTop: 10,
  },
  metricLabel: { color: "#5A6B74", fontSize: 12, marginTop: 2 },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 22,
  },
  sectionTitle: { color: "#14232B", fontSize: 18, fontWeight: "700" },
  sectionSubtitle: { color: "#5A6B74", fontSize: 12, marginTop: 3 },
  refreshButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DCE3E6",
    borderRadius: 10,
    borderWidth: 1,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  error: { color: "#b42318", marginHorizontal: 22, marginBottom: 10 },
  statsError: {
    color: "#7A5200",
    fontSize: 12,
    marginHorizontal: 22,
    marginBottom: 10,
  },
  loader: { marginTop: 30 },
  sortControls: {
    alignItems: "center",
    flexDirection: "row",
    gap: 7,
    marginBottom: 10,
    paddingHorizontal: 22,
  },
  sortLabel: { color: "#5A6B74", fontSize: 11, marginRight: 2 },
  sortButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DCE3E6",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sortButtonActive: { backgroundColor: "#0B5C6B", borderColor: "#0B5C6B" },
  sortButtonText: { color: "#4B5563", fontSize: 11, fontWeight: "600" },
  sortButtonTextActive: { color: "#fff" },
  emptyState: { alignItems: "center", gap: 10, marginTop: 44 },
  emptyMessage: { color: "#5A6B74", fontSize: 14, textAlign: "center" },
  list: { gap: 8, paddingBottom: 32, paddingHorizontal: 16 },
  requestList: { flex: 1 },
  pagination: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    paddingBottom: 12,
    paddingTop: 8,
  },
  pageButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DCE3E6",
    borderRadius: 9,
    borderWidth: 1,
    height: 34,
    justifyContent: "center",
    width: 36,
  },
  pageButtonDisabled: { opacity: 0.4 },
  pageLabel: { color: "#4B5563", fontSize: 12, fontWeight: "600" },
  row: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DCE3E6",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 82,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  rowContent: { flex: 1, justifyContent: "center", paddingRight: 8 },
  rowTopLine: { alignItems: "center", flexDirection: "row", gap: 8 },
  requestName: { color: "#14232B", flex: 1, fontSize: 14, fontWeight: "600" },
  status: {
    alignSelf: "flex-start",
    borderRadius: 10,
    fontSize: 10,
    fontWeight: "600",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 4,
    textTransform: "capitalize",
  },
  pendingStatus: { backgroundColor: "#FFF4D6", color: "#7A5200" },
  acceptedStatus: { backgroundColor: "#E3F4EA", color: "#146C43" },
  cancelledStatus: { backgroundColor: "#FDE8E8", color: "#9B1C1C" },
  date: { color: "#5A6B74", fontSize: 11, marginTop: 5 },
  rowActions: { flexDirection: "row", gap: 6 },
  iconAction: {
    alignItems: "center",
    borderRadius: 9,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  acceptIconAction: { backgroundColor: "#E3F4EA" },
  cancelIconAction: { backgroundColor: "#E8EDEF" },
  detailStatus: { marginTop: 7 },
  modalBackdrop: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    flex: 1,
    justifyContent: "center",
    padding: 22,
  },
  detailCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#DCE3E6",
    borderWidth: 1,
    borderRadius: 18,
    maxWidth: 480,
    padding: 22,
    width: "100%",
  },
  detailHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailEyebrow: {
    color: "#5A6B74",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  closeButton: {
    alignItems: "center",
    backgroundColor: "#E8EDEF",
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  detailName: {
    color: "#14232B",
    fontSize: 22,
    fontWeight: "700",
    marginTop: 18,
  },
  detailDivider: { backgroundColor: "#DCE3E6", height: 1, marginVertical: 18 },
  detailLabel: {
    color: "#5A6B74",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 14,
    textTransform: "uppercase",
  },
  detailDescription: {
    color: "#33454F",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  detailDate: { color: "#33454F", fontSize: 14, marginTop: 6 },
  detailActions: { flexDirection: "row", gap: 10, marginTop: 24 },
  detailAcceptButton: {
    alignItems: "center",
    backgroundColor: "#0B5C6B",
    borderRadius: 9,
    flex: 1,
    justifyContent: "center",
    minHeight: 42,
  },
  detailAcceptText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  detailCancelButton: {
    alignItems: "center",
    backgroundColor: "#E8EDEF",
    borderRadius: 9,
    flex: 1,
    justifyContent: "center",
    minHeight: 42,
  },
  detailCancelText: { color: "#33454F", fontSize: 14, fontWeight: "600" },
});
