
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../../components/Navbar";
import Toast from "../../../components/Toast";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    input: "#302421",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
};

const UserManagement = () => {
    const router = useRouter();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [toast, setToast] = useState({
        visible: false,
        type: "success",
        message: "",
    });

    const showToast = (type, message) => {
        setToast({ visible: true, type, message });
    };

    const hideToast = () => {
        setToast((prev) => ({ ...prev, visible: false }));
    };

    const fetchUsers = useCallback(async () => {
        try {
            const token = await AsyncStorage.getItem("token");
            const url = process.env.EXPO_PUBLIC_GET_ALL_USERS_URL;

            if (!url) {
                throw new Error(
                    "EXPO_PUBLIC_GET_ALL_USERS_URL is missing in .env."
                );
            }

            const response = await axios.get(url, {
                headers: {
                    Accept: "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                withCredentials: true,
            });

            setUsers(response.data.users || []);
        } catch (error) {
            console.log(
                "Fetch users error:",
                error.response?.data || error.message
            );

            showToast(
                "error",
                error.response?.data?.message ||
                    error.message ||
                    "Failed to load users."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            fetchUsers();
        }, [fetchUsers])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchUsers();
    };

    const renderUser = ({ item }) => {
        const userId = item._id || item.id;
        const role = item.role || "Customer";
        const normalizedRole = role.toLowerCase();
        const isManager =
            normalizedRole === "manager" || normalizedRole === "admin";
        const profileImage = item.profileImage?.url;
        const initial =
            item.name?.trim()?.charAt(0)?.toUpperCase() || "U";

        const joinedDate = item.createdAt
            ? new Date(item.createdAt).toLocaleDateString()
            : "Unknown";

        return (
            <TouchableOpacity
                onPress={() => {
                    if (userId) {
                        router.push(`/admin/user/${userId}`);
                    } else {
                        showToast("error", "Invalid user ID.");
                    }
                }}
                activeOpacity={0.78}
                style={styles.userCard}
                accessibilityRole="button"
                accessibilityLabel={`Manage ${item.name || "user"}`}
            >
                {profileImage ? (
                    <Image
                        source={{ uri: profileImage }}
                        style={styles.avatar}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.avatarFallback}>
                        <Text style={styles.avatarInitial}>{initial}</Text>
                    </View>
                )}

                <View style={styles.userInfo}>
                    <Text
                        numberOfLines={1}
                        style={styles.userName}
                    >
                        {item.name || "Unnamed User"}
                    </Text>

                    <Text
                        numberOfLines={1}
                        style={styles.userEmail}
                    >
                        {item.email || "No email available"}
                    </Text>

                    <View style={styles.joinedRow}>
                        <Ionicons
                            name="calendar-outline"
                            size={12}
                            color={COLORS.gold}
                        />
                        <Text style={styles.joinedText}>
                            Joined {joinedDate}
                        </Text>
                    </View>
                </View>

                <View style={styles.userRight}>
                    <View
                        style={[
                            styles.roleBadge,
                            isManager
                                ? styles.managerBadge
                                : styles.customerBadge,
                        ]}
                    >
                        <Text
                            style={[
                                styles.roleText,
                                isManager
                                    ? styles.managerText
                                    : styles.customerText,
                            ]}
                            numberOfLines={1}
                        >
                            {role}
                        </Text>
                    </View>

                    <View style={styles.arrowContainer}>
                        <Ionicons
                            name="chevron-forward"
                            size={16}
                            color={COLORS.cream}
                        />
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={["top", "left", "right"]}
        >
            <StatusBar
                style="light"
                backgroundColor={COLORS.background}
            />

            <View style={styles.container}>
                <Navbar />

                <View style={styles.main}>
                    <View style={styles.header}>
                        <View style={styles.headerTop}>
                            <View style={styles.headerText}>
                                <Text style={styles.eyebrow}>
                                    DESI GRILL • ADMINISTRATION
                                </Text>

                                <Text style={styles.headerTitle}>
                                    User{" "}
                                    <Text style={styles.titleAccent}>
                                        Management
                                    </Text>
                                </Text>

                                <Text style={styles.headerSubtitle}>
                                    View and manage your registered users.
                                </Text>
                            </View>

                            <View style={styles.headerIcon}>
                                <Ionicons
                                    name="people-outline"
                                    size={27}
                                    color={COLORS.gold}
                                />
                            </View>
                        </View>

                        <View style={styles.headerDivider} />

                        <View style={styles.counterCard}>
                            <View style={styles.counterIcon}>
                                <Ionicons
                                    name="people"
                                    size={23}
                                    color={COLORS.gold}
                                />
                            </View>

                            <View style={styles.counterInfo}>
                                <Text style={styles.counterLabel}>
                                    TOTAL REGISTERED USERS
                                </Text>

                                <Text style={styles.counterNumber}>
                                    {users.length}
                                </Text>
                            </View>

                            <View style={styles.counterTag}>
                                <Ionicons
                                    name="shield-checkmark-outline"
                                    size={13}
                                    color={COLORS.gold}
                                />
                                <Text style={styles.counterTagText}>
                                    USERS
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.listHeading}>
                        <View>
                            <Text style={styles.listTitle}>
                                Registered Users
                            </Text>
                            <Text style={styles.listSubtitle}>
                                Select a user to view details
                            </Text>
                        </View>

                        <View style={styles.totalBadge}>
                            <Text style={styles.totalBadgeText}>
                                {users.length}
                            </Text>
                        </View>
                    </View>

                    {loading ? (
                        <View style={styles.stateCard}>
                            <ActivityIndicator
                                size="large"
                                color={COLORS.gold}
                            />

                            <Text style={styles.stateText}>
                                Loading users...
                            </Text>
                        </View>
                    ) : users.length === 0 ? (
                        <View style={styles.emptyCard}>
                            <View style={styles.emptyIcon}>
                                <Ionicons
                                    name="people-outline"
                                    size={32}
                                    color={COLORS.gold}
                                />
                            </View>

                            <Text style={styles.emptyTitle}>
                                No Users Found
                            </Text>

                            <Text style={styles.emptyDescription}>
                                Registered customers and managers will
                                appear here.
                            </Text>

                            <TouchableOpacity
                                onPress={onRefresh}
                                activeOpacity={0.8}
                                style={styles.retryButton}
                            >
                                <Ionicons
                                    name="refresh-outline"
                                    size={17}
                                    color={COLORS.cream}
                                />
                                <Text style={styles.retryButtonText}>
                                    Refresh Users
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <FlatList
                            data={users}
                            keyExtractor={(item, index) =>
                                item._id
                                    ? item._id.toString()
                                    : item.id
                                      ? item.id.toString()
                                      : index.toString()
                            }
                            renderItem={renderUser}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.listContent}
                            ItemSeparatorComponent={() => (
                                <View style={styles.cardSeparator} />
                            )}
                            refreshControl={
                                <RefreshControl
                                    refreshing={refreshing}
                                    onRefresh={onRefresh}
                                    tintColor={COLORS.gold}
                                    colors={[COLORS.gold]}
                                    progressBackgroundColor={COLORS.surface}
                                />
                            }
                        />
                    )}
                </View>
            </View>

            <Toast
                visible={toast.visible}
                type={toast.type}
                message={toast.message}
                onHide={hideToast}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    main: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingHorizontal: 18,
        paddingTop: 20,
    },
    header: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 23,
        padding: 18,
        marginBottom: 23,
    },
    headerTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    headerText: {
        flex: 1,
        paddingRight: 10,
    },
    eyebrow: {
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 1.5,
        marginBottom: 9,
    },
    headerTitle: {
        color: COLORS.cream,
        fontSize: 23,
        lineHeight: 30,
        fontWeight: "900",
        letterSpacing: -0.5,
    },
    titleAccent: {
        color: COLORS.gold,
    },
    headerSubtitle: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 18,
        marginTop: 6,
    },
    headerIcon: {
        width: 49,
        height: 49,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    headerDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 17,
    },
    counterCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.input,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 13,
    },
    counterIcon: {
        width: 45,
        height: 45,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 12,
    },
    counterInfo: {
        flex: 1,
    },
    counterLabel: {
        color: COLORS.muted,
        fontSize: 8,
        fontWeight: "800",
        letterSpacing: 0.8,
    },
    counterNumber: {
        color: COLORS.cream,
        fontSize: 24,
        fontWeight: "900",
        marginTop: 2,
    },
    counterTag: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 8,
        paddingVertical: 7,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    counterTagText: {
        color: COLORS.gold,
        fontSize: 8,
        fontWeight: "900",
        letterSpacing: 0.5,
    },
    listHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 15,
    },
    listTitle: {
        color: COLORS.cream,
        fontSize: 18,
        fontWeight: "900",
    },
    listSubtitle: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 5,
    },
    totalBadge: {
        minWidth: 35,
        height: 35,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A63A3F",
        paddingHorizontal: 8,
    },
    totalBadgeText: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
    },
    listContent: {
        paddingBottom: 25,
    },
    cardSeparator: {
        height: 11,
    },
    userCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 19,
        paddingVertical: 14,
        paddingHorizontal: 12,
    },
    avatar: {
        width: 49,
        height: 49,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: COLORS.gold,
        marginRight: 12,
    },
    avatarFallback: {
        width: 49,
        height: 49,
        borderRadius: 15,
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    avatarInitial: {
        color: COLORS.gold,
        fontSize: 21,
        fontWeight: "900",
    },
    userInfo: {
        flex: 1,
        minWidth: 0,
        paddingRight: 7,
    },
    userName: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
    },
    userEmail: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 5,
    },
    joinedRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        marginTop: 7,
    },
    joinedText: {
        color: "#A99A8E",
        fontSize: 9,
    },
    userRight: {
        alignItems: "flex-end",
        justifyContent: "center",
        maxWidth: 95,
    },
    roleBadge: {
        borderRadius: 9,
        borderWidth: 1,
        paddingHorizontal: 8,
        paddingVertical: 6,
        maxWidth: 95,
    },
    managerBadge: {
        backgroundColor: "#382622",
        borderColor: "#80502F",
    },
    customerBadge: {
        backgroundColor: COLORS.input,
        borderColor: COLORS.border,
    },
    roleText: {
        fontSize: 9,
        fontWeight: "900",
        textTransform: "capitalize",
    },
    managerText: {
        color: COLORS.gold,
    },
    customerText: {
        color: COLORS.muted,
    },
    arrowContainer: {
        width: 25,
        height: 25,
        borderRadius: 8,
        backgroundColor: COLORS.red,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 8,
    },
    stateCard: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.surface,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 20,
        minHeight: 190,
    },
    stateText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "600",
        marginTop: 13,
    },
    emptyCard: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.surface,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 25,
        paddingVertical: 35,
    },
    emptyIcon: {
        width: 67,
        height: 67,
        borderRadius: 21,
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 17,
    },
    emptyTitle: {
        color: COLORS.cream,
        fontSize: 18,
        fontWeight: "900",
    },
    emptyDescription: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 19,
        textAlign: "center",
        marginTop: 8,
    },
    retryButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A63A3F",
        borderRadius: 13,
        paddingHorizontal: 17,
        paddingVertical: 12,
        marginTop: 20,
    },
    retryButtonText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
    },
});

export default UserManagement;
