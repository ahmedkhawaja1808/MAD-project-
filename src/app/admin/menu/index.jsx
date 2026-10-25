
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../../components/Navbar";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    surfaceLight: "#302421",
    red: "#8B1E24",
    redLight: "#401D1D",
    gold: "#D4A853",
    goldLight: "#3B2E1B",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    green: "#76C893",
    greenLight: "#1E3328",
};

const MenuManagement = () => {
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [errorMessage, setErrorMessage] = useState("");

    const apiUrl =
        process.env.EXPO_PUBLIC_GET_MENU_URL ||
        process.env.EXPO_PUBLIC_MENU_URL;

    const fetchMenuItems = useCallback(
        async (isRefresh = false) => {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setErrorMessage("");

            if (!apiUrl) {
                setErrorMessage(
                    "Menu API URL is missing. Check your .env configuration."
                );
                setLoading(false);
                setRefreshing(false);
                return;
            }

            try {
                const response = await axios.get(apiUrl, {
                    headers: { Accept: "application/json" },
                    withCredentials: true,
                });

                const data = response.data;
                let items = [];

                if (Array.isArray(data)) {
                    items = data;
                } else if (Array.isArray(data?.data)) {
                    items = data.data;
                } else if (Array.isArray(data?.menu)) {
                    items = data.menu;
                } else if (Array.isArray(data?.items)) {
                    items = data.items;
                } else if (data && typeof data === "object") {
                    items = Object.values(data).find(Array.isArray) || [];
                }

                setMenuItems(items);
            } catch (error) {
                console.error(
                    "Menu fetch failed:",
                    error.response?.data || error.message
                );

                setErrorMessage(
                    error.response?.data?.message ||
                        error.response?.data?.error ||
                        "Unable to load menu items. Please try again."
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [apiUrl]
    );

    useEffect(() => {
        fetchMenuItems();
    }, [fetchMenuItems]);

    const categories = useMemo(() => {
        const uniqueCategories = menuItems
            .map((item) => item.category || "General")
            .filter(Boolean);

        return ["All", ...new Set(uniqueCategories)];
    }, [menuItems]);

    const filteredItems = useMemo(() => {
        const query = search.trim().toLowerCase();

        return menuItems.filter((item) => {
            const name = String(
                item.name || item.title || ""
            ).toLowerCase();

            const description = String(
                item.description || ""
            ).toLowerCase();

            const category = item.category || "General";

            const matchesSearch =
                !query ||
                name.includes(query) ||
                description.includes(query) ||
                String(category).toLowerCase().includes(query);

            const matchesCategory =
                selectedCategory === "All" ||
                category === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [menuItems, search, selectedCategory]);

    const availableCount = menuItems.filter(
        (item) => item.isAvailable !== false
    ).length;

    const unavailableCount = menuItems.length - availableCount;

    const openItem = (item) => {
        const itemId = item._id || item.id;

        if (!itemId) {
            setErrorMessage("This menu item has no valid ID.");
            return;
        }

        router.push(`/admin/menu/${itemId}`);
    };

    const renderMenuItem = ({ item }) => {
        const imageUrl =
            item.image?.url ||
            (typeof item.image === "string" ? item.image : null);

        const available = item.isAvailable !== false;

        return (
            <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => openItem(item)}
                style={styles.menuCard}
            >
                <View style={styles.cardContent}>
                    <View style={styles.imageContainer}>
                        {imageUrl ? (
                            <Image
                                source={{ uri: imageUrl }}
                                style={styles.foodImage}
                                resizeMode="cover"
                            />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <Ionicons
                                    name="fast-food-outline"
                                    size={34}
                                    color={COLORS.gold}
                                />
                                <Text style={styles.noImageText}>
                                    No image
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.itemInfo}>
                        <View style={styles.itemTitleRow}>
                            <Text
                                numberOfLines={2}
                                style={styles.itemName}
                            >
                                {item.name || item.title || "Unnamed Item"}
                            </Text>
                            <Ionicons
                                name="chevron-forward"
                                size={18}
                                color={COLORS.gold}
                            />
                        </View>

                        <Text
                            numberOfLines={2}
                            style={styles.itemDescription}
                        >
                            {item.description ||
                                "No description available."}
                        </Text>

                        <View style={styles.badgeRow}>
                            <View style={styles.categoryBadge}>
                                <Text
                                    numberOfLines={1}
                                    style={styles.categoryText}
                                >
                                    {item.category || "General"}
                                </Text>
                            </View>

                            <View
                                style={[
                                    styles.availabilityBadge,
                                    {
                                        backgroundColor: available
                                            ? COLORS.greenLight
                                            : COLORS.redLight,
                                    },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.statusDot,
                                        {
                                            backgroundColor: available
                                                ? COLORS.green
                                                : "#E87979",
                                        },
                                    ]}
                                />
                                <Text
                                    style={[
                                        styles.availabilityText,
                                        {
                                            color: available
                                                ? COLORS.green
                                                : "#E87979",
                                        },
                                    ]}
                                >
                                    {available ? "AVAILABLE" : "OFFLINE"}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <View style={styles.editLabel}>
                        <Ionicons
                            name="create-outline"
                            size={16}
                            color={COLORS.gold}
                        />
                        <Text style={styles.editLabelText}>
                            Edit item details
                        </Text>
                    </View>

                    <Text style={styles.priceText}>
                        Rs. {item.price ?? 0}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    const StatCard = ({ icon, label, value, accent, background }) => (
        <View style={styles.statCard}>
            <View
                style={[
                    styles.statIconContainer,
                    { backgroundColor: background },
                ]}
            >
                <Ionicons name={icon} size={19} color={accent} />
            </View>

            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );

    const renderHeader = () => (
        <View>
            <View style={styles.pageHeader}>
                <View style={styles.headerCopy}>
                    <View style={styles.workspaceBadge}>
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={13}
                            color={COLORS.gold}
                        />
                        <Text style={styles.workspaceBadgeText}>
                            ADMIN WORKSPACE
                        </Text>
                    </View>

                    <Text style={styles.pageTitle}>
                        Menu Management
                    </Text>

                    <Text style={styles.pageSubtitle}>
                        Your menu, organized in one place.
                    </Text>
                </View>

                <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => router.push("/admin/menu/add")}
                    style={styles.addButton}
                >
                    <Ionicons
                        name="add"
                        size={28}
                        color={COLORS.cream}
                    />
                    <Text style={styles.addButtonText}>Add Item</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.statsRow}>
                <StatCard
                    icon="restaurant-outline"
                    label="Total items"
                    value={menuItems.length}
                    accent={COLORS.gold}
                    background={COLORS.goldLight}
                />

                <StatCard
                    icon="checkmark-circle-outline"
                    label="Available"
                    value={availableCount}
                    accent={COLORS.green}
                    background={COLORS.greenLight}
                />

                <StatCard
                    icon="eye-off-outline"
                    label="Unavailable"
                    value={unavailableCount}
                    accent="#E87979"
                    background={COLORS.redLight}
                />
            </View>

            <View style={styles.searchContainer}>
                <Ionicons
                    name="search-outline"
                    size={20}
                    color={COLORS.gold}
                />

                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search food, description..."
                    placeholderTextColor="#95877C"
                    style={styles.searchInput}
                    returnKeyType="search"
                    accessibilityLabel="Search menu items"
                />

                {search.length > 0 && (
                    <TouchableOpacity
                        onPress={() => setSearch("")}
                        accessibilityLabel="Clear search"
                    >
                        <Ionicons
                            name="close-circle"
                            size={20}
                            color={COLORS.muted}
                        />
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.sectionHeadingRow}>
                <Text style={styles.sectionHeading}>Categories</Text>
                <Text style={styles.sectionHint}>Filter your menu</Text>
            </View>

            <FlatList
                horizontal
                data={categories}
                keyExtractor={(category) => category}
                showsHorizontalScrollIndicator={false}
                style={styles.categoriesList}
                renderItem={({ item: category }) => {
                    const selected = selectedCategory === category;

                    return (
                        <TouchableOpacity
                            onPress={() => setSelectedCategory(category)}
                            activeOpacity={0.82}
                            style={[
                                styles.categoryChip,
                                selected && styles.categoryChipSelected,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.categoryChipText,
                                    selected &&
                                        styles.categoryChipTextSelected,
                                ]}
                            >
                                {category}
                            </Text>
                        </TouchableOpacity>
                    );
                }}
            />

            <View style={styles.menuHeadingRow}>
                <View>
                    <Text style={styles.menuHeading}>Your Menu</Text>
                    <Text style={styles.menuSubheading}>
                        Manage your restaurant items
                    </Text>
                </View>

                <View style={styles.itemCountBadge}>
                    <Text style={styles.itemCountText}>
                        {filteredItems.length}{" "}
                        {filteredItems.length === 1 ? "ITEM" : "ITEMS"}
                    </Text>
                </View>
            </View>

            {errorMessage !== "" && (
                <View style={styles.errorCard}>
                    <View style={styles.errorContent}>
                        <Ionicons
                            name="alert-circle-outline"
                            size={21}
                            color="#E87979"
                        />
                        <Text style={styles.errorText}>
                            {errorMessage}
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={() => fetchMenuItems()}
                        style={styles.retryButton}
                    >
                        <Text style={styles.retryButtonText}>
                            Try Again
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {loading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={COLORS.gold}
                    />
                    <Text style={styles.loadingText}>
                        Loading your menu...
                    </Text>
                </View>
            )}
        </View>
    );

    const renderEmpty = () => {
        if (loading || errorMessage) return null;

        return (
            <View style={styles.emptyCard}>
                <View style={styles.emptyIconContainer}>
                    <Ionicons
                        name={
                            search
                                ? "search-outline"
                                : "restaurant-outline"
                        }
                        size={32}
                        color={COLORS.gold}
                    />
                </View>

                <Text style={styles.emptyTitle}>
                    {menuItems.length === 0
                        ? "Your menu is empty"
                        : "No matching items"}
                </Text>

                <Text style={styles.emptyDescription}>
                    {menuItems.length === 0
                        ? "Add your first food item to start building your restaurant menu."
                        : "Try a different search or choose another category."}
                </Text>

                {menuItems.length === 0 && (
                    <TouchableOpacity
                        onPress={() => router.push("/admin/menu/add")}
                        activeOpacity={0.85}
                        style={styles.createButton}
                    >
                        <Ionicons
                            name="add"
                            size={19}
                            color={COLORS.cream}
                        />
                        <Text style={styles.createButtonText}>
                            Create First Item
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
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
                translucent={false}
            />

            <View style={styles.navbarContainer}>
                <Navbar />
            </View>

            <FlatList
                data={loading ? [] : filteredItems}
                keyExtractor={(item, index) =>
                    String(item._id || item.id || index)
                }
                renderItem={renderMenuItem}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchMenuItems(true)}
                        tintColor={COLORS.gold}
                        colors={[COLORS.gold]}
                        progressBackgroundColor={COLORS.surface}
                    />
                }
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
        backgroundColor: COLORS.background,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    listContent: {
        paddingHorizontal: 18,
        paddingTop: 22,
        paddingBottom: 35,
        flexGrow: 1,
    },
    pageHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 23,
    },
    headerCopy: {
        flex: 1,
        paddingRight: 10,
    },
    workspaceBadge: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.goldLight,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginBottom: 12,
    },
    workspaceBadgeText: {
        marginLeft: 6,
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 1.2,
    },
    pageTitle: {
        color: COLORS.cream,
        fontSize: 26,
        fontWeight: "900",
        letterSpacing: -0.6,
    },
    pageSubtitle: {
        marginTop: 6,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 18,
    },
    addButton: {
        alignItems: "center",
        justifyContent: "center",
        width: 76,
        height: 76,
        borderRadius: 21,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A94343",
    },
    addButtonText: {
        marginTop: 2,
        color: COLORS.cream,
        fontSize: 10,
        fontWeight: "800",
    },
    statsRow: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 23,
    },
    statCard: {
        flex: 1,
        minWidth: 0,
        padding: 12,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    statIconContainer: {
        width: 35,
        height: 35,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    statValue: {
        color: COLORS.cream,
        fontSize: 23,
        fontWeight: "900",
    },
    statLabel: {
        marginTop: 4,
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: "600",
    },
    searchContainer: {
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
        marginBottom: 23,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    searchInput: {
        flex: 1,
        marginLeft: 11,
        color: COLORS.cream,
        fontSize: 13,
        paddingVertical: 0,
    },
    sectionHeadingRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    sectionHeading: {
        color: COLORS.cream,
        fontSize: 16,
        fontWeight: "800",
    },
    sectionHint: {
        color: COLORS.muted,
        fontSize: 11,
    },
    categoriesList: {
        marginBottom: 25,
    },
    categoryChip: {
        marginRight: 9,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        paddingHorizontal: 17,
        paddingVertical: 11,
    },
    categoryChipSelected: {
        borderColor: COLORS.gold,
        backgroundColor: COLORS.red,
    },
    categoryChipText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "800",
    },
    categoryChipTextSelected: {
        color: COLORS.cream,
    },
    menuHeadingRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 14,
    },
    menuHeading: {
        color: COLORS.cream,
        fontSize: 19,
        fontWeight: "900",
    },
    menuSubheading: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 4,
    },
    itemCountBadge: {
        borderRadius: 10,
        paddingHorizontal: 11,
        paddingVertical: 7,
        backgroundColor: COLORS.goldLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    itemCountText: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "900",
    },
    errorCard: {
        marginBottom: 18,
        padding: 15,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#713333",
        backgroundColor: COLORS.redLight,
    },
    errorContent: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    errorText: {
        flex: 1,
        marginLeft: 9,
        color: "#F3CACA",
        fontSize: 12,
        lineHeight: 18,
    },
    retryButton: {
        alignSelf: "flex-start",
        marginTop: 12,
        borderRadius: 10,
        backgroundColor: COLORS.red,
        paddingHorizontal: 14,
        paddingVertical: 9,
    },
    retryButtonText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
    },
    loadingContainer: {
        alignItems: "center",
        paddingVertical: 35,
    },
    loadingText: {
        marginTop: 12,
        color: COLORS.muted,
        fontSize: 12,
    },
    menuCard: {
        marginBottom: 14,
        overflow: "hidden",
        borderRadius: 21,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    cardContent: {
        padding: 12,
        flexDirection: "row",
    },
    imageContainer: {
        width: 108,
        height: 122,
        overflow: "hidden",
        borderRadius: 16,
        backgroundColor: COLORS.surfaceLight,
    },
    foodImage: {
        width: "100%",
        height: "100%",
    },
    imagePlaceholder: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    noImageText: {
        marginTop: 7,
        color: COLORS.muted,
        fontSize: 10,
    },
    itemInfo: {
        flex: 1,
        marginLeft: 13,
        justifyContent: "space-between",
        paddingVertical: 3,
    },
    itemTitleRow: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    itemName: {
        flex: 1,
        paddingRight: 5,
        color: COLORS.cream,
        fontSize: 15,
        fontWeight: "800",
        lineHeight: 21,
    },
    itemDescription: {
        marginTop: 6,
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 17,
    },
    badgeRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        marginTop: 10,
        gap: 6,
    },
    categoryBadge: {
        backgroundColor: COLORS.goldLight,
        borderRadius: 8,
        paddingHorizontal: 9,
        paddingVertical: 6,
        maxWidth: "100%",
    },
    categoryText: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
    },
    availabilityBadge: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 6,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 5,
    },
    availabilityText: {
        fontSize: 9,
        fontWeight: "900",
    },
    cardFooter: {
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingHorizontal: 15,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#201715",
    },
    editLabel: {
        flexDirection: "row",
        alignItems: "center",
    },
    editLabelText: {
        marginLeft: 6,
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "600",
    },
    priceText: {
        color: COLORS.gold,
        fontSize: 15,
        fontWeight: "900",
    },
    emptyCard: {
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 35,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    emptyIconContainer: {
        width: 70,
        height: 70,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 22,
        backgroundColor: COLORS.goldLight,
        marginBottom: 17,
    },
    emptyTitle: {
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "900",
        textAlign: "center",
    },
    emptyDescription: {
        marginTop: 8,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
        textAlign: "center",
    },
    createButton: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 20,
        borderRadius: 13,
        backgroundColor: COLORS.red,
        paddingHorizontal: 18,
        paddingVertical: 13,
    },
    createButtonText: {
        marginLeft: 7,
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
});

export default MenuManagement;
