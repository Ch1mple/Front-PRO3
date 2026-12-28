import { eventDateText } from '@/lib/eventDates';
import { themed, tint, useThemeMode } from '@/constants/theme';
import { BackButton } from '@/components/BackButton';
import { getEventsByUserUid, getUserByUserUid } from "@/services/apiService";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, View } from 'react-native';
import { Text, TouchableOpacity } from '@/components/rn';

function truncateWords(description: string) {
  const words = description.trim().split(/\s+/);
  return words.length > 5 ? `${words.slice(0, 5).join(" ")}...` : description;
}

export default function UserDetailScreen() {
  useThemeMode();
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const route = useRoute();
  const { userUid } = route.params;

  // Llamada para obtener datos del usuario y sus eventos
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function fetchData() {
        setLoading(true);
        try {
          const userData = await getUserByUserUid(userUid);
          const userEvents = await getEventsByUserUid(userUid);

          if (isActive) {
            setUser(userData);
            setEvents(userEvents);
          }
        } catch {
          if (isActive) {
            setUser(null);
            setEvents([]);
          }
        } finally {
          if (isActive) setLoading(false);
        }
      }

      fetchData();

      return () => {
        isActive = false;
      };
    }, [userUid]),
  );

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;
  if (!user) return <View style={{ padding: 24 }}><BackButton /><Text style={{ color: tint('#14232B') }}>No encontramos este organizador.</Text></View>;
  // Renderizado de cada evento
  const renderEvent = ({ item }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate("FullEvent", {
          eventId: item.id,
          from: "UserDetailScreen",
        })
      }
    >
      <View style={styles.eventCard}>
        <Image source={{ uri: item.poster }} accessibilityLabel={`Cartel de ${item.title}`} style={styles.eventPoster} />
        <View style={styles.eventInfo}>
          <Text style={styles.eventTitle}>{item.title}</Text>
          <Text style={styles.eventDescription}>
            {truncateWords(item.description || "")}
          </Text>
          <Text style={styles.eventMeta}>
            {eventDateText(item, "full")} · {item.location}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
  // Vista del perfil de usuario con su lista de eventos
  return (
    <FlatList
      ListHeaderComponent={
        <View style={styles.userContainer}>
<BackButton />
          <Image source={{ uri: user.img_url }} accessibilityLabel={`Foto de perfil de ${user.username}`} style={styles.avatar} />
          <Text style={styles.username}>{user.username}</Text>
          <Text style={styles.description}>{user.description}</Text>
          <Text style={styles.eventsHeader}>Eventos</Text>
        </View>
      }
      data={events}
      keyExtractor={(item) => item.id}
      renderItem={renderEvent}
      contentContainerStyle={{ paddingBottom: 40, width: '100%', maxWidth: 760, alignSelf: 'center' }}
    />
  );
}

const styles = themed({
  userContainer: { alignItems: "center", padding: 20 },
  avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 16 },
  username: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#14232B",
  },
  description: { fontSize: 16, color: "#6d6d6d", marginBottom: 16 },
  eventsHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 12,
    color: "#14232B",
  },
  eventCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 10,
    overflow: "hidden",
    elevation: 2,
  },
  eventPoster: { width: 100, height: 100 },
  eventInfo: { flex: 1, padding: 10 },
  eventTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  eventDescription: { fontSize: 14, color: "#555", marginBottom: 6 },
  eventMeta: { fontSize: 12, color: "#888" },
});
