import { themed, useThemeMode } from '@/constants/theme';
import { isPast } from '@/lib/eventDates';
import debounce from "lodash.debounce";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, View } from 'react-native';
import { Text, TextInput, TouchableOpacity } from '@/components/rn';

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import {
  getAllUsers,
  getEvents,
  getSeachUserByUsername,
  getSearchEventByTitle,
} from "@/services/apiService";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

const PAGE_SIZE = 6; // resultados que se muestran cada vez

export default function TabTwoScreen() {
  useThemeMode();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"users" | "events" | "all">("all");

  const navigation = useNavigation();

  // Llamada para obtener todos los usuarios o eventos según el filtro
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      if (filter === "events") {
        const data = await getEvents();
        // normalizamos a la misma forma que los items de usuario para el cambio en el boton
        const mapped = (data || [])
          .filter((ev: any) => !isPast(ev)) // los eventos ya terminados no se muestran
          .sort((a: any, b: any) => String(a.date).localeCompare(String(b.date)))
          .map((ev: any) => ({
          event_id: ev.id,
          user_uid: ev.user_uid ?? `ev-${ev.id}`,
          username: ev.title,
          description: ev.description,
          img_url: ev.poster,
        }));
        setItems(mapped);
      } else {
        const data = await getAllUsers();
        setItems(data);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  // Cambio de búsqueda
  const debouncedSearch = useMemo(
    () =>
      debounce(async (query: string) => {
        if (!query.trim()) {
          fetchAll();
          return;
        }
        setLoading(true);
        try {
          let userResults: any[] = [];
          let eventResults: any[] = [];

          if (filter === "all" || filter === "users") {
            userResults = await getSeachUserByUsername(query);
          }
          if (filter === "all" || filter === "events") {
            const events = await getSearchEventByTitle(query);
            eventResults = events
              .filter((ev: any) => !isPast(ev))
              .map((ev: any) => ({
              event_id: ev.id,
          user_uid: ev.user_uid,
              username: ev.title,
              description: ev.description,
              img_url: ev.poster,
            }));
          }

          setItems([...userResults, ...eventResults]);
        } catch {
          setItems([]);
        } finally {
          setLoading(false);
        }
      }, 600),
    [fetchAll, filter],
  );

  // Con cada búsqueda o filtro nuevo se vuelve a empezar por los 6 primeros
  useEffect(() => {
    setShown(PAGE_SIZE);
  }, [items]);

  // Actualizacion de búsqueda
  useEffect(() => {
    debouncedSearch(search);
  }, [filter]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleSearchChange = (text: string) => {
    setSearch(text);
    debouncedSearch(text);
  };

  // recarga
  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, [fetchAll]),
  );

  const truncateDescription = (text: string) => {
    if (!text) return "";
    const words = text.trim().split(/\s+/);
    return words.length > 10 ? words.slice(0, 10).join(" ") + "..." : text;
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.userCard}
      accessibilityRole="link"
      onPress={() =>
        item.event_id
          ? navigation.navigate("FullEvent", { eventId: item.event_id })
          : navigation.navigate("UserDetailScreen", { userUid: item.user_uid })
      }
    >
      <Image source={{ uri: item.img_url }} accessibilityLabel={`Foto de perfil de ${item.username}`} style={styles.avatar} />
      <View style={styles.userInfo}>
        <Text style={styles.username}>{item.username}</Text>
        <Text style={styles.description}>
          {truncateDescription(item.description)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.page}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Comunidad</ThemedText>
      </ThemedView>

      {/* Botones */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "users" && styles.filterSelected,
          ]}
          onPress={() => setFilter(filter === "users" ? "all" : "users")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "users" && styles.filterTextSelected,
            ]}
          >
            Usuarios
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "events" && styles.filterSelected,
          ]}
          onPress={() => setFilter(filter === "events" ? "all" : "events")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "events" && styles.filterTextSelected,
            ]}
          >
            Eventos
          </Text>
        </TouchableOpacity>
      </View>

      {/* Barra de búsqueda */}
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar usuarios o eventos…"
        value={search}
        onChangeText={handleSearchChange}
      />

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items.slice(0, shown)}
          keyExtractor={(item, index) => `${item.user_uid}-${index}`}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={{ textAlign: "center", marginTop: 32 }}>Sin resultados. Prueba con otro nombre.</Text>}
          ListFooterComponent={
            items.length > shown ? (
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setShown((n) => n + PAGE_SIZE)}
                style={styles.moreButton}
              >
                <Text style={styles.moreText}>{`Ver más (${items.length - shown})`}</Text>
              </TouchableOpacity>
            ) : null
          }
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </ThemedView>
  );
}

const styles = themed({
  moreButton: { minHeight: 44, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 24, marginTop: 16, borderRadius: 22, borderWidth: 1, borderColor: '#0B5C6B' },
  moreText: { color: '#14232B', fontWeight: '600' },
  page: { flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center', paddingTop: 24 },
  headerImage: {
    color: "#808080",
    bottom: -90,
    left: -35,
    position: "absolute",
  },
  headerContainer: {
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginBottom: 8,
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  filterSelected: {
    backgroundColor: "#0B5C6B",
    borderColor: "#0B5C6B",
  },
  filterText: {
    color: "#000",
    fontWeight: "500",
  },
  filterTextSelected: {
    color: "#fff",
  },
  searchInput: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  userCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: "#555",
  },
});
