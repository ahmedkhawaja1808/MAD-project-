
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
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
    surfaceLight: "#302421",
    red: "#8B1E24",
    redLight: "#3B2020",
    gold: "#D4A853",
    goldLight: "#352C1D",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    green: "#77C995",
    greenLight: "#1F3528",
    white: "#FFFFFF",
};

const ReservationScreen = () => {
    const router = useRouter();

    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [toast, setToast] = useState({
        visible: false,
        type: "success",
        message: "",
    });

    const apiUrl = process.env.EXPO_PUBLIC_GET_RESERVATIONS_URL;

    const showToast = useCallback((type, message) => {
        setToast({
            visible: true,
            type,
            message,
        });
    }, []);

    const hideToast = useCallback(() => {
        setToast((prev) => ({
            ...prev,
            visible: false,
        }));
    }, []);

    const fetchReservations = useCallback(async () => {
        try {
            if (!apiUrl) {
                throw new Error(
                    "EXPO_PUBLIC_GET_RESERVATIONS_URL is missing in .env."
                );
            }

            const token = await AsyncStorage.getItem("token");

            if (!token) {
                setReservations([]);
                showToast("error", "Please log in again as a Manager.");
                return;
            }

            const response = await axios.get(apiUrl, {
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                timeout: 20000,
            });

            const data = response.data;

            const fetchedReservations = Array.isArray(data)
                ? data
                : Array.isArray(data?.reservations)
                ? data.reservations
                : Array.isArray(data?.data?.reservations)
                ? data.data.reservations
                : Array.isArray(data?.data)
                ? data.data
                : [];

            setReservations(fetchedReservations);
        } catch (error) {
            console.error("Reservations API URL:", apiUrl);
            console.error("Reservations request error:", error.message);

            const message = error.response
                ? error.response.data?.message ||
                  error.response.data?.error ||
                  `Request failed with status ${error.response.status}.`
                : "Unable to connect. Check the API URL and browser CORS settings.";

            showToast("error", message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [apiUrl, showToast]);

    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchReservations();
    };

    const getReservationId = (item) => item._id || item.id;

    const getCustomerName = (item) => {
        const customer = item.user || item.customer;

        if (typeof customer === "string") {
            return item.userName || item.customerName || "Customer";
        }

        return (
            customer?.name ||
            customer?.fullName ||
            item.userName ||
            item.customerName ||
            "Customer"
        );
    };

    const getStatusColors = (status) => {
        switch (status?.toLowerCase()) {
            case "confirmed":
                return {
                    backgroundColor: COLORS.greenLight,
                    borderColor: "#31583D",
                    color: COLORS.green,
                };
            case "cancelled":
                return {
                    backgroundColor: COLORS.redLight,
                    borderColor: "#693236",
                    color: "#E58B86",
                };
            case "completed":
                return {
                    backgroundColor: COLORS.goldLight,
                    borderColor: "#66502B",
                    color: COLORS.gold,
                };
            case "pending":
            default:
                return {
                    backgroundColor: "#302820",
                    borderColor: "#5B4730",
                    color: COLORS.gold,
                };
        }
    };

    const renderReservation = ({ item }) => {
        const reservationId = getReservationId(item);
        const status = item.status || "Pending";
        const statusColors = getStatusColors(status);

        const tableValue =
            item.table?.tableNumber ??
            item.table?.number ??
            item.tableNumber ??
            item.table ??
            "N/A";

        const guests =
            item.guests ??
            item.numberOfGuests ??
            item.numberOfPeople ??
            item.partySize ??
            "N/A";

        const dateValue = item.date
            ? new Date(item.date).toLocaleDateString()
            : item.reservationDate
            ? new Date(item.reservationDate).toLocaleDateString()
            : "Date unavailable";

        const timeValue =
            item.time || item.reservationTime || "Time unavailable";

        return (
            <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => {
                    if (reservationId) {
                        router.push(`/admin/reservation/${reservationId}`);
                    }
                }}
                style={styles.reservationCard}
            >
                <View style={styles.cardTop}>
                    <View style={styles.customerSection}>
                        <View style={styles.customerIcon}>
                            <Ionicons
                                name="calendar-outline"
                                size={23}
                                color={COLORS.gold}
                            />
                        </View>

                        <View style={styles.customerInfo}>
                            <Text style={styles.customerName} numberOfLines={1}>
                                {getCustomerName(item)}
                            </Text>

                            <Text style={styles.reservationId}>
                                ID:{" "}
                                {reservationId
                                    ? String(reservationId).slice(-8)
                                    : "N/A"}
                            </Text>
                        </View>
                    </View>

                    <View
                        style={[
                            styles.statusBadge,
                            {
                                backgroundColor: statusColors.backgroundColor,
                                borderColor: statusColors.borderColor,
                            },
                        ]}
                    >
                        <View
                            style={[
                                styles.statusDot,
                                { backgroundColor: statusColors.color },
                            ]}
                        />
                        <Text
                            style={[
                                styles.statusText,
                                { color: statusColors.color },
                            ]}
                        >
                            {status}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardDivider} />

                <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                        <View style={styles.smallIconBox}>
                            <Ionicons
                                name="restaurant-outline"
                                size={16}
                                color={COLORS.gold}
                            />
                        </View>
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>TABLE</Text>
                            <Text style={styles.infoValue} numberOfLines={1}>
                                {typeof tableValue === "object"
                                    ? tableValue?.tableNumber ??
                                      tableValue?.number ??
                                      "N/A"
                                    : String(tableValue)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.infoItem}>
                        <View style={styles.smallIconBox}>
                            <Ionicons
                                name="people-outline"
                                size={16}
                                color={COLORS.gold}
                            />
                        </View>
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>GUESTS</Text>
                            <Text style={styles.infoValue}>{guests}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.dateTimeContainer}>
                    <View style={styles.dateTimeLeft}>
                        <Ionicons
                            name="time-outline"
                            size={17}
                            color={COLORS.muted}
                        />
                        <View style={styles.dateTimeText}>
                            <Text style={styles.dateText}>{dateValue}</Text>
                            <Text style={styles.timeText}>{timeValue}</Text>
                        </View>
                    </View>

                    <View style={styles.viewDetails}>
                        <Text style={styles.viewDetailsText}>Details</Text>
                        <Ionicons
                            name="chevron-forward"
                            size={16}
                            color={COLORS.gold}
                        />
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <StatusBar
                style="light"
                backgroundColor={COLORS.background}
                translucent={false}
            />

            <View style={styles.navbarContainer}>
                <Navbar />
            </View>

            <View style={styles.mainContainer}>
                <View style={styles.pageHeader}>
                    <View style={styles.headingContent}>
                        <View style={styles.eyebrowRow}>
                            <View style={styles.eyebrowLine} />
                            <Text style={styles.eyebrow}>DESI GRILL · ADMIN</Text>
                        </View>

                        <Text style={styles.pageTitle}>Reservations</Text>
                        <Text style={styles.pageSubtitle}>
                            Manage your guests and dining schedule.
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={onRefresh}
                        disabled={loading || refreshing}
                        style={[
                            styles.refreshButton,
                            (loading || refreshing) && styles.disabledButton,
                        ]}
                        activeOpacity={0.75}
                        accessibilityLabel="Refresh reservations"
                    >
                        {refreshing ? (
                            <ActivityIndicator
                                size="small"
                                color={COLORS.gold}
                            />
                        ) : (
                            <Ionicons
                                name="refresh-outline"
                                size={21}
                                color={COLORS.gold}
                            />
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.summaryCard}>
                    <View style={styles.summaryIcon}>
                        <Ionicons
                            name="calendar"
                            size={25}
                            color={COLORS.gold}
                        />
                    </View>

                    <View style={styles.summaryTextContainer}>
                        <Text style={styles.summaryLabel}>
                            TOTAL RESERVATIONS
                        </Text>
                        <Text style={styles.summaryValue}>
                            {reservations.length}
                        </Text>
                    </View>

                    <View style={styles.summaryDecoration}>
                        <Ionicons
                            name="restaurant-outline"
                            size={45}
                            color={COLORS.gold}
                        />
                    </View>
                </View>

                <View style={styles.listHeading}>
                    <Text style={styles.listTitle}>Booking Overview</Text>
                    <Text style={styles.listSubtitle}>
                        Select a reservation to view details.
                    </Text>
                </View>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator
                            size="large"
                            color={COLORS.gold}
                        />
                        <Text style={styles.loadingText}>
                            Loading reservations...
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={reservations}
                        renderItem={renderReservation}
                        keyExtractor={(item, index) =>
                            String(getReservationId(item) || index)
                        }
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor={COLORS.gold}
                                colors={[COLORS.red, COLORS.gold]}
                                progressBackgroundColor={COLORS.surface}
                            />
                        }
                        contentContainerStyle={styles.listContent}
                        ItemSeparatorComponent={() => (
                            <View style={styles.listSeparator} />
                        )}
                        ListEmptyComponent={
                            <View style={styles.emptyCard}>
                                <View style={styles.emptyIcon}>
                                    <Ionicons
                                        name="calendar-outline"
                                        size={37}
                                        color={COLORS.gold}
                                    />
                                </View>

                                <Text style={styles.emptyTitle}>
                                    No Reservations Found
                                </Text>

                                <Text style={styles.emptyDescription}>
                                    Customer reservations will appear here
                                    when available.
                                </Text>

                                <TouchableOpacity
                                    onPress={onRefresh}
                                    style={styles.retryButton}
                                    activeOpacity={0.8}
                                >
                                    <Ionicons
                                        name="refresh-outline"
                                        size={17}
                                        color={COLORS.cream}
                                    />
                                    <Text style={styles.retryButtonText}>
                                        Try Again
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        }
                    />
                )}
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
    navbarContainer: {
        backgroundColor: COLORS.surface,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        paddingBottom: 4,
    },
    mainContainer: {
        flex: 1,
        paddingHorizontal: 18,
        paddingTop: 22,
    },
    pageHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 22,
    },
    headingContent: {
        flex: 1,
        paddingRight: 12,
    },
    eyebrowRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    eyebrowLine: {
        width: 21,
        height: 3,
        borderRadius: 2,
        backgroundColor: COLORS.red,
        marginRight: 8,
    },
    eyebrow: {
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1.4,
    },
    pageTitle: {
        color: COLORS.cream,
        fontSize: 27,
        fontWeight: "900",
        letterSpacing: -0.5,
    },
    pageSubtitle: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 18,
        marginTop: 5,
    },
    refreshButton: {
        width: 47,
        height: 47,
        borderRadius: 16,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
    },
    disabledButton: {
        opacity: 0.6,
    },
    summaryCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 21,
        padding: 17,
        marginBottom: 25,
        overflow: "hidden",
    },
    summaryIcon: {
        width: 53,
        height: 53,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.goldLight,
        borderWidth: 1,
        borderColor: "#66502B",
        marginRight: 14,
    },
    summaryTextContainer: {
        flex: 1,
    },
    summaryLabel: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1.1,
    },
    summaryValue: {
        color: COLORS.cream,
        fontSize: 28,
        fontWeight: "900",
        marginTop: 3,
    },
    summaryDecoration: {
        width: 66,
        height: 66,
        borderRadius: 33,
        backgroundColor: "#2E241C",
        alignItems: "center",
        justifyContent: "center",
        opacity: 0.9,
    },
    listHeading: {
        marginBottom: 14,
    },
    listTitle: {
        color: COLORS.cream,
        fontSize: 16,
        fontWeight: "900",
    },
    listSubtitle: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 4,
    },
    listContent: {
        flexGrow: 1,
        paddingBottom: 26,
    },
    listSeparator: {
        height: 13,
    },
    reservationCard: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 21,
        padding: 15,
    },
    cardTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        marginBottom: 15,
    },
    customerSection: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        minWidth: 0,
    },
    customerIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: COLORS.goldLight,
        borderWidth: 1,
        borderColor: "#66502B",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 11,
    },
    customerInfo: {
        flex: 1,
        minWidth: 0,
    },
    customerName: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
    },
    reservationId: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 5,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 9,
        paddingVertical: 7,
        gap: 6,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        fontSize: 9,
        fontWeight: "900",
        textTransform: "uppercase",
    },
    cardDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginBottom: 14,
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
        gap: 12,
    },
    infoItem: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        minWidth: 0,
    },
    smallIconBox: {
        width: 35,
        height: 35,
        borderRadius: 11,
        backgroundColor: COLORS.surfaceLight,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 9,
    },
    infoTextContainer: {
        flex: 1,
        minWidth: 0,
    },
    infoLabel: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 0.7,
    },
    infoValue: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
        marginTop: 4,
    },
    dateTimeContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 13,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        gap: 8,
    },
    dateTimeLeft: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        minWidth: 0,
    },
    dateTimeText: {
        flex: 1,
        marginLeft: 8,
    },
    dateText: {
        color: COLORS.cream,
        fontSize: 10,
        fontWeight: "700",
    },
    timeText: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 4,
    },
    viewDetails: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        paddingVertical: 7,
        paddingLeft: 5,
    },
    viewDetailsText: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
    },
    loadingContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: 50,
    },
    loadingText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "700",
        marginTop: 13,
    },
    emptyCard: {
        flex: 1,
        minHeight: 290,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 22,
        paddingHorizontal: 24,
        paddingVertical: 30,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 25,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.goldLight,
        borderWidth: 1,
        borderColor: "#66502B",
        marginBottom: 19,
    },
    emptyTitle: {
        color: COLORS.cream,
        fontSize: 16,
        fontWeight: "900",
        textAlign: "center",
    },
    emptyDescription: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 18,
        textAlign: "center",
        marginTop: 8,
        maxWidth: 260,
    },
    retryButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A73A3F",
        borderRadius: 13,
        paddingHorizontal: 22,
        paddingVertical: 12,
        marginTop: 23,
    },
    retryButtonText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
    },
});

export default ReservationScreen;
