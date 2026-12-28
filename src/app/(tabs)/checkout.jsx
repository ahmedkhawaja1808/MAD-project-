
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../components/Navbar";
import Toast from "../../components/Toast";
import { useCart } from "../../context/CartContext";

const ORDER_URL = "https://mad-zwov.onrender.com/api/v1/order";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    card: "#211A18",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    danger: "#E78282",
};

const Checkout = () => {
    const {
        cartItems,
        isCartLoaded,
        updateQuantity,
        removeFromCart,
        subtotal,
        clearCart,
    } = useCart();

    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("Cash On Delivery");
    const [placingOrder, setPlacingOrder] = useState(false);
    const [toast, setToast] = useState({
        visible: false,
        message: "",
        type: "success",
    });

    const deliveryFee = subtotal > 0 ? 150 : 0;
    const total = subtotal + deliveryFee;

    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-PK");

    const showToast = (message, type = "success") => {
        setToast({ visible: true, message, type });
    };

    const handlePlaceOrder = async () => {
        if (cartItems.length === 0) {
            showToast("Your bucket is empty.", "error");
            return;
        }

        if (!deliveryAddress.trim()) {
            showToast("Please enter your delivery address.", "error");
            return;
        }

        try {
            setPlacingOrder(true);

            const token = await AsyncStorage.getItem("token");

            if (!token) {
                router.push({
                    pathname: "/signin",
                    params: { redirect: "/(tabs)/checkout" },
                });
                return;
            }

            const orderItems = cartItems.map((item) => ({
                menuItem: item.menuItem || item.id,
                quantity: item.quantity,
            }));

            const response = await axios.post(
                ORDER_URL,
                {
                    orderItems,
                    deliveryAddress: deliveryAddress.trim(),
                    paymentMethod,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    withCredentials: true,
                }
            );

            if (response.data?.success) {
                await clearCart();

                showToast(response.data.order?.demoPaymentReference ? `Demo recorded: ${response.data.order.demoPaymentReference}` : "Your order has been placed!", "success");

                setTimeout(() => {
                    router.replace("/");
                }, 1500);
            } else {
                showToast(
                    response.data?.message || "Unable to place your order.",
                    "error"
                );
            }
        } catch (error) {
            showToast(
                error.response?.data?.message ||
                    "Something went wrong while placing your order.",
                "error"
            );
        } finally {
            setPlacingOrder(false);
        }
    };

    if (!isCartLoaded) {
        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: COLORS.background,
                    alignItems: "center",
                    justifyContent: "center",
                }}
                edges={["top"]}
            >
                <StatusBar
                    barStyle="light-content"
                    backgroundColor={COLORS.background}
                />
                <ActivityIndicator size="large" color={COLORS.gold} />
                <Text
                    style={{
                        marginTop: 14,
                        color: COLORS.muted,
                        fontSize: 12,
                        fontWeight: "700",
                    }}
                >
                    Loading your bucket...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: COLORS.background,
            }}
            edges={["top"]}
        >
            <StatusBar
                barStyle="light-content"
                backgroundColor={COLORS.background}
            />

            <View
                style={{
                    backgroundColor: COLORS.background,
                    borderBottomWidth: 1,
                    borderBottomColor: COLORS.border,
                }}
            >
                <Navbar />
            </View>

            <Toast
                visible={toast.visible}
                message={toast.message}
                type={toast.type}
                onHide={() =>
                    setToast((previous) => ({
                        ...previous,
                        visible: false,
                    }))
                }
            />

            <ScrollView
                style={{
                    flex: 1,
                    backgroundColor: COLORS.background,
                }}
                contentContainerStyle={{
                    padding: 18,
                    paddingBottom: 35,
                }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity
                    onPress={() => {
                        if (router.canGoBack()) {
                            router.back();
                        } else {
                            router.replace("/");
                        }
                    }}
                    activeOpacity={0.75}
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        alignSelf: "flex-start",
                        marginBottom: 22,
                        gap: 7,
                    }}
                >
                    <Ionicons
                        name="arrow-back"
                        size={18}
                        color={COLORS.gold}
                    />
                    <Text
                        style={{
                            color: COLORS.gold,
                            fontSize: 12,
                            fontWeight: "800",
                        }}
                    >
                        Back to Bucket
                    </Text>
                </TouchableOpacity>

                <Text
                    style={{
                        color: COLORS.gold,
                        fontSize: 10,
                        fontWeight: "900",
                        letterSpacing: 2,
                        marginBottom: 6,
                    }}
                >
                    DESI GRILL
                </Text>

                <Text
                    style={{
                        color: COLORS.cream,
                        fontSize: 29,
                        fontWeight: "900",
                    }}
                >
                    Checkout
                </Text>

                <Text
                    style={{
                        marginTop: 7,
                        marginBottom: 25,
                        color: COLORS.muted,
                        fontSize: 12,
                        lineHeight: 19,
                    }}
                >
                    Almost there. Confirm your food, delivery details, and
                    payment preference.
                </Text>

                {cartItems.length === 0 ? (
                    <View
                        style={{
                            alignItems: "center",
                            borderRadius: 23,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                            backgroundColor: COLORS.card,
                            paddingHorizontal: 22,
                            paddingVertical: 40,
                        }}
                    >
                        <View
                            style={{
                                width: 80,
                                height: 80,
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: 25,
                                backgroundColor: COLORS.surface,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                                marginBottom: 17,
                            }}
                        >
                            <Ionicons
                                name="bag-outline"
                                size={36}
                                color={COLORS.gold}
                            />
                        </View>

                        <Text
                            style={{
                                color: COLORS.cream,
                                fontSize: 18,
                                fontWeight: "900",
                            }}
                        >
                            Your bucket is empty
                        </Text>

                        <Text
                            style={{
                                marginTop: 8,
                                color: COLORS.muted,
                                fontSize: 12,
                                lineHeight: 19,
                                textAlign: "center",
                            }}
                        >
                            Add something delicious from our menu before
                            checking out.
                        </Text>

                        <TouchableOpacity
                            onPress={() => router.replace("/(tabs)")}
                            activeOpacity={0.85}
                            style={{
                                marginTop: 22,
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 8,
                                backgroundColor: COLORS.red,
                                borderWidth: 1,
                                borderColor: "#A93A3F",
                                borderRadius: 14,
                                paddingHorizontal: 23,
                                paddingVertical: 14,
                            }}
                        >
                            <Ionicons
                                name="restaurant-outline"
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
                                Browse Menu
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        {/* Order Items */}
                        <View
                            style={{
                                marginBottom: 18,
                                padding: 16,
                                borderRadius: 22,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                                backgroundColor: COLORS.card,
                            }}
                        >
                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 10,
                                    marginBottom: 18,
                                }}
                            >
                                <View
                                    style={{
                                        width: 37,
                                        height: 37,
                                        alignItems: "center",
                                        justifyContent: "center",
                                        borderRadius: 12,
                                        backgroundColor: COLORS.surface,
                                    }}
                                >
                                    <Ionicons
                                        name="restaurant-outline"
                                        size={19}
                                        color={COLORS.gold}
                                    />
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text
                                        style={{
                                            color: COLORS.cream,
                                            fontSize: 15,
                                            fontWeight: "900",
                                        }}
                                    >
                                        Order Items
                                    </Text>
                                    <Text
                                        style={{
                                            marginTop: 3,
                                            color: COLORS.muted,
                                            fontSize: 10,
                                        }}
                                    >
                                        {cartItems.length}{" "}
                                        {cartItems.length === 1
                                            ? "item"
                                            : "items"}{" "}
                                        in your bucket
                                    </Text>
                                </View>
                            </View>

                            {cartItems.map((item, index) => (
                                <View
                                    key={item.id}
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "center",
                                        paddingBottom: 15,
                                        marginBottom: 15,
                                        borderBottomWidth:
                                            index === cartItems.length - 1
                                                ? 0
                                                : 1,
                                        borderBottomColor: COLORS.border,
                                    }}
                                >
                                    {item.image ? (
                                        <Image
                                            source={{ uri: item.image }}
                                            style={{
                                                width: 68,
                                                height: 72,
                                                borderRadius: 14,
                                                backgroundColor: COLORS.surface,
                                            }}
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <View
                                            style={{
                                                width: 68,
                                                height: 72,
                                                alignItems: "center",
                                                justifyContent: "center",
                                                borderRadius: 14,
                                                backgroundColor: COLORS.surface,
                                                borderWidth: 1,
                                                borderColor: COLORS.border,
                                            }}
                                        >
                                            <Ionicons
                                                name="fast-food-outline"
                                                size={25}
                                                color={COLORS.gold}
                                            />
                                        </View>
                                    )}

                                    <View
                                        style={{
                                            flex: 1,
                                            marginLeft: 11,
                                            marginRight: 7,
                                        }}
                                    >
                                        <Text
                                            numberOfLines={2}
                                            style={{
                                                color: COLORS.cream,
                                                fontSize: 12,
                                                lineHeight: 17,
                                                fontWeight: "800",
                                            }}
                                        >
                                            {item.name}
                                        </Text>

                                        <Text
                                            style={{
                                                marginTop: 4,
                                                color: COLORS.muted,
                                                fontSize: 10,
                                            }}
                                        >
                                            Rs. {formatAmount(item.price)} each
                                        </Text>

                                        <View
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                marginTop: 9,
                                                gap: 9,
                                            }}
                                        >
                                            <TouchableOpacity
                                                onPress={() =>
                                                    updateQuantity(item.id, -1)
                                                }
                                                activeOpacity={0.7}
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    borderRadius: 9,
                                                    borderWidth: 1,
                                                    borderColor: COLORS.border,
                                                    backgroundColor:
                                                        COLORS.surface,
                                                }}
                                            >
                                                <Ionicons
                                                    name="remove"
                                                    size={15}
                                                    color={COLORS.cream}
                                                />
                                            </TouchableOpacity>

                                            <Text
                                                style={{
                                                    minWidth: 15,
                                                    textAlign: "center",
                                                    color: COLORS.cream,
                                                    fontSize: 12,
                                                    fontWeight: "900",
                                                }}
                                            >
                                                {item.quantity}
                                            </Text>

                                            <TouchableOpacity
                                                onPress={() =>
                                                    updateQuantity(item.id, 1)
                                                }
                                                activeOpacity={0.7}
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    borderRadius: 9,
                                                    backgroundColor: COLORS.red,
                                                }}
                                            >
                                                <Ionicons
                                                    name="add"
                                                    size={15}
                                                    color={COLORS.cream}
                                                />
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                onPress={() =>
                                                    removeFromCart(item.id)
                                                }
                                                activeOpacity={0.7}
                                                style={{ padding: 5 }}
                                            >
                                                <Ionicons
                                                    name="trash-outline"
                                                    size={16}
                                                    color={COLORS.danger}
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <Text
                                        style={{
                                            color: COLORS.gold,
                                            fontSize: 11,
                                            fontWeight: "900",
                                        }}
                                    >
                                        Rs.{" "}
                                        {formatAmount(
                                            item.price * item.quantity
                                        )}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {/* Delivery Address */}
                        <View
                            style={{
                                marginBottom: 18,
                                padding: 16,
                                borderRadius: 22,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                                backgroundColor: COLORS.card,
                            }}
                        >
                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 10,
                                    marginBottom: 15,
                                }}
                            >
                                <View
                                    style={{
                                        width: 37,
                                        height: 37,
                                        alignItems: "center",
                                        justifyContent: "center",
                                        borderRadius: 12,
                                        backgroundColor: COLORS.surface,
                                    }}
                                >
                                    <Ionicons
                                        name="location-outline"
                                        size={19}
                                        color={COLORS.gold}
                                    />
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text
                                        style={{
                                            color: COLORS.cream,
                                            fontSize: 15,
                                            fontWeight: "900",
                                        }}
                                    >
                                        Delivery Address
                                    </Text>
                                    <Text
                                        style={{
                                            marginTop: 3,
                                            color: COLORS.muted,
                                            fontSize: 10,
                                        }}
                                    >
                                        Where should we deliver your order?
                                    </Text>
                                </View>
                            </View>

                            <TextInput
                                value={deliveryAddress}
                                onChangeText={setDeliveryAddress}
                                placeholder="House number, street, area, city..."
                                placeholderTextColor="#95867B"
                                multiline
                                textAlignVertical="top"
                                style={{
                                    minHeight: 110,
                                    borderRadius: 15,
                                    borderWidth: 1,
                                    borderColor: COLORS.border,
                                    backgroundColor: COLORS.surface,
                                    padding: 14,
                                    color: COLORS.cream,
                                    fontSize: 12,
                                    lineHeight: 20,
                                }}
                            />

                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    marginTop: 10,
                                    gap: 6,
                                }}
                            >
                                <Ionicons
                                    name="information-circle-outline"
                                    size={14}
                                    color={COLORS.gold}
                                />
                                <Text
                                    style={{
                                        flex: 1,
                                        color: COLORS.muted,
                                        fontSize: 10,
                                        lineHeight: 16,
                                    }}
                                >
                                    Include your house number, street, and area
                                    so your order reaches you.
                                </Text>
                            </View>
                        </View>

                        {/* Payment Method */}
                        <View
                            style={{
                                marginBottom: 18,
                                padding: 16,
                                borderRadius: 22,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                                backgroundColor: COLORS.card,
                            }}
                        >
                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 10,
                                    marginBottom: 17,
                                }}
                            >
                                <View
                                    style={{
                                        width: 37,
                                        height: 37,
                                        alignItems: "center",
                                        justifyContent: "center",
                                        borderRadius: 12,
                                        backgroundColor: COLORS.surface,
                                    }}
                                >
                                    <Ionicons
                                        name="wallet-outline"
                                        size={19}
                                        color={COLORS.gold}
                                    />
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text
                                        style={{
                                            color: COLORS.cream,
                                            fontSize: 15,
                                            fontWeight: "900",
                                        }}
                                    >
                                        Payment Method
                                    </Text>
                                    <Text
                                        style={{
                                            marginTop: 3,
                                            color: COLORS.muted,
                                            fontSize: 10,
                                        }}
                                    >
                                        Choose how you want to pay
                                    </Text>
                                </View>
                            </View>

                            {[
                                {
                                    label: "Cash On Delivery",
                                    description: "Pay when your order arrives",
                                    icon: "cash-outline",
                                },
                                {
                                    label: "JazzCash",
                                    description: "Demo wallet payment — no money transferred",
                                    icon: "phone-portrait-outline",
                                },
                                {
                                    label: "EasyPaisa",
                                    description: "Demo wallet payment — no money transferred",
                                    icon: "wallet-outline",
                                },
                            ].map((method) => {
                                const selected =
                                    paymentMethod === method.label;

                                return (
                                    <TouchableOpacity
                                        key={method.label}
                                        onPress={() =>
                                            setPaymentMethod(method.label)
                                        }
                                        activeOpacity={0.8}
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            padding: 14,
                                            marginBottom: 10,
                                            borderRadius: 15,
                                            borderWidth: 1,
                                            borderColor: selected
                                                ? COLORS.gold
                                                : COLORS.border,
                                            backgroundColor: selected
                                                ? "#30271B"
                                                : COLORS.surface,
                                        }}
                                    >
                                        <Ionicons
                                            name={method.icon}
                                            size={23}
                                            color={selected
                                                ? COLORS.gold
                                                : COLORS.muted}
                                        />

                                        <View
                                            style={{
                                                flex: 1,
                                                marginLeft: 12,
                                            }}
                                        >
                                            <Text
                                                style={{
                                                    color: COLORS.cream,
                                                    fontSize: 12,
                                                    fontWeight: "900",
                                                }}
                                            >
                                                {method.label}
                                            </Text>
                                            <Text
                                                style={{
                                                    marginTop: 4,
                                                    color: COLORS.muted,
                                                    fontSize: 10,
                                                }}
                                            >
                                                {method.description}
                                            </Text>
                                        </View>

                                        <Ionicons
                                            name={
                                                selected
                                                    ? "radio-button-on"
                                                    : "radio-button-off"
                                            }
                                            size={21}
                                            color={selected
                                                ? COLORS.gold
                                                : COLORS.muted}
                                        />
                                    </TouchableOpacity>
                                );
                            })}

                            {paymentMethod !== "Cash On Delivery" && (
                                <View
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "flex-start",
                                        gap: 7,
                                        marginTop: 2,
                                        padding: 11,
                                        borderRadius: 12,
                                        backgroundColor: "#342719",
                                        borderWidth: 1,
                                        borderColor: "#725127",
                                    }}
                                >
                                    <Ionicons
                                        name="alert-circle-outline"
                                        size={15}
                                        color={COLORS.gold}
                                    />
                                    <Text
                                        style={{
                                            flex: 1,
                                            color: COLORS.gold,
                                            fontSize: 10,
                                            lineHeight: 16,
                                        }}
                                    >
                                        Demo only. No real money will be transferred.
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Order Summary */}
                        <View
                            style={{
                                marginBottom: 12,
                                padding: 18,
                                borderRadius: 22,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                                backgroundColor: COLORS.card,
                            }}
                        >
                            <Text
                                style={{
                                    marginBottom: 19,
                                    color: COLORS.cream,
                                    fontSize: 16,
                                    fontWeight: "900",
                                }}
                            >
                                Order Summary
                            </Text>

                            <View
                                style={{
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    marginBottom: 15,
                                }}
                            >
                                <Text
                                    style={{
                                        color: COLORS.muted,
                                        fontSize: 12,
                                    }}
                                >
                                    Subtotal
                                </Text>
                                <Text
                                    style={{
                                        color: COLORS.cream,
                                        fontSize: 12,
                                        fontWeight: "800",
                                    }}
                                >
                                    Rs. {formatAmount(subtotal)}
                                </Text>
                            </View>

                            <View
                                style={{
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    marginBottom: 17,
                                    paddingBottom: 16,
                                    borderBottomWidth: 1,
                                    borderBottomColor: COLORS.border,
                                }}
                            >
                                <Text
                                    style={{
                                        color: COLORS.muted,
                                        fontSize: 12,
                                    }}
                                >
                                    Delivery Fee
                                </Text>
                                <Text
                                    style={{
                                        color: COLORS.cream,
                                        fontSize: 12,
                                        fontWeight: "800",
                                    }}
                                >
                                    Rs. {formatAmount(deliveryFee)}
                                </Text>
                            </View>

                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <View>
                                    <Text
                                        style={{
                                            color: COLORS.cream,
                                            fontSize: 14,
                                            fontWeight: "900",
                                        }}
                                    >
                                        Estimated Total
                                    </Text>
                                    <Text
                                        style={{
                                            marginTop: 4,
                                            color: COLORS.muted,
                                            fontSize: 10,
                                        }}
                                    >
                                        Including delivery
                                    </Text>
                                </View>

                                <Text
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 21,
                                        fontWeight: "900",
                                    }}
                                >
                                    Rs. {formatAmount(total)}
                                </Text>
                            </View>

                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "flex-start",
                                    gap: 7,
                                    marginTop: 17,
                                    padding: 11,
                                    borderRadius: 12,
                                    backgroundColor: COLORS.surface,
                                }}
                            >
                                <Ionicons
                                    name="information-circle-outline"
                                    size={15}
                                    color={COLORS.gold}
                                />
                                <Text
                                    style={{
                                        flex: 1,
                                        color: COLORS.muted,
                                        fontSize: 10,
                                        lineHeight: 16,
                                    }}
                                >
                                    The server verifies item prices and includes the delivery fee.
                                </Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={handlePlaceOrder}
                            disabled={placingOrder || cartItems.length === 0}
                            activeOpacity={0.85}
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 9,
                                minHeight: 54,
                                marginTop: 10,
                                borderRadius: 16,
                                backgroundColor: placingOrder
                                    ? "#594343"
                                    : COLORS.red,
                                borderWidth: 1,
                                borderColor: "#A93A3F",
                                opacity:
                                    placingOrder || cartItems.length === 0
                                        ? 0.75
                                        : 1,
                            }}
                        >
                            {placingOrder ? (
                                <ActivityIndicator color={COLORS.cream} />
                            ) : (
                                <>
                                    <Ionicons
                                        name="checkmark-circle-outline"
                                        size={19}
                                        color={COLORS.cream}
                                    />
                                    <Text
                                        style={{
                                            color: COLORS.cream,
                                            fontSize: 13,
                                            fontWeight: "900",
                                        }}
                                    >
                                        {paymentMethod === "Cash On Delivery" ? "Place Order" : "Simulate Payment & Order"}
                                    </Text>
                                    <Ionicons
                                        name="arrow-forward"
                                        size={16}
                                        color={COLORS.gold}
                                    />
                                </>
                            )}
                        </TouchableOpacity>

                        <Text
                            style={{
                                marginTop: 12,
                                marginBottom: 8,
                                color: COLORS.muted,
                                fontSize: 10,
                                textAlign: "center",
                                lineHeight: 16,
                            }}
                        >
                            Please check your delivery address before confirming
                            your order.
                        </Text>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default Checkout;
