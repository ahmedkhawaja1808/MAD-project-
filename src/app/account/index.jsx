
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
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
import Navbar from "../../components/Navbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    input: "#302421",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    danger: "#E87979",
};

const Account = () => {
    const router = useRouter();
    const { isAuthenticated, logout } = useAuth();

    const [profile, setProfile] = useState(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(false);
    const [toast, setToast] = useState({
        visible: false,
        type: "success",
        message: "",
    });

    useEffect(() => {
        let isMounted = true;

        const fetchProfile = async () => {
            try {
                const token = await AsyncStorage.getItem("token");
                const profileUrl = process.env.EXPO_PUBLIC_MY_PROFILE_URL;

                if (!token || !profileUrl) return;

                const response = await axios.get(profileUrl, {
                    headers: {
                        Authorization: "Bearer " + token,
                    },
                    withCredentials: true,
                });

                if (isMounted) {
                    setProfile(response.data?.user || null);
                }
            } catch {
                if (isMounted) {
                    setProfile(null);
                }
            } finally {
                if (isMounted) {
                    setProfileLoading(false);
                }
            }
        };

        if (isAuthenticated) {
            setProfileLoading(true);
            fetchProfile();
        } else {
            setProfile(null);
            setProfileLoading(false);
        }

        return () => {
            isMounted = false;
        };
    }, [isAuthenticated]);

    const hideToast = () => {
        setToast((prev) => ({ ...prev, visible: false }));
    };

    const handleLogout = async () => {
        try {
            setLoggingOut(true);
            await logout();
            router.replace("/");
        } catch {
            setToast({
                visible: true,
                type: "error",
                message: "Unable to log out. Please try again.",
            });
        } finally {
            setLoggingOut(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "N/A"
            : parsedDate.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
              });
    };

    const profileImage = profile?.profileImage?.url || null;
    const initial =
        profile?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

    useEffect(() => {
        setImageError(false);
        setImageLoading(Boolean(profileImage));
    }, [profileImage]);

    const SectionTitle = ({ children, icon }) => (
        <View style={styles.sectionTitleRow}>
            <Ionicons name={icon} size={17} color={COLORS.gold} />
            <Text style={styles.sectionTitle}>{children}</Text>
        </View>
    );

    const DetailRow = ({ icon, label, value, last = false }) => (
        <View
            style={[
                styles.detailRow,
                !last && styles.detailBorder,
            ]}
        >
            <View style={styles.detailLabel}>
                <Ionicons name={icon} size={17} color={COLORS.gold} />
                <Text style={styles.detailLabelText}>{label}</Text>
            </View>
            <Text style={styles.detailValue} numberOfLines={2}>
                {value || "N/A"}
            </Text>
        </View>
    );

    const QuickLink = ({ icon, title, subtitle, onPress }) => (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.quickLink}
        >
            <View style={styles.quickIcon}>
                <Ionicons name={icon} size={22} color={COLORS.gold} />
            </View>

            <Text style={styles.quickTitle}>{title}</Text>
            <Text style={styles.quickSubtitle}>{subtitle}</Text>

            <View style={styles.quickArrow}>
                <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={COLORS.cream}
                />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={["top", "left", "right"]}
        >
            <StatusBar style="light" backgroundColor={COLORS.background} />
            <Navbar />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <View style={styles.headerTop}>
                        <View style={styles.headerText}>
                            <Text style={styles.eyebrow}>DESI GRILL</Text>
                            <Text style={styles.headerTitle}>
                                My Account
                            </Text>
                            <Text style={styles.headerSubtitle}>
                                Your profile, orders and reservations
                            </Text>
                        </View>

                        <View style={styles.headerIcon}>
                            <Ionicons
                                name="person-circle-outline"
                                size={28}
                                color={COLORS.gold}
                            />
                        </View>
                    </View>

                    <View style={styles.headerDivider} />

                    <View style={styles.headerFooter}>
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={15}
                            color={COLORS.gold}
                        />
                        <Text style={styles.headerFooterText}>
                            YOUR DESI GRILL PROFILE
                        </Text>
                    </View>
                </View>

                <View style={styles.content}>
                    {!isAuthenticated ? (
                        <View style={styles.stateCard}>
                            <View style={styles.stateIcon}>
                                <Ionicons
                                    name="lock-closed-outline"
                                    size={30}
                                    color={COLORS.gold}
                                />
                            </View>

                            <Text style={styles.stateTitle}>
                                Sign In Required
                            </Text>

                            <Text style={styles.stateDescription}>
                                Sign in to access your profile, order history
                                and table reservations.
                            </Text>

                            <TouchableOpacity
                                onPress={() => router.push("/signin")}
                                activeOpacity={0.8}
                                style={styles.primaryButton}
                            >
                                <Ionicons
                                    name="log-in-outline"
                                    size={19}
                                    color={COLORS.cream}
                                />
                                <Text style={styles.primaryButtonText}>
                                    Sign In Now
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : profileLoading ? (
                        <View style={styles.stateCard}>
                            <ActivityIndicator
                                size="large"
                                color={COLORS.gold}
                            />
                            <Text style={styles.loadingText}>
                                Loading your profile...
                            </Text>
                        </View>
                    ) : !profile ? (
                        <View style={styles.stateCard}>
                            <View style={styles.stateIcon}>
                                <Ionicons
                                    name="alert-circle-outline"
                                    size={30}
                                    color={COLORS.gold}
                                />
                            </View>

                            <Text style={styles.stateTitle}>
                                Unable to Load Profile
                            </Text>

                            <Text style={styles.stateDescription}>
                                Please check your connection and try again.
                            </Text>

                            <TouchableOpacity
                                onPress={() => router.replace("/account")}
                                activeOpacity={0.8}
                                style={styles.primaryButton}
                            >
                                <Ionicons
                                    name="refresh-outline"
                                    size={18}
                                    color={COLORS.cream}
                                />
                                <Text style={styles.primaryButtonText}>
                                    Try Again
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <>
                            <View style={styles.profileCard}>
                                <View style={styles.profileTop}>
                                    <View style={styles.avatarContainer}>
                                        {profileImage && !imageError ? (
                                            <Image
                                                key={profileImage}
                                                source={{ uri: profileImage }}
                                                style={styles.avatar}
                                                resizeMode="cover"
                                                onLoad={() => {
                                                    setImageLoading(false);
                                                    setImageError(false);
                                                }}
                                                onError={() => {
                                                    setImageLoading(false);
                                                    setImageError(true);
                                                }}
                                            />
                                        ) : (
                                            <View style={styles.avatarFallback}>
                                                <Text style={styles.avatarInitial}>
                                                    {initial}
                                                </Text>
                                            </View>
                                        )}

                                        {imageLoading && !imageError && (
                                            <View style={styles.imageLoader}>
                                                <ActivityIndicator
                                                    color={COLORS.gold}
                                                />
                                            </View>
                                        )}

                                        <View style={styles.verifiedBadge}>
                                            <Ionicons
                                                name="checkmark-sharp"
                                                size={12}
                                                color={COLORS.background}
                                            />
                                        </View>
                                    </View>

                                    <View style={styles.profileInfo}>
                                        <Text
                                            style={styles.profileName}
                                            numberOfLines={2}
                                        >
                                            {profile.name || "Desi Grill User"}
                                        </Text>

                                        <Text
                                            style={styles.profileEmail}
                                            numberOfLines={2}
                                        >
                                            {profile.email || "No email available"}
                                        </Text>

                                        <View style={styles.roleBadge}>
                                            <Ionicons
                                                name="shield-checkmark-outline"
                                                size={13}
                                                color={COLORS.gold}
                                            />
                                            <Text style={styles.roleText}>
                                                {profile.role || "Customer"}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.profileDivider} />

                                <TouchableOpacity
                                    onPress={() => router.push("/account/edit")}
                                    activeOpacity={0.8}
                                    style={styles.primaryButton}
                                >
                                    <Ionicons
                                        name="create-outline"
                                        size={18}
                                        color={COLORS.cream}
                                    />
                                    <Text style={styles.primaryButtonText}>
                                        Edit Profile
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.quickLinks}>
                                <QuickLink
                                    icon="receipt-outline"
                                    title="My Orders"
                                    subtitle="Track & history"
                                    onPress={() => router.push("/account/orders")}
                                />

                                <QuickLink
                                    icon="calendar-outline"
                                    title="Reservations"
                                    subtitle="Your bookings"
                                    onPress={() =>
                                        router.push("/account/reservations")
                                    }
                                />
                            </View>

                            <View style={styles.detailsCard}>
                                <SectionTitle icon="person-outline">
                                    Personal Details
                                </SectionTitle>

                                <View style={styles.detailsList}>
                                    <DetailRow
                                        icon="person-outline"
                                        label="Full Name"
                                        value={profile.name}
                                    />

                                    <DetailRow
                                        icon="mail-outline"
                                        label="Email Address"
                                        value={profile.email}
                                    />

                                    <DetailRow
                                        icon="calendar-outline"
                                        label="Member Since"
                                        value={formatDate(profile.createdAt)}
                                        last
                                    />
                                </View>
                            </View>

                            <View style={styles.accountNote}>
                                <Ionicons
                                    name="flame-outline"
                                    size={19}
                                    color={COLORS.gold}
                                />
                                <View style={styles.accountNoteTextWrap}>
                                    <Text style={styles.accountNoteTitle}>
                                        Made for food lovers
                                    </Text>
                                    <Text style={styles.accountNoteText}>
                                        Your Desi Grill experience, all in one place.
                                    </Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={handleLogout}
                                disabled={loggingOut}
                                activeOpacity={0.8}
                                style={[
                                    styles.logoutButton,
                                    loggingOut && styles.disabledButton,
                                ]}
                            >
                                {loggingOut ? (
                                    <ActivityIndicator
                                        size="small"
                                        color={COLORS.danger}
                                    />
                                ) : (
                                    <Ionicons
                                        name="log-out-outline"
                                        size={19}
                                        color={COLORS.danger}
                                    />
                                )}
                                <Text style={styles.logoutText}>
                                    {loggingOut ? "Logging Out..." : "Sign Out"}
                                </Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>

                <Text style={styles.footerText}>
                    DESI GRILL  •  GOOD FOOD, GREAT MOMENTS
                </Text>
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
    scrollContent: {
        paddingBottom: 35,
    },
    header: {
        backgroundColor: COLORS.surface,
        paddingHorizontal: 22,
        paddingTop: 25,
        paddingBottom: 27,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    headerText: {
        flex: 1,
        paddingRight: 12,
    },
    eyebrow: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "900",
        letterSpacing: 3,
        marginBottom: 8,
    },
    headerTitle: {
        color: COLORS.cream,
        fontSize: 29,
        fontWeight: "900",
        letterSpacing: -0.6,
    },
    headerSubtitle: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
        marginTop: 6,
    },
    headerIcon: {
        width: 52,
        height: 52,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    headerDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginTop: 22,
        marginBottom: 13,
    },
    headerFooter: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    headerFooterText: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1.5,
    },
    content: {
        paddingHorizontal: 18,
        paddingTop: 18,
        gap: 15,
    },
    stateCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 27,
        alignItems: "center",
    },
    stateIcon: {
        width: 68,
        height: 68,
        borderRadius: 22,
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },
    stateTitle: {
        color: COLORS.cream,
        fontSize: 19,
        fontWeight: "900",
        textAlign: "center",
    },
    stateDescription: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 20,
        textAlign: "center",
        marginTop: 9,
    },
    loadingText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "600",
        marginTop: 15,
    },
    primaryButton: {
        width: "100%",
        minHeight: 49,
        paddingHorizontal: 16,
        borderRadius: 15,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A63A3F",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 9,
        marginTop: 18,
    },
    primaryButtonText: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "800",
    },
    profileCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 19,
    },
    profileTop: {
        flexDirection: "row",
        alignItems: "center",
    },
    avatarContainer: {
        width: 78,
        height: 78,
        position: "relative",
    },
    avatar: {
        width: 78,
        height: 78,
        borderRadius: 22,
        borderWidth: 2,
        borderColor: COLORS.gold,
    },
    avatarFallback: {
        width: 78,
        height: 78,
        borderRadius: 22,
        backgroundColor: COLORS.input,
        borderWidth: 2,
        borderColor: COLORS.gold,
        alignItems: "center",
        justifyContent: "center",
    },
    avatarInitial: {
        color: COLORS.gold,
        fontSize: 31,
        fontWeight: "900",
    },
    imageLoader: {
        ...StyleSheet.absoluteFillObject,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 22,
        backgroundColor: "rgba(23,19,19,0.75)",
    },
    verifiedBadge: {
        position: "absolute",
        bottom: -4,
        right: -4,
        width: 23,
        height: 23,
        borderRadius: 12,
        backgroundColor: COLORS.gold,
        borderWidth: 3,
        borderColor: COLORS.surface,
        alignItems: "center",
        justifyContent: "center",
    },
    profileInfo: {
        flex: 1,
        marginLeft: 15,
        minWidth: 0,
    },
    profileName: {
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "900",
    },
    profileEmail: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 17,
        marginTop: 5,
    },
    roleBadge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 9,
        paddingHorizontal: 9,
        paddingVertical: 6,
        marginTop: 9,
        gap: 5,
    },
    roleText: {
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "900",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    profileDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginTop: 19,
    },
    quickLinks: {
        flexDirection: "row",
        gap: 12,
    },
    quickLink: {
        flex: 1,
        minWidth: 0,
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 14,
    },
    quickIcon: {
        width: 43,
        height: 43,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 14,
    },
    quickTitle: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "900",
    },
    quickSubtitle: {
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 16,
        marginTop: 5,
    },
    quickArrow: {
        position: "absolute",
        top: 17,
        right: 13,
        width: 25,
        height: 25,
        borderRadius: 9,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.red,
    },
    detailsCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 17,
        paddingTop: 18,
        paddingBottom: 8,
    },
    sectionTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
        paddingBottom: 15,
    },
    sectionTitle: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
        letterSpacing: 0.3,
    },
    detailsList: {
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    detailRow: {
        minHeight: 58,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        paddingVertical: 12,
    },
    detailBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    detailLabel: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
        flexShrink: 0,
    },
    detailLabelText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "700",
    },
    detailValue: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
        textAlign: "right",
        flex: 1,
    },
    accountNote: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: COLORS.surface,
        borderRadius: 17,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 15,
    },
    accountNoteTextWrap: {
        flex: 1,
    },
    accountNoteTitle: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
    accountNoteText: {
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 16,
        marginTop: 4,
    },
    logoutButton: {
        minHeight: 51,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#713238",
        backgroundColor: "#2D1B1B",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 9,
    },
    disabledButton: {
        opacity: 0.65,
    },
    logoutText: {
        color: COLORS.danger,
        fontSize: 12,
        fontWeight: "900",
    },
    footerText: {
        color: "#82746A",
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1.2,
        textAlign: "center",
        marginTop: 25,
        paddingHorizontal: 15,
    },
});

export default Account;
