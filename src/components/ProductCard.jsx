
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useCart } from "../context/CartContext";
import Toast from "./Toast";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    surfaceLight: "#302421",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    unavailable: "#443B37",
};

const ProductList = ({
    onAddToCart,
    onPressItem,
    title = "Hot Menu",
    selectedCategory = "All",
    searchQuery = "",
}) => {
    const router = useRouter();
    const { addToCart } = useCart();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [toast, setToast] = useState({
        visible: false,
        message: "",
        type: "success",
    });

    const apiUrl = (
        process.env.EXPO_PUBLIC_MENU_URL ||
        process.env.EXPO_PUBLIC_GET_MENU_URL ||
        ""
    ).trim();

    const fetchProducts = useCallback(async () => {
        if (!apiUrl) {
            setError("API URL is missing from environment variables.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response = await axios.get(apiUrl, {
                headers: { Accept: "application/json" },
                withCredentials: true,
            });

            const data = response.data;
            let itemsList = [];

            if (Array.isArray(data)) {
                itemsList = data;
            } else if (Array.isArray(data?.data)) {
                itemsList = data.data;
            } else if (Array.isArray(data?.menu)) {
                itemsList = data.menu;
            } else if (Array.isArray(data?.items)) {
                itemsList = data.items;
            } else if (data && typeof data === "object") {
                const foundArray = Object.values(data).find((value) =>
                    Array.isArray(value)
                );

                if (foundArray) {
                    itemsList = foundArray;
                }
            }

            setProducts(itemsList);
        } catch (err) {
            console.error("Error fetching menu items:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Failed to load products."
            );
        } finally {
            setLoading(false);
        }
    }, [apiUrl]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const normalize = (value) =>
        String(value || "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");

    const category = normalize(selectedCategory);
    const query = normalize(searchQuery);

    const filteredProducts = products.filter((item) => {
        const matchesCategory =
            !category ||
            category === "all" ||
            normalize(item.category) === category;

        const searchableText = normalize(
            `${item.name || ""} ${item.category || ""} ${item.description || ""}`
        );

        const matchesSearch = !query || searchableText.includes(query);

        return matchesCategory && matchesSearch;
    });

    const getProductParams = (item) => ({
        id: String(item._id || item.id || ""),
        name: item.name || "",
        price: String(item.price ?? 0),
        imageUrl:
            item.image?.url ||
            (typeof item.image === "string" ? item.image : ""),
    });

    const handlePress = (item) => {
        if (typeof onPressItem === "function") {
            onPressItem(item);
            return;
        }

        router.push({
            pathname: "/details",
            params: getProductParams(item),
        });
    };

    const handleAddToCart = (item) => {
        if (item.isAvailable === false) {
            return;
        }

        addToCart(item);

        if (typeof onAddToCart === "function") {
            onAddToCart(item);
        }
    };

    const handleOrderNow = (item) => {
        if (item.isAvailable === false) {
            return;
        }

        const params = getProductParams(item);

        setToast({
            visible: true,
            message: `${item.name || "Product"} selected for ordering`,
            type: "success",
        });

        setTimeout(() => {
            setToast({
                visible: false,
                message: "",
                type: "success",
            });

            router.push({
                pathname: "/ordernow/[id]",
                params,
            });
        }, 1000);
    };

    if (loading) {
        return (
            <View
                style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    paddingVertical: 28,
                    backgroundColor: COLORS.background,
                }}
            >
                <ActivityIndicator size="large" color={COLORS.gold} />
                <Text
                    style={{
                        marginTop: 12,
                        fontSize: 12,
                        fontWeight: "600",
                        color: COLORS.muted,
                    }}
                >
                    Preparing your menu...
                </Text>
            </View>
        );
    }

    if (error) {
        return (
            <View
                style={{
                    marginHorizontal: 20,
                    marginVertical: 10,
                    padding: 24,
                    alignItems: "center",
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    backgroundColor: COLORS.surface,
                }}
            >
                <Ionicons
                    name="alert-circle-outline"
                    size={36}
                    color={COLORS.gold}
                />

                <Text
                    style={{
                        marginTop: 12,
                        color: COLORS.cream,
                        fontSize: 13,
                        fontWeight: "700",
                        textAlign: "center",
                    }}
                >
                    Unable to load the menu
                </Text>

                <Text
                    style={{
                        marginTop: 6,
                        color: COLORS.muted,
                        fontSize: 12,
                        textAlign: "center",
                        lineHeight: 18,
                    }}
                >
                    {error}
                </Text>

                <TouchableOpacity
                    onPress={fetchProducts}
                    activeOpacity={0.8}
                    style={{
                        marginTop: 18,
                        paddingHorizontal: 24,
                        paddingVertical: 12,
                        borderRadius: 9,
                        backgroundColor: COLORS.red,
                        borderWidth: 1,
                        borderColor: COLORS.gold,
                    }}
                >
                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 12,
                            fontWeight: "800",
                        }}
                    >
                        Try Again
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    const renderProductItem = ({ item }) => {
        const imageUrl =
            item.image?.url ||
            (typeof item.image === "string" ? item.image : "");

        const itemName = item.name || "Untitled Dish";
        const itemPrice = item.price ?? 0;
        const isAvailable = item.isAvailable !== false;

        return (
            <View
                style={{
                    width: "48.3%",
                    marginBottom: 18,
                }}
            >
                <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={() => handlePress(item)}
                    style={{
                        overflow: "hidden",
                        borderRadius: 15,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                        backgroundColor: COLORS.surface,
                    }}
                >
                    {/* Food image */}
                    <View
                        style={{
                            height: 145,
                            width: "100%",
                            backgroundColor: COLORS.surfaceLight,
                        }}
                    >
                        {imageUrl ? (
                            <Image
                                source={{ uri: imageUrl }}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                }}
                                resizeMode="cover"
                            />
                        ) : (
                            <View
                                style={{
                                    flex: 1,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: COLORS.surfaceLight,
                                }}
                            >
                                <Ionicons
                                    name="fast-food-outline"
                                    size={36}
                                    color={COLORS.gold}
                                />
                                <Text
                                    style={{
                                        marginTop: 7,
                                        fontSize: 10,
                                        color: COLORS.muted,
                                    }}
                                >
                                    Food image unavailable
                                </Text>
                            </View>
                        )}

                        {/* Availability label */}
                        <View
                            style={{
                                position: "absolute",
                                top: 9,
                                left: 9,
                                paddingHorizontal: 8,
                                paddingVertical: 5,
                                borderRadius: 5,
                                backgroundColor: isAvailable
                                    ? "rgba(23,19,19,0.88)"
                                    : "rgba(40,35,33,0.92)",
                                borderWidth: 1,
                                borderColor: isAvailable
                                    ? COLORS.gold
                                    : COLORS.border,
                            }}
                        >
                            <Text
                                style={{
                                    color: isAvailable
                                        ? COLORS.gold
                                        : COLORS.muted,
                                    fontSize: 9,
                                    fontWeight: "800",
                                    letterSpacing: 0.4,
                                }}
                            >
                                {isAvailable ? "AVAILABLE" : "SOLD OUT"}
                            </Text>
                        </View>
                    </View>

                    {/* Product details */}
                    <View
                        style={{
                            paddingHorizontal: 11,
                            paddingTop: 12,
                            paddingBottom: 14,
                            backgroundColor: COLORS.surface,
                        }}
                    >
                        <Text
                            numberOfLines={1}
                            style={{
                                color: COLORS.cream,
                                fontSize: 13,
                                fontWeight: "800",
                            }}
                        >
                            {itemName}
                        </Text>

                        {!!item.category && (
                            <Text
                                numberOfLines={1}
                                style={{
                                    marginTop: 5,
                                    color: COLORS.muted,
                                    fontSize: 10,
                                }}
                            >
                                {item.category}
                            </Text>
                        )}

                        <View
                            style={{
                                marginTop: 12,
                                paddingTop: 10,
                                borderTopWidth: 1,
                                borderTopColor: COLORS.border,
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        color: COLORS.muted,
                                        fontSize: 9,
                                        fontWeight: "600",
                                    }}
                                >
                                    PRICE
                                </Text>

                                <Text
                                    numberOfLines={1}
                                    style={{
                                        marginTop: 3,
                                        color: COLORS.gold,
                                        fontSize: 15,
                                        fontWeight: "900",
                                    }}
                                >
                                    Rs. {itemPrice}
                                </Text>
                            </View>

                            <Ionicons
                                name="arrow-up-right"
                                size={20}
                                color="#D4A853"
                            />
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Order action */}
                <TouchableOpacity
                    onPress={() => handleOrderNow(item)}
                    disabled={!isAvailable}
                    activeOpacity={0.82}
                    style={{
                        marginTop: 9,
                        minHeight: 42,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 9,
                        borderWidth: 1,
                        borderColor: isAvailable
                            ? COLORS.gold
                            : COLORS.border,
                        backgroundColor: isAvailable
                            ? COLORS.red
                            : COLORS.unavailable,
                        opacity: isAvailable ? 1 : 0.8,
                    }}
                >
                    <Ionicons
                        name={isAvailable ? "flame-outline" : "ban-outline"}
                        size={15}
                        color={isAvailable ? COLORS.cream : COLORS.muted}
                    />

                    <Text
                        style={{
                            marginLeft: 7,
                            color: isAvailable ? COLORS.cream : COLORS.muted,
                            fontSize: 11,
                            fontWeight: "800",
                            letterSpacing: 0.2,
                        }}
                    >
                        {isAvailable ? "Order Now" : "Unavailable"}
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View
            style={{
                margin: 0,
                paddingHorizontal: 20,
                paddingTop: 0,
                paddingBottom: 4,
                backgroundColor: COLORS.background,
            }}
        >
            <Toast
                visible={toast.visible}
                type={toast.type}
                message={toast.message}
                onHide={() =>
                    setToast((current) => ({
                        ...current,
                        visible: false,
                    }))
                }
            />

            {title ? (
                <View
                    style={{
                        marginBottom: 17,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        backgroundColor: COLORS.background,
                    }}
                >
                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                        }}
                    >
                        <View
                            style={{
                                width: 4,
                                height: 31,
                                borderRadius: 3,
                                backgroundColor: COLORS.gold,
                                marginRight: 11,
                            }}
                        />

                        <View>
                            <Text
                                style={{
                                    color: COLORS.gold,
                                    fontSize: 9,
                                    fontWeight: "900",
                                    letterSpacing: 1.6,
                                }}
                            >
                                DESI GRILL FAVOURITES
                            </Text>

                            <Text
                                style={{
                                    marginTop: 3,
                                    color: COLORS.cream,
                                    fontSize: 19,
                                    fontWeight: "900",
                                }}
                            >
                                {title}
                            </Text>
                        </View>
                    </View>

                    <View
                        style={{
                            width: 38,
                            height: 38,
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 12,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                            backgroundColor: COLORS.surface,
                        }}
                    >
                        <Ionicons
                            name="flame"
                            size={20}
                            color={COLORS.red}
                        />
                    </View>
                </View>
            ) : null}

            {filteredProducts.length === 0 ? (
                <View
                    style={{
                        marginVertical: 8,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 16,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                        backgroundColor: COLORS.surface,
                        padding: 26,
                    }}
                >
                    <View
                        style={{
                            width: 58,
                            height: 58,
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 16,
                            backgroundColor: COLORS.surfaceLight,
                        }}
                    >
                        <Ionicons
                            name="restaurant-outline"
                            size={28}
                            color={COLORS.gold}
                        />
                    </View>

                    <Text
                        style={{
                            marginTop: 15,
                            color: COLORS.cream,
                            fontSize: 14,
                            fontWeight: "800",
                        }}
                    >
                        No Menu Items Found
                    </Text>

                    <Text
                        style={{
                            marginTop: 6,
                            color: COLORS.muted,
                            fontSize: 12,
                            textAlign: "center",
                            lineHeight: 18,
                        }}
                    >
                        {query
                            ? `No products match "${searchQuery}".`
                            : category !== "all"
                                ? `No items found in category "${selectedCategory}".`
                                : "Please check back later."}
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filteredProducts}
                    renderItem={renderProductItem}
                    keyExtractor={(item, index) =>
                        String(item._id || item.id || index)
                    }
                    numColumns={2}
                    columnWrapperStyle={{
                        justifyContent: "space-between",
                    }}
                    scrollEnabled={false}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        margin: 0,
                        padding: 0,
                        backgroundColor: COLORS.background,
                    }}
                />
            )}
        </View>
    );
};

ProductList.displayName = "ProductList";

export default ProductList;
