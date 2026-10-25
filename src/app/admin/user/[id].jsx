
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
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
    surfaceLight: "#302421",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    green: "#70B58A",
};

const DetailGridBox = ({ icon, label, value }) => (
    <View style={styles.detailBox}>
        <View style={styles.detailHeading}>
            <View style={styles.detailIcon}>
                <Ionicons name={icon} size={16} color={COLORS.gold} />
            </View>
            <Text style={styles.detailLabel}>{label}</Text>
        </View>

        <Text
            style={styles.detailValue}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
        >
            {value || "N/A"}
        </Text>
    </View>
);

const UserDetails = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = Array.isArray(params.id) ? params.id[0] : params.id;

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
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

    const fetchUser = useCallback(async () => {
        if (!id) {
            setUser(null);
            setLoading(false);
            showToast("error", "User ID is missing.");
            return;
        }

        try {
            setLoading(true);

            const baseUrl = process.env.EXPO_PUBLIC_GET_USER_BY_ID_URL;
            const token = await AsyncStorage.getItem("token");

            if (!baseUrl) {
                throw new Error(
                    "EXPO_PUBLIC_GET_USER_BY_ID_URL is missing in .env."
                );
            }

            const url = `${baseUrl.replace(/\/+$/, "")}/${encodeURIComponent(id)}`;

            const response = await axios.get(url, {
                headers: {
                    Accept: "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                withCredentials: true,
            });

            const userData =
                response.data?.user ||
                response.data?.data?.user ||
                response.data?.data;

            if (!userData?._id) {
                setUser(null);
                showToast("error", "User details were not found.");
                return;
            }

            setUser(userData);
        } catch (error) {
            console.log(
                "Fetch user error:",
                error.response?.data || error.message
            );

            setUser(null);
            showToast(
                "error",
                error.response?.data?.message ||
                    error.message ||
                    "Failed to load user details."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const role = user?.role || "Customer";
    const isManager =
        role.toLowerCase() === "manager" ||
        role.toLowerCase() === "admin";
    const profileImage = user?.profileImage?.url;

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "N/A"
            : parsedDate.toLocaleDateString();
    };

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={["top", "left", "right"]}
        >
            <StatusBar style="light" backgroundColor={COLORS.background} />

            <Navbar />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.topBar}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        activeOpacity={0.75}
                        style={styles.backButton}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={18}
                            color={COLORS.cream}
                        />
                        <Text style={styles.backText}>Back</Text>
                    </TouchableOpacity>

                    <View style={styles.idBadge}>
                        <View style={styles.idDot} />
                        <Text style={styles.idText}>
                            ID: {id?.slice(-6).toUpperCase() || "N/A"}
                        </Text>
                    </View>
                </View>

                {loading ? (
                    <View style={styles.stateCard}>
                        <ActivityIndicator
                            size="large"
                            color={COLORS.gold}
                        />
                        <Text style={styles.stateDescription}>
                            Loading user profile...
                        </Text>
                    </View>
                ) : !user ? (
                    <View style={styles.stateCard}>
                        <View style={styles.stateIcon}>
                            <Ionicons
                                name="person-outline"
                                size={30}
                                color={COLORS.gold}
                            />
                        </View>

                        <Text style={styles.stateTitle}>
                            Unable to Load User
                        </Text>

                        <Text style={styles.stateDescription}>
                            We couldn't retrieve this user's information.
                        </Text>

                        <TouchableOpacity
                            onPress={fetchUser}
                            activeOpacity={0.8}
                            style={styles.retryButton}
                        >
                            <Ionicons
                                name="refresh-outline"
                                size={16}
                                color={COLORS.cream}
                            />
                            <Text style={styles.retryText}>Try Again</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <View style={styles.profileCard}>
                            <View style={styles.profileHeader}>
                                <View style={styles.profileInfo}>
                                    <Text style={styles.userName}>
                                        {user.name || "Unnamed User"}
                                    </Text>

                                    <Text
                                        style={styles.userEmail}
                                        numberOfLines={2}
                                    >
                                        {user.email || "No email available"}
                                    </Text>

                                    <View style={styles.badgesRow}>
                                        <View
                                            style={[
                                                styles.roleBadge,
                                                isManager && styles.managerBadge,
                                            ]}
                                        >
                                            <Ionicons
                                                name="shield-checkmark-outline"
                                                size={13}
                                                color={
                                                    isManager
                                                        ? COLORS.gold
                                                        : COLORS.cream
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.roleText,
                                                    isManager &&
                                                        styles.managerText,
                                                ]}
                                            >
                                                {role}
                                            </Text>
                                        </View>

                                        <View style={styles.activeBadge}>
                                            <View style={styles.activeDot} />
                                            <Text style={styles.activeText}>
                                                Active
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                {profileImage ? (
                                    <Image
                                        source={{ uri: profileImage }}
                                        style={styles.avatar}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <View style={styles.avatarFallback}>
                                        <Text style={styles.avatarInitial}>
                                            {user.name
                                                ?.trim()
                                                ?.charAt(0)
                                                ?.toUpperCase() || "U"}
                                        </Text>
                                    </View>
                                )}
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.sectionHeading}>
                                <View style={styles.sectionIcon}>
                                    <Ionicons
                                        name="grid-outline"
                                        size={16}
                                        color={COLORS.gold}
                                    />
                                </View>

                                <Text style={styles.sectionTitle}>
                                    Account Information
                                </Text>
                            </View>

                            <View style={styles.detailsGrid}>
                                <DetailGridBox
                                    icon="person-outline"
                                    label="Full Name"
                                    value={user.name}
                                />

                                <DetailGridBox
                                    icon="mail-outline"
                                    label="Email"
                                    value={user.email}
                                />

                                <DetailGridBox
                                    icon="shield-outline"
                                    label="Role"
                                    value={role}
                                />

                                <DetailGridBox
                                    icon="calendar-outline"
                                    label="Joined On"
                                    value={formatDate(user.createdAt)}
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() =>
                                showToast(
                                    "info",
                                    "Role update feature coming soon!"
                                )
                            }
                            style={styles.updateRoleButton}
                        >
                            <Ionicons
                                name="shield-checkmark-outline"
                                size={18}
                                color={COLORS.cream}
                            />
                            <Text style={styles.updateRoleText}>
                                Update Role
                            </Text>
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>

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
    scrollView: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        paddingHorizontal: 18,
        paddingTop: 20,
        paddingBottom: 40,
    },
    topBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 22,
        gap: 10,
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 13,
        paddingVertical: 11,
        borderRadius: 12,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    backText: {
        marginLeft: 8,
        fontSize: 12,
        fontWeight: "700",
        color: COLORS.cream,
    },
    idBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 11,
        paddingVertical: 8,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    idDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: COLORS.gold,
        marginRight: 7,
    },
    idText: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 0.4,
    },
    stateCard: {
        minHeight: 250,
        padding: 24,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        alignItems: "center",
        justifyContent: "center",
    },
    stateIcon: {
        width: 66,
        height: 66,
        borderRadius: 20,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
    },
    stateTitle: {
        marginTop: 16,
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "800",
        textAlign: "center",
    },
    stateDescription: {
        marginTop: 10,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
        textAlign: "center",
    },
    retryButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginTop: 20,
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: COLORS.red,
    },
    retryText: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
    profileCard: {
        padding: 18,
        borderRadius: 24,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    profileHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
    },
    profileInfo: {
        flex: 1,
        minWidth: 0,
    },
    userName: {
        color: COLORS.cream,
        fontSize: 21,
        fontWeight: "900",
        letterSpacing: -0.4,
    },
    userEmail: {
        marginTop: 6,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 18,
    },
    badgesRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 7,
        marginTop: 14,
    },
    roleBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A43A40",
    },
    managerBadge: {
        backgroundColor: "#3B2920",
        borderColor: COLORS.gold,
    },
    roleText: {
        color: COLORS.cream,
        fontSize: 10,
        fontWeight: "800",
    },
    managerText: {
        color: COLORS.gold,
    },
    activeBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: "#203027",
        borderWidth: 1,
        borderColor: "#365640",
    },
    activeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: COLORS.green,
    },
    activeText: {
        color: "#A5D6B2",
        fontSize: 10,
        fontWeight: "800",
    },
    avatar: {
        width: 76,
        height: 76,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: COLORS.gold,
        backgroundColor: COLORS.surfaceLight,
    },
    avatarFallback: {
        width: 76,
        height: 76,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: COLORS.gold,
        backgroundColor: COLORS.red,
        alignItems: "center",
        justifyContent: "center",
    },
    avatarInitial: {
        color: COLORS.cream,
        fontSize: 29,
        fontWeight: "900",
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 23,
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 15,
    },
    sectionIcon: {
        width: 30,
        height: 30,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 10,
    },
    sectionTitle: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "900",
        textTransform: "uppercase",
        letterSpacing: 1,
    },
    detailsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    detailBox: {
        width: "48%",
        flexGrow: 1,
        flexBasis: "42%",
        minHeight: 96,
        padding: 12,
        borderRadius: 15,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    detailHeading: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 11,
        gap: 7,
    },
    detailIcon: {
        width: 29,
        height: 29,
        borderRadius: 9,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    detailLabel: {
        flex: 1,
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 0.6,
        textTransform: "uppercase",
    },
    detailValue: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "800",
        lineHeight: 19,
    },
    updateRoleButton: {
        minHeight: 50,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 15,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 15,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A43A40",
    },
    updateRoleText: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "900",
        letterSpacing: 0.3,
    },
});

export default UserDetails;
