
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../components/Navbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";

const RESERVATIONS_API_URL =
    process.env.EXPO_PUBLIC_API_MY_RESERVATIONS_URL ||
    "https://mad-zwov.onrender.com/api/v1/my/reservations";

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

const ReservationHistory = () => {
    const router = useRouter();
    const { token } = useAuth();

    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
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

    const fetchReservations = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const savedToken =
                token || (await AsyncStorage.getItem("token"));

            if (!savedToken) {
                setReservations([]);
                setError(
                    "Please sign in to view your reservation history."
                );
                return;
            }

            const response = await fetch(RESERVATIONS_API_URL, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${savedToken}`,
                },
            });

            const contentType = response.headers.get("content-type") || "";
            const responseText = await response.text();

            let data = {};

            if (responseText) {
                try {
                    data = JSON.parse(responseText);
                } catch {
                    if (!response.ok) {
                        throw new Error(
                            `Server error (${response.status}). Please try again later.`
                        );
                    }

                    throw new Error(
                        "The server returned an invalid response. Please try again."
                    );
                }
            }

            if (!response.ok) {
                if (
                    response.status === 401 ||
                    response.status === 403
                ) {
                    throw new Error(
                        "Your session may have expired. Please sign in again."
                    );
                }

                throw new Error(
                    data.message ||
                        `Unable to fetch reservations (${response.status}).`
                );
            }

            if (
                contentType &&
                !contentType.toLowerCase().includes("application/json")
            ) {
                throw new Error(
                    "The server did not return JSON. Please check your backend API."
                );
            }

            const fetchedReservations = Array.isArray(data)
                ? data
                : Array.isArray(data.reservations)
                    ? data.reservations
                    : Array.isArray(data.data)
                        ? data.data
                        : Array.isArray(data.data?.reservations)
                            ? data.data.reservations
                            : null;

            if (!fetchedReservations) {
                throw new Error(
                    data.message ||
                        "Unexpected reservation data received from the server."
                );
            }

            setReservations(fetchedReservations);

            if (isRefresh) {
                showToast("success", "Reservation history updated.");
            }
        } catch (err) {
            console.error("Error fetching reservation history:", err);

            setError(
                err.message || "Unable to load your reservation history."
            );

            if (isRefresh) {
                showToast(
                    "error",
                    err.message || "Unable to refresh reservations."
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    const formatDate = (dateValue) => {
        if (!dateValue) return "Date unavailable";

        const parsedDate = new Date(dateValue);

        if (Number.isNaN(parsedDate.getTime())) {
            return String(dateValue);
        }

        return parsedDate.toLocaleDateString("en-PK", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const formatTime = (timeValue) => {
        if (!timeValue) return "Time unavailable";

        const value = String(timeValue);
        const timeMatch = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

        if (timeMatch) {
            const hours = Number(timeMatch[1]);
            const minutes = Number(timeMatch[2]);

            if (hours > 23 || minutes > 59) {
                return value;
            }

            const date = new Date();
            date.setHours(hours, minutes, 0, 0);

            return date.toLocaleTimeString("en-PK", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
            });
        }

        const parsedDate = new Date(value);

        if (Number.isNaN(parsedDate.getTime())) {
            return value;
        }

        return parsedDate.toLocaleTimeString("en-PK", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    };

    const getReservationStatus = (item) =>
        item.status ||
        item.reservationStatus ||
        item.bookingStatus ||
        "Pending";

    const getStatusStyle = (status) => {
        const normalizedStatus = String(status).toLowerCase();

        if (
            ["confirmed", "completed", "approved"].includes(normalizedStatus)
        ) {
            return {
                backgroundColor: "#263126",
                borderColor: "#40563A",
                color: COLORS.green,
                icon: "checkmark-circle-outline",
            };
        }

        if (
            [
                "cancelled",
                "canceled",
                "rejected",
                "declined",
                "failed",
            ].includes(normalizedStatus)
        ) {
            return {
                backgroundColor: "#382021",
                borderColor: "#633034",
                color: "#E7A0A0",
                icon: "close-circle-outline",
            };
        }

        return {
            backgroundColor: COLORS.surfaceLight,
            borderColor: COLORS.border,
            color: COLORS.gold,
            icon: "time-outline",
        };
    };

    const getReservationDate = (item) =>
        item.reservationDate ||
        item.bookingDate ||
        item.date ||
        item.reservationTime ||
        item.createdAt;

    const getReservationTime = (item) =>
        item.time ||
        item.reservationTime ||
        item.bookingTime ||
        item.startTime;

    const getGuestCount = (item) =>
        item.numberOfGuests ??
        item.guests ??
        item.guestCount ??
        item.people ??
        item.persons ??
        item.numberOfPeople ??
        item.partySize ??
        null;

    const getTableName = (item) => {
        const table = item.table;

        if (typeof table === "string" || typeof table === "number") {
            return `Table ${table}`;
        }

        if (table && typeof table === "object") {
            return (
                table.name ||
                table.tableNumber ||
                table.number ||
                (table._id
                    ? `Table #${String(table._id).slice(-6)}`
                    : null)
            );
        }

        return item.tableNumber ? `Table ${item.tableNumber}` : null;
    };

    const renderReservationItem = ({ item }) => {
        const status = getReservationStatus(item);
        const statusStyle = getStatusStyle(status);
        const reservationId = item._id || item.id;
        const reservationDate = getReservationDate(item);
        const reservationTime = getReservationTime(item);
        const guestCount = getGuestCount(item);
        const tableName = getTableName(item);

        return (
            <View style={styles.reservationCard}>
                <View style={styles.reservationHeader}>
                    <View style={styles.reservationHeaderInfo}>
                        <View style={styles.bookingTitleRow}>
                            <View style={styles.bookingIcon}>
                                <Ionicons
                                    name="receipt-outline"
                                    size={17}
                                    color={COLORS.gold}
                                />
                            </View>

                            <Text style={styles.bookingTitle}>
                                {reservationId
                                    ? `Booking #${String(reservationId)
                                          .slice(-6)
                                          .toUpperCase()}`
                                    : "Table Reservation"}
                            </Text>
                        </View>

                        <Text style={styles.bookedDate}>
                            Booked on{" "}
                            {formatDate(item.createdAt || item.createdOn)}
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.statusBadge,
                            {
                                backgroundColor: statusStyle.backgroundColor,
                                borderColor: statusStyle.borderColor,
                            },
                        ]}
                    >
                        <Ionicons
                            name={statusStyle.icon}
                            size={13}
                            color={statusStyle.color}
                        />

                        <Text
                            style={[
                                styles.statusText,
                                { color: statusStyle.color },
                            ]}
                        >
                            {status}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.dateTimeCard}>
                    <View style={styles.dateRow}>
                        <View style={styles.dateIcon}>
                            <Ionicons
                                name="calendar-outline"
                                size={21}
                                color={COLORS.gold}
                            />
                        </View>

                        <View style={styles.dateInfo}>
                            <Text style={styles.fieldLabel}>
                                RESERVATION DATE
                            </Text>

                            <Text style={styles.dateValue}>
                                {formatDate(reservationDate)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.dateTimeDivider} />

                    <View style={styles.timeRow}>
                        <Ionicons
                            name="time-outline"
                            size={17}
                            color={COLORS.gold}
                        />

                        <Text style={styles.timeValue}>
                            {formatTime(reservationTime)}
                        </Text>
                    </View>
                </View>

                <View style={styles.metaRow}>
                    {guestCount !== null && (
                        <View style={styles.metaBadge}>
                            <Ionicons
                                name="people-outline"
                                size={16}
                                color={COLORS.gold}
                            />

                            <Text style={styles.metaText}>
                                {guestCount}{" "}
                                {Number(guestCount) === 1 ? "Guest" : "Guests"}
                            </Text>
                        </View>
                    )}

                    {tableName && (
                        <View style={styles.metaBadge}>
                            <Ionicons
                                name="restaurant-outline"
                                size={16}
                                color={COLORS.gold}
                            />

                            <Text style={styles.metaText}>{tableName}</Text>
                        </View>
                    )}
                </View>

                {item.specialRequest || item.notes || item.description ? (
                    <View style={styles.notesSection}>
                        <Text style={styles.fieldLabel}>
                            SPECIAL REQUEST
                        </Text>

                        <Text style={styles.notesText}>
                            {item.specialRequest ||
                                item.notes ||
                                item.description}
                        </Text>
                    </View>
                ) : null}
            </View>
        );
    };

    const renderEmptyReservations = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
                <Ionicons
                    name="calendar-outline"
                    size={36}
                    color={COLORS.gold}
                />
            </View>

            <Text style={styles.emptyTitle}>No Reservations Yet</Text>

            <Text style={styles.emptyDescription}>
                Your table reservations will appear here after you make a
                booking.
            </Text>

            <TouchableOpacity
                onPress={() => router.replace("/")}
                activeOpacity={0.8}
                style={styles.primaryButton}
            >
                <Ionicons
                    name="restaurant-outline"
                    size={17}
                    color={COLORS.cream}
                />

                <Text style={styles.primaryButtonText}>
                    Explore Desi Grill
                </Text>
            </TouchableOpacity>
        </View>
    );

    const renderError = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.errorIcon}>
                <Ionicons
                    name="alert-circle-outline"
                    size={32}
                    color="#E7A0A0"
                />
            </View>

            <Text style={styles.emptyTitle}>
                Unable to Load Reservations
            </Text>

            <Text style={styles.emptyDescription}>{error}</Text>

            <TouchableOpacity
                onPress={() => fetchReservations()}
                activeOpacity={0.8}
                style={styles.primaryButton}
            >
                <Ionicons
                    name="refresh"
                    size={16}
                    color={COLORS.cream}
                />

                <Text style={styles.primaryButtonText}>Try Again</Text>
            </TouchableOpacity>

            {(error.toLowerCase().includes("sign in") ||
                error.toLowerCase().includes("session")) && (
                <TouchableOpacity
                    onPress={() => router.replace("/signin")}
                    activeOpacity={0.8}
                    style={styles.secondaryButton}
                >
                    <Text style={styles.secondaryButtonText}>
                        Go to Sign In
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={["top", "left", "right"]}
        >
            <StatusBar
                style="light"
                backgroundColor={COLORS.background}
            />

            <Navbar />

            <View style={styles.pageHeader}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    activeOpacity={0.7}
                    style={styles.headerButton}
                >
                    <Ionicons
                        name="arrow-back"
                        size={20}
                        color={COLORS.cream}
                    />
                </TouchableOpacity>

                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>
                        Reservation History
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Your Desi Grill bookings
                    </Text>
                </View>

                <TouchableOpacity
                    onPress={() => fetchReservations(true)}
                    disabled={loading || refreshing}
                    activeOpacity={0.7}
                    style={styles.headerButton}
                >
                    <Ionicons
                        name="refresh"
                        size={19}
                        color={
                            loading || refreshing
                                ? COLORS.muted
                                : COLORS.gold
                        }
                    />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={COLORS.gold}
                    />

                    <Text style={styles.loadingText}>
                        Loading reservation history...
                    </Text>
                </View>
            ) : error ? (
                renderError()
            ) : (
                <FlatList
                    data={reservations}
                    keyExtractor={(item, index) =>
                        String(item._id || item.id || index)
                    }
                    renderItem={renderReservationItem}
                    ListHeaderComponent={
                        reservations.length > 0 ? (
                            <View style={styles.listHeader}>
                                <View style={styles.listHeaderInfo}>
                                    <Text style={styles.listTitle}>
                                        Your Reservations
                                    </Text>

                                    <Text style={styles.listSubtitle}>
                                        Review your previous bookings
                                    </Text>
                                </View>

                                <View style={styles.countBadge}>
                                    <Text style={styles.countText}>
                                        {reservations.length}{" "}
                                        {reservations.length === 1
                                            ? "Booking"
                                            : "Bookings"}
                                    </Text>
                                </View>
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={renderEmptyReservations}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    onRefresh={() => fetchReservations(true)}
                    refreshing={refreshing}
                    progressBackgroundColor={COLORS.surface}
                    progressViewOffset={0}
                />
            )}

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
    pageHeader: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingVertical: 15,
        backgroundColor: COLORS.surface,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerButton: {
        width: 42,
        height: 42,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 13,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    headerTitleContainer: {
        flex: 1,
        alignItems: "center",
        paddingHorizontal: 8,
    },
    headerTitle: {
        color: COLORS.cream,
        fontSize: 14,
        fontWeight: "900",
        textAlign: "center",
    },
    headerSubtitle: {
        marginTop: 4,
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: "600",
    },
    listContent: {
        flexGrow: 1,
        paddingHorizontal: 18,
        paddingTop: 20,
        paddingBottom: 36,
    },
    listHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        marginBottom: 18,
    },
    listHeaderInfo: {
        flex: 1,
    },
    listTitle: {
        color: COLORS.cream,
        fontSize: 19,
        fontWeight: "900",
    },
    listSubtitle: {
        marginTop: 5,
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 16,
    },
    countBadge: {
        paddingHorizontal: 11,
        paddingVertical: 9,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    countText: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
    },
    reservationCard: {
        marginBottom: 15,
        padding: 16,
        borderRadius: 22,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    reservationHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 10,
    },
    reservationHeaderInfo: {
        flex: 1,
        minWidth: 0,
    },
    bookingTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
    },
    bookingIcon: {
        width: 34,
        height: 34,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    bookingTitle: {
        flex: 1,
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "900",
    },
    bookedDate: {
        marginTop: 8,
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 15,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 9,
        paddingVertical: 7,
        borderRadius: 10,
        borderWidth: 1,
        maxWidth: "48%",
    },
    statusText: {
        fontSize: 9,
        fontWeight: "900",
        textTransform: "uppercase",
        flexShrink: 1,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 15,
    },
    dateTimeCard: {
        padding: 14,
        borderRadius: 17,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    dateRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    dateIcon: {
        width: 43,
        height: 43,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 13,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    dateInfo: {
        flex: 1,
    },
    fieldLabel: {
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 0.8,
    },
    dateValue: {
        marginTop: 6,
        color: COLORS.cream,
        fontSize: 14,
        fontWeight: "900",
    },
    dateTimeDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 13,
    },
    timeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
    },
    timeValue: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "700",
    },
    metaRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 13,
    },
    metaBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 11,
        paddingVertical: 9,
        borderRadius: 11,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    metaText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "700",
    },
    notesSection: {
        marginTop: 13,
        paddingTop: 13,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    notesText: {
        marginTop: 7,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
    },
    loadingContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        backgroundColor: COLORS.background,
    },
    loadingText: {
        marginTop: 13,
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "700",
    },
    emptyContainer: {
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 26,
        paddingVertical: 55,
    },
    emptyIcon: {
        width: 82,
        height: 82,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 25,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.gold,
        marginBottom: 20,
    },
    errorIcon: {
        width: 68,
        height: 68,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 21,
        backgroundColor: "#382021",
        borderWidth: 1,
        borderColor: "#633034",
        marginBottom: 18,
    },
    emptyTitle: {
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "900",
        textAlign: "center",
    },
    emptyDescription: {
        marginTop: 10,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 20,
        textAlign: "center",
    },
    primaryButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 23,
        paddingHorizontal: 21,
        paddingVertical: 13,
        borderRadius: 13,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A43A40",
    },
    primaryButtonText: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "900",
    },
    secondaryButton: {
        marginTop: 12,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    secondaryButtonText: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
});

export default ReservationHistory;
