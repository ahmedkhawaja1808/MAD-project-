
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    card: "#211A18",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
};

const Bucket = () => {
    const router = useRouter();
    const { isAuthenticated } = useAuth();

    const {
        cartItems,
        isCartLoaded,
        updateQuantity,
        removeFromCart,
        subtotal,
    } = useCart();

    const [checkingOut, setCheckingOut] = useState(false);

    const deliveryFee = subtotal > 0 ? 150 : 0;
    const total = subtotal + deliveryFee;

    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-PK");

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            Alert.alert(
                "Empty Bucket",
                "Please add products before checkout."
            );
            return;
        }

        if (!isAuthenticated) {
            router.push({
                pathname: "/signin",
                params: { redirect: "/(tabs)/checkout" },
            });
            return;
        }

        router.push("/(tabs)/checkout");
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

    if (cartItems.length === 0) {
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

                <View
                    style={{
                        flex: 1,
                        alignItems: "center",
                        justifyContent: "center",
                        paddingHorizontal: 28,
                    }}
                >
                    <View
                        style={{
                            width: 92,
                            height: 92,
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 28,
                            backgroundColor: COLORS.surface,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                            marginBottom: 23,
                        }}
                    >
                        <Ionicons
                            name="basket-outline"
                            size={42}
                            color={COLORS.gold}
                        />
                    </View>

                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 21,
                            fontWeight: "900",
                            textAlign: "center",
                        }}
                    >
                        Your bucket is empty
                    </Text>

                    <Text
                        style={{
                            marginTop: 10,
                            color: COLORS.muted,
                            fontSize: 12,
                            lineHeight: 20,
                            textAlign: "center",
                            maxWidth: 300,
                        }}
                    >
                        Your favourite Desi Grill meals are waiting. Explore
                        our menu and add something delicious.
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.push("/(tabs)")}
                        activeOpacity={0.85}
                        style={{
                            marginTop: 25,
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: COLORS.red,
                            borderWidth: 1,
                            borderColor: "#A93A3F",
                            borderRadius: 15,
                            paddingHorizontal: 24,
                            paddingVertical: 15,
                            gap: 9,
                        }}
                    >
                        <Ionicons
                            name="restaurant-outline"
                            size={18}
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

            <View
                style={{
                    backgroundColor: COLORS.background,
                    paddingHorizontal: 20,
                    paddingTop: 17,
                    paddingBottom: 18,
                    borderBottomWidth: 1,
                    borderBottomColor: COLORS.border,
                }}
            >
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
                                color: COLORS.cream,
                                fontSize: 25,
                                fontWeight: "900",
                            }}
                        >
                            My Bucket
                        </Text>

                        <Text
                            style={{
                                marginTop: 5,
                                color: COLORS.muted,
                                fontSize: 12,
                            }}
                        >
                            Review your selection before checkout.
                        </Text>
                    </View>

                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 7,
                            backgroundColor: COLORS.surface,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                            borderRadius: 13,
                            paddingHorizontal: 12,
                            paddingVertical: 10,
                        }}
                    >
                        <Ionicons
                            name="basket-outline"
                            size={17}
                            color={COLORS.gold}
                        />
                        <Text
                            style={{
                                color: COLORS.gold,
                                fontSize: 12,
                                fontWeight: "900",
                            }}
                        >
                            {cartItems.length}
                        </Text>
                    </View>
                </View>
            </View>

            <ScrollView
                style={{
                    flex: 1,
                    backgroundColor: COLORS.background,
                }}
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingTop: 18,
                    paddingBottom: 180,
                }}
                showsVerticalScrollIndicator={false}
            >
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        marginBottom: 14,
                        gap: 8,
                    }}
                >
                    <View
                        style={{
                            width: 4,
                            height: 20,
                            borderRadius: 2,
                            backgroundColor: COLORS.gold,
                        }}
                    />
                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 15,
                            fontWeight: "900",
                        }}
                    >
                        Selected Items
                    </Text>
                </View>

                {cartItems.map((item) => (
                    <View
                        key={item.id}
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            marginBottom: 12,
                            padding: 12,
                            borderRadius: 20,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                            backgroundColor: COLORS.card,
                        }}
                    >
                        {item.image ? (
                            <Image
                                source={{ uri: item.image }}
                                style={{
                                    width: 78,
                                    height: 82,
                                    borderRadius: 15,
                                    backgroundColor: COLORS.surface,
                                }}
                                resizeMode="cover"
                            />
                        ) : (
                            <View
                                style={{
                                    width: 78,
                                    height: 82,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: 15,
                                    backgroundColor: COLORS.surface,
                                    borderWidth: 1,
                                    borderColor: COLORS.border,
                                }}
                            >
                                <Ionicons
                                    name="fast-food-outline"
                                    size={29}
                                    color={COLORS.gold}
                                />
                            </View>
                        )}

                        <View
                            style={{
                                flex: 1,
                                marginLeft: 12,
                                marginRight: 7,
                                justifyContent: "center",
                            }}
                        >
                            <Text
                                numberOfLines={2}
                                style={{
                                    color: COLORS.cream,
                                    fontSize: 12,
                                    lineHeight: 18,
                                    fontWeight: "800",
                                }}
                            >
                                {item.name}
                            </Text>

                            <Text
                                style={{
                                    marginTop: 7,
                                    color: COLORS.gold,
                                    fontSize: 14,
                                    fontWeight: "900",
                                }}
                            >
                                Rs.{" "}
                                {formatAmount(item.price * item.quantity)}
                            </Text>

                            <TouchableOpacity
                                onPress={() => removeFromCart(item.id)}
                                activeOpacity={0.7}
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    alignSelf: "flex-start",
                                    gap: 4,
                                    marginTop: 7,
                                    paddingVertical: 3,
                                }}
                            >
                                <Ionicons
                                    name="trash-outline"
                                    size={12}
                                    color="#E78282"
                                />
                                <Text
                                    style={{
                                        color: "#E78282",
                                        fontSize: 10,
                                        fontWeight: "700",
                                    }}
                                >
                                    Remove
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                padding: 4,
                                borderRadius: 13,
                                backgroundColor: COLORS.surface,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                            }}
                        >
                            <TouchableOpacity
                                onPress={() => updateQuantity(item.id, -1)}
                                activeOpacity={0.7}
                                style={{
                                    width: 29,
                                    height: 31,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: 9,
                                    backgroundColor: "#352923",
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
                                    minWidth: 30,
                                    textAlign: "center",
                                    color: COLORS.cream,
                                    fontSize: 12,
                                    fontWeight: "900",
                                }}
                            >
                                {item.quantity}
                            </Text>

                            <TouchableOpacity
                                onPress={() => updateQuantity(item.id, 1)}
                                activeOpacity={0.7}
                                style={{
                                    width: 29,
                                    height: 31,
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
                        </View>
                    </View>
                ))}

                <View
                    style={{
                        marginTop: 10,
                        marginBottom: 20,
                        padding: 18,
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
                            marginBottom: 18,
                            gap: 9,
                        }}
                    >
                        <View
                            style={{
                                width: 35,
                                height: 35,
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: 11,
                                backgroundColor: COLORS.surface,
                            }}
                        >
                            <Ionicons
                                name="receipt-outline"
                                size={18}
                                color={COLORS.gold}
                            />
                        </View>

                        <Text
                            style={{
                                color: COLORS.cream,
                                fontSize: 14,
                                fontWeight: "900",
                            }}
                        >
                            Order Summary
                        </Text>
                    </View>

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
                        <View
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 6,
                            }}
                        >
                            <Ionicons
                                name="bicycle-outline"
                                size={15}
                                color={COLORS.muted}
                            />
                            <Text
                                style={{
                                    color: COLORS.muted,
                                    fontSize: 12,
                                }}
                            >
                                Delivery Fee
                            </Text>
                        </View>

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
                                Total Amount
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
                </View>

                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 7,
                        paddingVertical: 10,
                    }}
                >
                    <Ionicons
                        name="shield-checkmark-outline"
                        size={15}
                        color={COLORS.gold}
                    />
                    <Text
                        style={{
                            color: COLORS.muted,
                            fontSize: 10,
                        }}
                    >
                        Freshly prepared. Carefully delivered.
                    </Text>
                </View>
            </ScrollView>

            <View
                style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    paddingHorizontal: 18,
                    paddingTop: 16,
                    paddingBottom: 20,
                    backgroundColor: COLORS.background,
                    borderTopWidth: 1,
                    borderTopColor: COLORS.border,
                }}
            >
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 12,
                    }}
                >
                    <Text
                        style={{
                            color: COLORS.muted,
                            fontSize: 11,
                            fontWeight: "700",
                        }}
                    >
                        Total payable
                    </Text>

                    <Text
                        style={{
                            color: COLORS.gold,
                            fontSize: 17,
                            fontWeight: "900",
                        }}
                    >
                        Rs. {formatAmount(total)}
                    </Text>
                </View>

                <TouchableOpacity
                    onPress={handleCheckout}
                    disabled={checkingOut}
                    activeOpacity={0.85}
                    style={{
                        width: "100%",
                        minHeight: 53,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 9,
                        borderRadius: 16,
                        backgroundColor: COLORS.red,
                        borderWidth: 1,
                        borderColor: "#A93A3F",
                        opacity: checkingOut ? 0.7 : 1,
                    }}
                >
                    {checkingOut ? (
                        <ActivityIndicator color={COLORS.cream} />
                    ) : (
                        <>
                            <Ionicons
                                name="card-outline"
                                size={19}
                                color={COLORS.cream}
                            />
                            <Text
                                style={{
                                    color: COLORS.cream,
                                    fontSize: 12,
                                    fontWeight: "900",
                                }}
                            >
                                Proceed to Checkout
                            </Text>
                            <Ionicons
                                name="arrow-forward"
                                size={16}
                                color={COLORS.gold}
                            />
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default Bucket;
