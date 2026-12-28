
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

const ORDERS_API_URL =
    process.env.EXPO_PUBLIC_API_MY_ORDERS_URL ||
    "https://mad-zwov.onrender.com/api/v1/my/orders";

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

const OrderHistory = () => {
    const router = useRouter();
    const { token } = useAuth();

    const [orders, setOrders] = useState([]);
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

    const fetchOrders = useCallback(async (isRefresh = false) => {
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
                setOrders([]);
                setError("Please sign in to view your order history.");
                return;
            }

            const response = await fetch(ORDERS_API_URL, {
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
                    throw new Error(
                        response.ok
                            ? "The server returned an invalid response."
                            : `Server error (${response.status}). Please try again later.`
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
                        `Unable to fetch orders (${response.status}).`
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

            const fetchedOrders = Array.isArray(data)
                ? data
                : Array.isArray(data.orders)
                    ? data.orders
                    : Array.isArray(data.data)
                        ? data.data
                        : Array.isArray(data.data?.orders)
                            ? data.data.orders
                            : null;

            if (!fetchedOrders) {
                throw new Error(
                    data.message ||
                        "Unexpected order data received from the server."
                );
            }

            const historyOrders = fetchedOrders.filter((order) => {
                const status = String(
                    order.orderStatus || order.status || ""
                )
                    .trim()
                    .toLowerCase();

                return [
                    "completed",
                    "cancelled",
                    "canceled",
                ].includes(status);
            });

            setOrders(historyOrders);

            if (isRefresh) {
                showToast("success", "Order history updated.");
            }
        } catch (err) {
            console.error("Error fetching order history:", err);

            setError(
                err.message || "Unable to load your order history."
            );

            if (isRefresh) {
                showToast(
                    "error",
                    err.message || "Unable to refresh orders."
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const formatDate = (dateString) => {
        if (!dateString) return "Date unavailable";

        const parsedDate = new Date(dateString);

        if (Number.isNaN(parsedDate.getTime())) {
            return String(dateString);
        }

        return parsedDate.toLocaleString("en-PK", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatAmount = (amount) => {
        const value = Number(amount);

        return Number.isFinite(value)
            ? value.toLocaleString("en-PK")
            : "0";
    };

    const getOrderStatus = (item) =>
        item.orderStatus || item.status || "Unknown";

    const getStatusStyle = (status) => {
        const normalizedStatus = String(status).trim().toLowerCase();

        if (normalizedStatus === "completed") {
            return {
                backgroundColor: "#263126",
                borderColor: "#40563A",
                color: COLORS.green,
                icon: "checkmark-circle-outline",
            };
        }

        return {
            backgroundColor: "#382021",
            borderColor: "#633034",
            color: "#E7A0A0",
            icon: "close-circle-outline",
        };
    };

    const getOrderItems = (item) => {
        if (Array.isArray(item.orderItems)) return item.orderItems;
        if (Array.isArray(item.items)) return item.items;
        return [];
    };

    const renderOrderItem = ({ item }) => {
        const status = getOrderStatus(item);
        const statusStyle = getStatusStyle(status);
        const orderItems = getOrderItems(item);

        const total =
            item.totalAmount ??
            item.totalPrice ??
            item.total ??
            item.amount ??
            0;

        const orderId = item._id || item.id;

        return (
            <View style={styles.orderCard}>
                <View style={styles.orderHeader}>
                    <View style={styles.orderHeaderInfo}>
                        <View style={styles.orderIdRow}>
                            <View style={styles.orderIcon}>
                                <Ionicons
                                    name="receipt-outline"
                                    size={17}
                                    color={COLORS.gold}
                                />
                            </View>

                            <Text style={styles.orderTitle}>
                                {orderId
                                    ? `Order #${String(orderId)
                                          .slice(-6)
                                          .toUpperCase()}`
                                    : "Order"}
                            </Text>
                        </View>

                        <Text style={styles.orderDate}>
                            {formatDate(
                                item.createdAt ||
                                    item.date ||
                                    item.orderDate
                            )}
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

                <View style={styles.itemsSection}>
                    <Text style={styles.sectionLabel}>ORDER ITEMS</Text>

                    {orderItems.length > 0 ? (
                        orderItems.map((subItem, index) => {
                            const menuItem =
                                typeof subItem.menuItem === "object"
                                    ? subItem.menuItem
                                    : null;

                            const name =
                                menuItem?.name ||
                                subItem.product?.name ||
                                subItem.name ||
                                "Item";

                            return (
                                <View
                                    key={
                                        subItem._id ||
                                        menuItem?._id ||
                                        index
                                    }
                                    style={styles.itemRow}
                                >
                                    <View style={styles.itemNameContainer}>
                                        <View style={styles.itemDot} />
                                        <Text style={styles.itemName}>
                                            {name}
                                        </Text>
                                    </View>

                                    <Text style={styles.itemQuantity}>
                                        x{subItem.quantity ?? subItem.qty ?? 1}
                                    </Text>
                                </View>
                            );
                        })
                    ) : (
                        <Text style={styles.mutedText}>
                            Order details unavailable
                        </Text>
                    )}
                </View>

                <View style={styles.paymentRow}>
                    <View style={styles.paymentInfo}>
                        <Ionicons
                            name="card-outline"
                            size={16}
                            color={COLORS.gold}
                        />

                        <Text style={styles.paymentText}>
                            {item.paymentMethod ||
                                "Payment method unavailable"}
                        </Text>
                    </View>

                    {item.paymentStatus ? (
                        <Text style={styles.paymentStatus}>
                            Payment: {item.paymentMode === "demo" && item.demoPaymentReference ? "Demo confirmed (no money)" : item.paymentStatus}
                        </Text>
                    ) : null}
                </View>

                <View style={styles.totalRow}>
                    <View>
                        <Text style={styles.totalLabel}>ORDER TOTAL</Text>
                        <Text style={styles.totalCurrency}>Pakistani Rupees</Text>
                    </View>

                    <Text style={styles.totalAmount}>
                        Rs. {formatAmount(total)}
                    </Text>
                </View>
            </View>
        );
    };

    const renderEmptyOrders = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
                <Ionicons
                    name="receipt-outline"
                    size={36}
                    color={COLORS.gold}
                />
            </View>

            <Text style={styles.emptyTitle}>
                No Order History Yet
            </Text>

            <Text style={styles.emptyDescription}>
                Completed and cancelled orders will appear here. You can track
                ongoing orders from the Orders tab.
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
                <Text style={styles.primaryButtonText}>Explore Menu</Text>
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
                Unable to Load Order History
            </Text>

            <Text style={styles.emptyDescription}>{error}</Text>

            <TouchableOpacity
                onPress={() => fetchOrders()}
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
                    <Text style={styles.headerTitle}>Order History</Text>
                    <Text style={styles.headerSubtitle}>
                        Your Desi Grill orders
                    </Text>
                </View>

                <TouchableOpacity
                    onPress={() => fetchOrders(true)}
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
                        Loading order history...
                    </Text>
                </View>
            ) : error ? (
                renderError()
            ) : (
                <FlatList
                    data={orders}
                    keyExtractor={(item, index) =>
                        String(item._id || item.id || index)
                    }
                    renderItem={renderOrderItem}
                    ListHeaderComponent={
                        orders.length > 0 ? (
                            <View style={styles.listHeader}>
                                <View>
                                    <Text style={styles.listTitle}>
                                        Previous Orders
                                    </Text>
                                    <Text style={styles.listSubtitle}>
                                        Completed and cancelled orders
                                    </Text>
                                </View>

                                <View style={styles.countBadge}>
                                    <Text style={styles.countText}>
                                        {orders.length}{" "}
                                        {orders.length === 1
                                            ? "Order"
                                            : "Orders"}
                                    </Text>
                                </View>
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={renderEmptyOrders}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    onRefresh={() => fetchOrders(true)}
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
        paddingVertical: 16,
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
        fontSize: 16,
        fontWeight: "900",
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
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    countText: {
        color: COLORS.gold,
        fontSize: 11,
        fontWeight: "800",
    },
    orderCard: {
        marginBottom: 15,
        padding: 16,
        borderRadius: 22,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    orderHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 10,
    },
    orderHeaderInfo: {
        flex: 1,
        minWidth: 0,
    },
    orderIdRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
    },
    orderIcon: {
        width: 34,
        height: 34,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    orderTitle: {
        flex: 1,
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
    },
    orderDate: {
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
    itemsSection: {
        marginBottom: 15,
    },
    sectionLabel: {
        marginBottom: 10,
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "900",
        letterSpacing: 1,
    },
    itemRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        paddingVertical: 6,
        gap: 12,
    },
    itemNameContainer: {
        flex: 1,
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 9,
    },
    itemDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginTop: 5,
        backgroundColor: COLORS.red,
    },
    itemName: {
        flex: 1,
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "600",
        lineHeight: 18,
    },
    itemQuantity: {
        color: COLORS.gold,
        fontSize: 12,
        fontWeight: "800",
    },
    mutedText: {
        color: COLORS.muted,
        fontSize: 11,
    },
    paymentRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 8,
        paddingTop: 13,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    paymentInfo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flex: 1,
    },
    paymentText: {
        flexShrink: 1,
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: "600",
    },
    paymentStatus: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "700",
    },
    totalRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        marginTop: 15,
        paddingHorizontal: 13,
        paddingVertical: 14,
        borderRadius: 15,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    totalLabel: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 0.8,
    },
    totalCurrency: {
        marginTop: 4,
        color: COLORS.muted,
        fontSize: 9,
    },
    totalAmount: {
        color: COLORS.gold,
        fontSize: 16,
        fontWeight: "900",
        flexShrink: 1,
        textAlign: "right",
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

export default OrderHistory;
