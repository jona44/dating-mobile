﻿import { Brand } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import api from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MatchesScreen() {
  const [matches, setMatches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();
  const colorScheme = useColorScheme();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      console.log("Fetching matches...");
      const response = await api.get("matches/");
      console.log("Matches response:", JSON.stringify(response.data, null, 2));
      const matchData = response.data;
      const matchList = Array.isArray(matchData)
        ? matchData
        : (matchData as any)?.results || [];
      setMatches(matchList);
    } catch (error: any) {
      console.error("Failed to fetch matches:", error);
      if (error.response) {
        console.error(
          "Error response:",
          error.response.status,
          error.response.data,
        );
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchMatches();
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Brand.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matches</Text>
      </View>

      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        onRefresh={handleRefresh}
        refreshing={isRefreshing}
        renderItem={({ item }) => {
          const otherProfile = item.other_profile;
          return (
            <TouchableOpacity
              style={styles.matchItem}
              onPress={() => {
                if (item.conversation_id) {
                  router.push({
                    pathname: "/chat/[id]",
                    params: { id: item.conversation_id },
                  });
                }
              }}
            >
              <Image
                source={
                  otherProfile.profile_picture_url ||
                  require("@/assets/images/icon.png")
                }
                style={styles.avatar}
              />
              <View style={styles.matchInfo}>
                <Text style={styles.nameText}>{otherProfile.display_name}</Text>
                <Text style={styles.statusText}>
                  You matched with {otherProfile.display_name}!
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.chatButton,
                  {
                    backgroundColor:
                      colorScheme === "dark" ? "#333" : Brand.primary + "20",
                  },
                ]}
                onPress={() => {
                  if (item.conversation_id) {
                    router.push({
                      pathname: "/chat/[id]",
                      params: { id: item.conversation_id },
                    });
                  }
                }}
              >
                <Ionicons name="chatbubble" size={20} color={Brand.primary} />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIconCircle,
                {
                  backgroundColor:
                    colorScheme === "dark" ? "#333" : Brand.primary + "20",
                },
              ]}
            >
              <Ionicons name="flame" size={50} color={Brand.primary} />
            </View>
            <Text style={styles.emptyTitle}>Get Matching!</Text>
            <Text style={styles.emptySubtitle}>
              When you both like each other, you&apos;ll see your matches here.
            </Text>
            <TouchableOpacity
              style={[styles.exploreButton, { backgroundColor: Brand.primary }]}
              onPress={() => router.push("/(tabs)")}
            >
              <Text style={styles.exploreButtonText}>Discover People</Text>
            </TouchableOpacity>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  headerTitle: { fontSize: 28, fontWeight: "800" },
  listContent: { paddingVertical: 10 },
  matchItem: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 15,
    alignItems: "center",
  },
  avatar: { width: 70, height: 70, borderRadius: 35, marginRight: 15 },
  matchInfo: { flex: 1 },
  nameText: { fontSize: 18, fontWeight: "700", color: "#000" },
  statusText: { fontSize: 14, color: "#666", marginTop: 2 },
  chatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    // backgroundColor: '#FFF0F0', // Themed
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    marginTop: 80,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    // backgroundColor: '#FFF0F0', // Themed
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 22, fontWeight: "800", color: "#000" },
  emptySubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
  },
  exploreButton: {
    marginTop: 30,
    // backgroundColor: '#FF0080', // Themed
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 30,
  },
  exploreButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
