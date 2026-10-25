
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "../../components/Toast";

const ORDERS_URL =
    process.env.EXPO_PUBLIC_API_MY_ORDERS_URL ||
    "https://mad-zwov.onrender.com/api/v1/my/orders";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    card: "#211A18",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    green: "#55B879",
    danger: "#FF7777",
};

const ACTIVE_STATUSES = ["pending", "preparing", "ready"];

const Orders = () => {
    const router = useRouter();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [expandedOrder, setExpandedOrder] = useState(null);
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
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const token = await AsyncStorage.getItem("token");

            if (!token) {
                setIsLoggedIn(false);
                setOrders([]);
                setExpandedOrder(null);
                return;
            }

            const response = await axios.get(ORDERS_URL, {
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                withCredentials: true,
            });

            setIsLoggedIn(true);

            const fetchedOrders =
                response.data?.orders ||
                response.data?.data?.orders ||
                [];

            if (!Array.isArray(fetchedOrders)) {
                throw new Error("Unexpected order data received.");
            }

            const activeOrders = fetchedOrders.filter((order) => {
                const status = String(
                    order.orderStatus || order.status || "Pending"
                )
                    .trim()
                    .toLowerCase();

                return ACTIVE_STATUSES.includes(status);
            });

            setOrders(activeOrders);

            setExpandedOrder((previousId) =>
                activeOrders.some(
                    (order) => (order._id || order.id) === previousId
                )
                    ? previousId
                    : null
            );
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.message ||
                "Unable to load your orders. Please try again.";

            if (
                err.response?.status === 401 ||
                err.response?.status === 403
            ) {
                setIsLoggedIn(false);
                setOrders([]);
                setExpandedOrder(null);
                setError("Please sign in again to view your orders.");
            } else {
                setError(message);
            }

            showToast("error", message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchOrders();
        }, [fetchOrders])
    );

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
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

    const getStatusStyle = (status) => {
        switch (String(status || "Pending").trim().toLowerCase()) {
            case "pending":
                return {
                    backgroundColor: "#342719",
                    borderColor: "#725127",
                    color: COLORS.gold,
                    icon: "time-outline",
                };

            case "preparing":
                return {
                    backgroundColor: "#38251F",
                    borderColor: "#75402D",
                    color: "#F0A36E",
                    icon: "restaurant-outline",
                };

            case "ready":
                return {
                    backgroundColor: "#1E3025",
                    borderColor: "#355D40",
                    color: COLORS.green,
                    icon: "checkmark-circle-outline",
                };

            default:
                return {
                    backgroundColor: COLORS.surface,
                    borderColor: COLORS.border,
                    color: COLORS.muted,
                    icon: "help-circle-outline",
                };
        }
    };

    const renderHeader = () => (
        <View
            style={{
                backgroundColor: COLORS.background,
                paddingHorizontal: 20,
                paddingTop: 18,
                paddingBottom: 18,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.border,
            }}
        >
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
            >
                <View style={{ flex: 1 }}>
                    <Text
                        style={{
                            color: COLORS.gold,
                            fontSize: 10,
                            fontWeight: "900",
                            letterSpacing: 2,
                            marginBottom: 5,
                        }}
                    >
                        DESI GRILL
                    </Text>

                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 25,
                            fontWeight: "900",
                        }}
                    >
                        My Orders
                    </Text>

                    <Text
                        style={{
                            marginTop: 5,
                            color: COLORS.muted,
                            fontSize: 12,
                        }}
                    >
                        Your food, tracked from kitchen to table.
                    </Text>
                </View>

                <View
                    style={{
                        width: 48,
                        height: 48,
                        borderRadius: 16,
                        backgroundColor: COLORS.surface,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <Ionicons
                        name="receipt-outline"
                        size={24}
                        color={COLORS.gold}
                    />
                </View>
            </View>
        </View>
    );

    const renderEmptyState = () => (
        <View
            style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                padding: 28,
                minHeight: 360,
            }}
        >
            <View
                style={{
                    width: 86,
                    height: 86,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 28,
                    backgroundColor: COLORS.surface,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    marginBottom: 22,
                }}
            >
                <Ionicons
                    name={isLoggedIn ? "receipt-outline" : "person-outline"}
                    size={38}
                    color={COLORS.gold}
                />
            </View>

            <Text
                style={{
                    color: COLORS.cream,
                    fontSize: 19,
                    fontWeight: "900",
                    textAlign: "center",
                }}
            >
                {isLoggedIn ? "No Active Orders" : "Sign In to View Orders"}
            </Text>

            <Text
                style={{
                    marginTop: 10,
                    color: COLORS.muted,
                    fontSize: 12,
                    lineHeight: 20,
                    textAlign: "center",
                    maxWidth: 310,
                }}
            >
                {isLoggedIn
                    ? "Nothing is cooking right now. Your new orders will appear here after checkout."
                    : "Sign in to follow your orders. You can explore the menu before signing in."}
            </Text>

            <TouchableOpacity
                onPress={() =>
                    router.push(isLoggedIn ? "/(tabs)" : "/signin")
                }
                activeOpacity={0.85}
                style={{
                    marginTop: 24,
                    backgroundColor: COLORS.red,
                    borderWidth: 1,
                    borderColor: "#A93A3F",
                    borderRadius: 14,
                    paddingHorizontal: 25,
                    paddingVertical: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                }}
            >
                <Ionicons
                    name={isLoggedIn ? "restaurant-outline" : "log-in-outline"}
                    size={17}
                    color={COLORS.cream}
                />
                <Text
                    style={{
                        color: COLORS.cream,
                        fontSize: 12,
                        fontWeight: "900",
                    }}
                >
                    {isLoggedIn ? "Start Ordering" : "Sign In"}
                </Text>
            </TouchableOpacity>

            {isLoggedIn && (
                <TouchableOpacity
                    onPress={() => router.push("/account/orders")}
                    activeOpacity={0.8}
                    style={{
                        marginTop: 12,
                        paddingHorizontal: 20,
                        paddingVertical: 12,
                        borderRadius: 13,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                        backgroundColor: COLORS.surface,
                    }}
                >
                    <Text
                        style={{
                            color: COLORS.gold,
                            fontSize: 12,
                            fontWeight: "800",
                        }}
                    >
                        View Order History
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: COLORS.background }}
            edges={["top", "left", "right"]}
        >
            <View style={{ flex: 1, backgroundColor: COLORS.background }}>
                {renderHeader()}

                {loading ? (
                    <View
                        style={{
                            flex: 1,
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: COLORS.background,
                        }}
                    >
                        <ActivityIndicator
                            size="large"
                            color={COLORS.gold}
                        />
                        <Text
                            style={{
                                marginTop: 14,
                                color: COLORS.muted,
                                fontSize: 12,
                                fontWeight: "700",
                            }}
                        >
                            Loading your active orders...
                        </Text>
                    </View>
                ) : error && orders.length === 0 && isLoggedIn ? (
                    <View
                        style={{
                            flex: 1,
                            alignItems: "center",
                            justifyContent: "center",
                            padding: 28,
                        }}
                    >
                        <View
                            style={{
                                width: 70,
                                height: 70,
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: 23,
                                backgroundColor: "#351E1E",
                                borderWidth: 1,
                                borderColor: "#743333",
                            }}
                        >
                            <Ionicons
                                name="alert-circle-outline"
                                size={34}
                                color={COLORS.danger}
                            />
                        </View>

                        <Text
                            style={{
                                marginTop: 18,
                                color: COLORS.cream,
                                fontSize: 17,
                                fontWeight: "900",
                            }}
                        >
                            Unable to Load Orders
                        </Text>

                        <Text
                            style={{
                                marginTop: 9,
                                color: COLORS.muted,
                                fontSize: 12,
                                lineHeight: 19,
                                textAlign: "center",
                            }}
                        >
                            {error}
                        </Text>

                        <TouchableOpacity
                            onPress={() =>
                                error.toLowerCase().includes("sign in")
                                    ? router.push("/signin")
                                    : fetchOrders()
                            }
                            activeOpacity={0.85}
                            style={{
                                marginTop: 20,
                                backgroundColor: COLORS.red,
                                borderRadius: 14,
                                paddingHorizontal: 25,
                                paddingVertical: 13,
                            }}
                        >
                            <Text
                                style={{
                                    color: COLORS.cream,
                                    fontSize: 12,
                                    fontWeight: "900",
                                }}
                            >
                                {error.toLowerCase().includes("sign in")
                                    ? "Sign In"
                                    : "Try Again"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : orders.length === 0 ? (
                    <ScrollView
                        style={{ flex: 1, backgroundColor: COLORS.background }}
                        contentContainerStyle={{ flexGrow: 1 }}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={() => fetchOrders(true)}
                                tintColor={COLORS.gold}
                                colors={[COLORS.gold]}
                                progressBackgroundColor={COLORS.surface}
                            />
                        }
                    >
                        {renderEmptyState()}
                    </ScrollView>
                ) : (
                    <ScrollView
                        style={{ flex: 1, backgroundColor: COLORS.background }}
                        contentContainerStyle={{
                            paddingHorizontal: 18,
                            paddingTop: 20,
                            paddingBottom: 32,
                        }}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={() => fetchOrders(true)}
                                tintColor={COLORS.gold}
                                colors={[COLORS.gold]}
                                progressBackgroundColor={COLORS.surface}
                            />
                        }
                    >
                        {error ? (
                            <TouchableOpacity
                                onPress={() => fetchOrders(true)}
                                activeOpacity={0.8}
                                style={{
                                    marginBottom: 16,
                                    borderRadius: 14,
                                    borderWidth: 1,
                                    borderColor: "#743333",
                                    backgroundColor: "#351E1E",
                                    padding: 14,
                                }}
                            >
                                <Text
                                    style={{
                                        color: COLORS.danger,
                                        fontSize: 12,
                                        fontWeight: "700",
                                    }}
                                >
                                    {error} Tap to retry.
                                </Text>
                            </TouchableOpacity>
                        ) : null}

                        <View
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                                marginBottom: 17,
                            }}
                        >
                            <View>
                                <Text
                                    style={{
                                        color: COLORS.cream,
                                        fontSize: 20,
                                        fontWeight: "900",
                                    }}
                                >
                                    In Progress
                                </Text>
                                <Text
                                    style={{
                                        marginTop: 4,
                                        color: COLORS.muted,
                                        fontSize: 11,
                                    }}
                                >
                                    Fresh updates from our kitchen
                                </Text>
                            </View>

                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 6,
                                    borderWidth: 1,
                                    borderColor: COLORS.border,
                                    backgroundColor: COLORS.surface,
                                    paddingHorizontal: 12,
                                    paddingVertical: 9,
                                    borderRadius: 12,
                                }}
                            >
                                <View
                                    style={{
                                        width: 7,
                                        height: 7,
                                        borderRadius: 4,
                                        backgroundColor: COLORS.gold,
                                    }}
                                />
                                <Text
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 11,
                                        fontWeight: "900",
                                    }}
                                >
                                    {orders.length}{" "}
                                    {orders.length === 1 ? "Order" : "Orders"}
                                </Text>
                            </View>
                        </View>

                        {orders.map((order) => {
                            const status =
                                order.orderStatus || order.status || "Pending";
                            const statusStyle = getStatusStyle(status);
                            const orderId = order._id || order.id;
                            const isExpanded = expandedOrder === orderId;
                            const orderItems = Array.isArray(order.orderItems)
                                ? order.orderItems
                                : [];

                            return (
                                <View
                                    key={orderId}
                                    style={{
                                        marginBottom: 16,
                                        borderRadius: 22,
                                        borderWidth: 1,
                                        borderColor: COLORS.border,
                                        backgroundColor: COLORS.card,
                                        padding: 16,
                                    }}
                                >
                                    <View
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            borderBottomWidth: 1,
                                            borderBottomColor: COLORS.border,
                                            paddingBottom: 14,
                                            marginBottom: 14,
                                        }}
                                    >
                                        <View
                                            style={{
                                                flex: 1,
                                                paddingRight: 8,
                                            }}
                                        >
                                            <Text
                                                style={{
                                                    color: COLORS.gold,
                                                    fontSize: 12,
                                                    fontWeight: "900",
                                                }}
                                            >
                                                ORDER #
                                                {String(orderId || "")
                                                    .slice(-8)
                                                    .toUpperCase()}
                                            </Text>

                                            <Text
                                                style={{
                                                    marginTop: 5,
                                                    color: COLORS.muted,
                                                    fontSize: 10,
                                                }}
                                            >
                                                {formatDate(order.createdAt)}
                                            </Text>
                                        </View>

                                        <View
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                gap: 5,
                                                borderWidth: 1,
                                                borderColor:
                                                    statusStyle.borderColor,
                                                backgroundColor:
                                                    statusStyle.backgroundColor,
                                                borderRadius: 11,
                                                paddingHorizontal: 9,
                                                paddingVertical: 7,
                                            }}
                                        >
                                            <Ionicons
                                                name={statusStyle.icon}
                                                size={13}
                                                color={statusStyle.color}
                                            />
                                            <Text
                                                style={{
                                                    color: statusStyle.color,
                                                    fontSize: 9,
                                                    fontWeight: "900",
                                                    textTransform: "uppercase",
                                                }}
                                            >
                                                {status}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={{ gap: 9 }}>
                                        {orderItems.slice(0, 2).map(
                                            (item, index) => (
                                                <View
                                                    key={
                                                        item._id ||
                                                        `${orderId}-${index}`
                                                    }
                                                    style={{
                                                        flexDirection: "row",
                                                        alignItems: "center",
                                                        gap: 9,
                                                    }}
                                                >
                                                    <View
                                                        style={{
                                                            width: 30,
                                                            height: 30,
                                                            alignItems:
                                                                "center",
                                                            justifyContent:
                                                                "center",
                                                            borderRadius: 9,
                                                            backgroundColor:
                                                                COLORS.surface,
                                                            borderWidth: 1,
                                                            borderColor:
                                                                COLORS.border,
                                                        }}
                                                    >
                                                        <Ionicons
                                                            name="restaurant-outline"
                                                            size={15}
                                                            color={COLORS.gold}
                                                        />
                                                    </View>

                                                    <Text
                                                        numberOfLines={1}
                                                        style={{
                                                            flex: 1,
                                                            color: COLORS.muted,
                                                            fontSize: 12,
                                                        }}
                                                    >
                                                        {item.menuItem?.name ||
                                                            "Menu item"}
                                                    </Text>

                                                    <Text
                                                        style={{
                                                            color: COLORS.cream,
                                                            fontSize: 11,
                                                            fontWeight: "800",
                                                        }}
                                                    >
                                                        × {item.quantity}
                                                    </Text>
                                                </View>
                                            )
                                        )}
                                    </View>

                                    {orderItems.length > 2 && (
                                        <Text
                                            style={{
                                                marginTop: 9,
                                                color: COLORS.gold,
                                                fontSize: 11,
                                                fontWeight: "700",
                                            }}
                                        >
                                            +{orderItems.length - 2} more items
                                        </Text>
                                    )}

                                    <View
                                        style={{
                                            marginTop: 16,
                                            paddingTop: 14,
                                            borderTopWidth: 1,
                                            borderTopColor: COLORS.border,
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 8,
                                        }}
                                    >
                                        <View style={{ flex: 1 }}>
                                            <Text
                                                style={{
                                                    color: COLORS.muted,
                                                    fontSize: 9,
                                                    fontWeight: "800",
                                                    letterSpacing: 1,
                                                }}
                                            >
                                                ORDER TOTAL
                                            </Text>

                                            <Text
                                                style={{
                                                    marginTop: 5,
                                                    color: COLORS.gold,
                                                    fontSize: 19,
                                                    fontWeight: "900",
                                                }}
                                            >
                                                Rs.{" "}
                                                {formatAmount(order.totalAmount)}
                                            </Text>
                                        </View>

                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                gap: 5,
                                                borderWidth: 1,
                                                borderColor: COLORS.border,
                                                backgroundColor:
                                                    COLORS.surface,
                                                borderRadius: 12,
                                                paddingHorizontal: 11,
                                                paddingVertical: 10,
                                            }}
                                            onPress={() =>
                                                setExpandedOrder(
                                                    isExpanded ? null : orderId
                                                )
                                            }
                                        >
                                            <Text
                                                style={{
                                                    color: COLORS.cream,
                                                    fontSize: 10,
                                                    fontWeight: "800",
                                                }}
                                            >
                                                {isExpanded
                                                    ? "Hide Details"
                                                    : "View Details"}
                                            </Text>

                                            <Ionicons
                                                name={
                                                    isExpanded
                                                        ? "chevron-up"
                                                        : "chevron-down"
                                                }
                                                size={14}
                                                color={COLORS.gold}
                                            />
                                        </TouchableOpacity>
                                    </View>

                                    {isExpanded && (
                                        <View
                                            style={{
                                                marginTop: 16,
                                                paddingTop: 16,
                                                borderTopWidth: 1,
                                                borderTopColor: COLORS.border,
                                            }}
                                        >
                                            <Text
                                                style={{
                                                    marginBottom: 15,
                                                    color: COLORS.gold,
                                                    fontSize: 11,
                                                    fontWeight: "900",
                                                    letterSpacing: 1.2,
                                                }}
                                            >
                                                ORDER DETAILS
                                            </Text>

                                            {orderItems.length === 0 ? (
                                                <Text
                                                    style={{
                                                        marginBottom: 12,
                                                        color: COLORS.muted,
                                                        fontSize: 12,
                                                    }}
                                                >
                                                    No product details available.
                                                </Text>
                                            ) : (
                                                orderItems.map(
                                                    (item, index) => (
                                                        <View
                                                            key={
                                                                item._id ||
                                                                `${orderId}-detail-${index}`
                                                            }
                                                            style={{
                                                                flexDirection:
                                                                    "row",
                                                                justifyContent:
                                                                    "space-between",
                                                                marginBottom: 14,
                                                                gap: 12,
                                                            }}
                                                        >
                                                            <View
                                                                style={{
                                                                    flex: 1,
                                                                }}
                                                            >
                                                                <Text
                                                                    style={{
                                                                        color: COLORS.cream,
                                                                        fontSize: 12,
                                                                        fontWeight:
                                                                            "800",
                                                                    }}
                                                                >
                                                                    {item.menuItem
                                                                        ?.name ||
                                                                        "Menu item"}
                                                                </Text>

                                                                <Text
                                                                    style={{
                                                                        marginTop: 4,
                                                                        color: COLORS.muted,
                                                                        fontSize: 10,
                                                                    }}
                                                                >
                                                                    Rs.{" "}
                                                                    {formatAmount(
                                                                        item.price
                                                                    )}{" "}
                                                                    ×{" "}
                                                                    {item.quantity}
                                                                </Text>
                                                            </View>

                                                            <Text
                                                                style={{
                                                                    color: COLORS.gold,
                                                                    fontSize: 12,
                                                                    fontWeight:
                                                                        "900",
                                                                }}
                                                            >
                                                                Rs.{" "}
                                                                {formatAmount(
                                                                    Number(
                                                                        item.price
                                                                    ) *
                                                                        Number(
                                                                            item.quantity
                                                                        )
                                                                )}
                                                            </Text>
                                                        </View>
                                                    )
                                                )
                                            )}

                                            <View
                                                style={{
                                                    marginTop: 2,
                                                    paddingTop: 14,
                                                    borderTopWidth: 1,
                                                    borderTopColor:
                                                        COLORS.border,
                                                }}
                                            >
                                                <Text
                                                    style={{
                                                        color: COLORS.muted,
                                                        fontSize: 9,
                                                        fontWeight: "800",
                                                        letterSpacing: 1,
                                                    }}
                                                >
                                                    PAYMENT METHOD
                                                </Text>
                                                <Text
                                                    style={{
                                                        marginTop: 5,
                                                        color: COLORS.cream,
                                                        fontSize: 12,
                                                        fontWeight: "700",
                                                    }}
                                                >
                                                    {order.paymentMethod ||
                                                        "Not specified"}
                                                </Text>

                                                <Text
                                                    style={{
                                                        marginTop: 14,
                                                        color: COLORS.muted,
                                                        fontSize: 9,
                                                        fontWeight: "800",
                                                        letterSpacing: 1,
                                                    }}
                                                >
                                                    PAYMENT STATUS
                                                </Text>
                                                <Text
                                                    style={{
                                                        marginTop: 5,
                                                        color: COLORS.cream,
                                                        fontSize: 12,
                                                        fontWeight: "700",
                                                    }}
                                                >
                                                    {order.paymentStatus ||
                                                        "Pending"}
                                                </Text>

                                                <Text
                                                    style={{
                                                        marginTop: 14,
                                                        color: COLORS.muted,
                                                        fontSize: 9,
                                                        fontWeight: "800",
                                                        letterSpacing: 1,
                                                    }}
                                                >
                                                    DELIVERY ADDRESS
                                                </Text>
                                                <Text
                                                    style={{
                                                        marginTop: 5,
                                                        color: COLORS.cream,
                                                        fontSize: 12,
                                                        lineHeight: 19,
                                                    }}
                                                >
                                                    {order.deliveryAddress ||
                                                        "Not available"}
                                                </Text>
                                            </View>
                                        </View>
                                    )}
                                </View>
                            );
                        })}
                    </ScrollView>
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

export default Orders;
