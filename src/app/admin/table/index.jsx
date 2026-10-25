
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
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
    redLight: "#3A2020",
    redBorder: "#693236",
    gold: "#D4A853",
    goldLight: "#3A3020",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    green: "#77C995",
    greenLight: "#1F3528",
    white: "#FFFFFF",
};

const TableManagement = () => {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("All");
    const [errorMessage, setErrorMessage] = useState("");

    const apiUrl = process.env.EXPO_PUBLIC_TABLE_URL;

    const fetchTables = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setErrorMessage("");

        if (!apiUrl) {
            setErrorMessage(
                "EXPO_PUBLIC_TABLE_URL is missing in your .env file."
            );
            setLoading(false);
            setRefreshing(false);
            return;
        }

        try {
            const token = await AsyncStorage.getItem("token");

            const response = await axios.get(apiUrl, {
                headers: {
                    Accept: "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                withCredentials: true,
            });

            const data = response.data;
            let fetchedTables = [];

            if (Array.isArray(data)) {
                fetchedTables = data;
            } else if (Array.isArray(data?.data)) {
                fetchedTables = data.data;
            } else if (Array.isArray(data?.tables)) {
                fetchedTables = data.tables;
            } else if (data && typeof data === "object") {
                fetchedTables =
                    Object.values(data).find(Array.isArray) || [];
            }

            setTables(fetchedTables);
        } catch (error) {
            console.error(
                "Error fetching tables:",
                error.response?.data || error.message
            );

            setErrorMessage(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Unable to load tables. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [apiUrl]);

    useEffect(() => {
        fetchTables();
    }, [fetchTables]);

    const availableCount = tables.filter(
        (table) => table.isAvailable !== false
    ).length;

    const reservedCount = tables.length - availableCount;

    const filteredTables = useMemo(() => {
        const query = search.trim().toLowerCase();

        return tables.filter((table) => {
            const number = String(table.tableNumber ?? "");
            const seats = String(table.seats ?? "");
            const isAvailable = table.isAvailable !== false;

            const matchesSearch =
                !query ||
                number.toLowerCase().includes(query) ||
                seats.toLowerCase().includes(query) ||
                `table ${number}`.toLowerCase().includes(query);

            const matchesFilter =
                selectedFilter === "All" ||
                (selectedFilter === "Available" && isAvailable) ||
                (selectedFilter === "Reserved" && !isAvailable);

            return matchesSearch && matchesFilter;
        });
    }, [tables, search, selectedFilter]);

    const openTable = (item) => {
        const tableId = item._id || item.id;

        if (!tableId) {
            setErrorMessage("This table does not have a valid ID.");
            return;
        }

        router.push(`/admin/table/${tableId}`);
    };

    const renderTableItem = ({ item }) => {
        const tableId = item._id || item.id;
        const isAvailable = item.isAvailable !== false;
        const seatCount = Number(item.seats ?? 1);

        return (
            <TouchableOpacity
                key={String(tableId || item.tableNumber || "")}
                onPress={() => openTable(item)}
                activeOpacity={0.82}
                style={styles.tableCard}
            >
                <View style={styles.tableCardContent}>
                    <View
                        style={[
                            styles.tableIcon,
                            {
                                backgroundColor: isAvailable
                                    ? COLORS.goldLight
                                    : COLORS.redLight,
                                borderColor: isAvailable
                                    ? COLORS.border
                                    : COLORS.redBorder,
                            },
                        ]}
                    >
                        <Ionicons
                            name="restaurant-outline"
                            size={27}
                            color={isAvailable ? COLORS.gold : "#E28A83"}
                        />
                    </View>

                    <View style={styles.tableInfo}>
                        <Text style={styles.tableTitle}>
                            Table #{item.tableNumber ?? "N/A"}
                        </Text>

                        <View style={styles.seatsRow}>
                            <Ionicons
                                name="people-outline"
                                size={15}
                                color={COLORS.muted}
                            />
                            <Text style={styles.seatsText}>
                                {seatCount} {seatCount === 1 ? "seat" : "seats"}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.statusColumn}>
                        <View
                            style={[
                                styles.statusBadge,
                                {
                                    backgroundColor: isAvailable
                                        ? COLORS.greenLight
                                        : COLORS.redLight,
                                    borderColor: isAvailable
                                        ? "#355B40"
                                        : COLORS.redBorder,
                                },
                            ]}
                        >
                            <View
                                style={[
                                    styles.statusDot,
                                    {
                                        backgroundColor: isAvailable
                                            ? COLORS.green
                                            : "#E28A83",
                                    },
                                ]}
                            />
                            <Text
                                style={[
                                    styles.statusText,
                                    {
                                        color: isAvailable
                                            ? COLORS.green
                                            : "#E28A83",
                                    },
                                ]}
                            >
                                {isAvailable ? "Available" : "Reserved"}
                            </Text>
                        </View>

                        <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={COLORS.muted}
                            style={styles.chevron}
                        />
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <View style={styles.footerInfo}>
                        <Ionicons
                            name="information-circle-outline"
                            size={14}
                            color={COLORS.muted}
                        />
                        <Text style={styles.footerText}>View table details</Text>
                    </View>

                    <View style={styles.openDetails}>
                        <Text style={styles.openDetailsText}>Open details</Text>
                        <Ionicons
                            name="arrow-forward"
                            size={14}
                            color={COLORS.gold}
                        />
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderHeader = () => (
        <View>
            <View style={styles.headingRow}>
                <View style={styles.headingTextContainer}>
                    <View style={styles.eyebrowRow}>
                        <View style={styles.eyebrowLine} />
                        <Text style={styles.eyebrow}>DESI GRILL • ADMIN</Text>
                    </View>

                    <Text style={styles.pageTitle}>Table Management</Text>
                    <Text style={styles.pageSubtitle}>
                        Manage your restaurant seating
                    </Text>
                </View>

                <TouchableOpacity
                    onPress={() => router.push("/admin/table/add")}
                    activeOpacity={0.85}
                    style={styles.addButton}
                >
                    <Ionicons name="add" size={22} color={COLORS.cream} />
                    <Text style={styles.addButtonText}>Add Table</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.overviewCard}>
                <View style={styles.overviewTopRow}>
                    <View>
                        <Text style={styles.overviewLabel}>TOTAL SEATING</Text>
                        <Text style={styles.overviewNumber}>
                            {tables.length}
                            <Text style={styles.overviewUnit}> tables</Text>
                        </Text>
                    </View>

                    <View style={styles.overviewIcon}>
                        <Ionicons
                            name="grid-outline"
                            size={25}
                            color={COLORS.gold}
                        />
                    </View>
                </View>

                <View style={styles.overviewDivider} />

                <View style={styles.overviewBottomRow}>
                    <View style={styles.overviewStat}>
                        <View
                            style={[
                                styles.statDot,
                                { backgroundColor: COLORS.green },
                            ]}
                        />
                        <View>
                            <Text style={styles.statNumber}>
                                {availableCount}
                            </Text>
                            <Text style={styles.statLabel}>Available</Text>
                        </View>
                    </View>

                    <View style={styles.statSeparator} />

                    <View style={styles.overviewStat}>
                        <View
                            style={[
                                styles.statDot,
                                { backgroundColor: "#E28A83" },
                            ]}
                        />
                        <View>
                            <Text style={styles.statNumber}>
                                {reservedCount}
                            </Text>
                            <Text style={styles.statLabel}>Reserved</Text>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.searchBox}>
                <Ionicons
                    name="search-outline"
                    size={21}
                    color={COLORS.gold}
                />

                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search table number or seats..."
                    placeholderTextColor="#9B8E84"
                    style={styles.searchInput}
                    returnKeyType="search"
                    accessibilityLabel="Search tables"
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

            <View style={styles.filterHeading}>
                <Text style={styles.sectionTitle}>Your Tables</Text>
                <Text style={styles.resultCount}>
                    {filteredTables.length}{" "}
                    {filteredTables.length === 1 ? "table" : "tables"}
                </Text>
            </View>

            <View style={styles.filtersRow}>
                {["All", "Available", "Reserved"].map((filter) => {
                    const selected = selectedFilter === filter;

                    return (
                        <TouchableOpacity
                            key={filter}
                            onPress={() => setSelectedFilter(filter)}
                            activeOpacity={0.8}
                            style={[
                                styles.filterChip,
                                selected && styles.filterChipSelected,
                            ]}
                        >
                            {filter !== "All" && (
                                <View
                                    style={[
                                        styles.filterDot,
                                        {
                                            backgroundColor:
                                                filter === "Available"
                                                    ? COLORS.green
                                                    : "#E28A83",
                                        },
                                    ]}
                                />
                            )}

                            <Text
                                style={[
                                    styles.filterText,
                                    selected && styles.filterTextSelected,
                                ]}
                            >
                                {filter}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {errorMessage !== "" && (
                <View style={styles.errorCard}>
                    <Ionicons
                        name="alert-circle-outline"
                        size={23}
                        color="#E28A83"
                    />

                    <View style={styles.errorContent}>
                        <Text style={styles.errorTitle}>
                            Something went wrong
                        </Text>
                        <Text style={styles.errorText}>{errorMessage}</Text>

                        <TouchableOpacity
                            onPress={() => fetchTables()}
                            style={styles.retryButton}
                        >
                            <Ionicons
                                name="refresh-outline"
                                size={15}
                                color={COLORS.cream}
                            />
                            <Text style={styles.retryText}>Try Again</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {loading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.gold} />
                    <Text style={styles.loadingText}>Loading tables...</Text>
                </View>
            )}
        </View>
    );

    const renderEmpty = () => {
        if (loading || errorMessage) return null;

        return (
            <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                    <Ionicons
                        name={search ? "search-outline" : "grid-outline"}
                        size={31}
                        color={COLORS.gold}
                    />
                </View>

                <Text style={styles.emptyTitle}>
                    {tables.length === 0
                        ? "No tables yet"
                        : "No matching tables"}
                </Text>

                <Text style={styles.emptyText}>
                    {tables.length === 0
                        ? "Create your first table to set up your restaurant seating."
                        : "Try another search or choose a different availability filter."}
                </Text>

                {tables.length === 0 && (
                    <TouchableOpacity
                        onPress={() => router.push("/admin/table/add")}
                        activeOpacity={0.85}
                        style={styles.emptyButton}
                    >
                        <Ionicons
                            name="add-circle-outline"
                            size={19}
                            color={COLORS.cream}
                        />
                        <Text style={styles.emptyButtonText}>
                            Create First Table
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
                data={loading ? [] : filteredTables}
                keyExtractor={(item, index) =>
                    String(item._id || item.id || index)
                }
                renderItem={renderTableItem}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchTables(true)}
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
        backgroundColor: COLORS.surface,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 25,
        paddingBottom: 35,
        flexGrow: 1,
    },
    headingRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 24,
        gap: 10,
    },
    headingTextContainer: {
        flex: 1,
        minWidth: 0,
    },
    eyebrowRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 9,
    },
    eyebrowLine: {
        width: 20,
        height: 3,
        borderRadius: 2,
        backgroundColor: COLORS.gold,
        marginRight: 8,
    },
    eyebrow: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1.3,
    },
    pageTitle: {
        color: COLORS.cream,
        fontSize: 25,
        fontWeight: "900",
        letterSpacing: -0.7,
    },
    pageSubtitle: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 6,
        lineHeight: 18,
    },
    addButton: {
        backgroundColor: COLORS.red,
        borderRadius: 15,
        minWidth: 83,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "#A33A3F",
    },
    addButtonText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
        marginTop: 3,
    },
    overviewCard: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 23,
        padding: 19,
        marginBottom: 22,
        shadowColor: "#000000",
        shadowOpacity: 0.2,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 4,
    },
    overviewTopRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    overviewLabel: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1.3,
    },
    overviewNumber: {
        color: COLORS.cream,
        fontSize: 31,
        fontWeight: "900",
        marginTop: 5,
    },
    overviewUnit: {
        color: COLORS.muted,
        fontSize: 13,
        fontWeight: "600",
    },
    overviewIcon: {
        width: 51,
        height: 51,
        borderRadius: 17,
        backgroundColor: COLORS.goldLight,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    overviewDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 17,
    },
    overviewBottomRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    overviewStat: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    statDot: {
        width: 9,
        height: 9,
        borderRadius: 5,
    },
    statNumber: {
        color: COLORS.cream,
        fontSize: 19,
        fontWeight: "800",
    },
    statLabel: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 2,
    },
    statSeparator: {
        width: 1,
        height: 36,
        backgroundColor: COLORS.border,
        marginHorizontal: 12,
    },
    searchBox: {
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 16,
        marginBottom: 25,
    },
    searchInput: {
        flex: 1,
        color: COLORS.cream,
        fontSize: 13,
        marginLeft: 11,
        paddingVertical: 0,
    },
    filterHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 13,
    },
    sectionTitle: {
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "800",
    },
    resultCount: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "600",
    },
    filtersRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 9,
        marginBottom: 19,
    },
    filterChip: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 30,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 7,
    },
    filterChipSelected: {
        backgroundColor: COLORS.goldLight,
        borderColor: COLORS.gold,
    },
    filterDot: {
        width: 6,
        height: 6,
        borderRadius: 4,
    },
    filterText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "700",
    },
    filterTextSelected: {
        color: COLORS.gold,
    },
    tableCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 13,
        overflow: "hidden",
        shadowColor: "#000000",
        shadowOpacity: 0.16,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3,
    },
    tableCardContent: {
        flexDirection: "row",
        alignItems: "center",
        padding: 15,
    },
    tableIcon: {
        width: 54,
        height: 54,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 13,
        borderWidth: 1,
    },
    tableInfo: {
        flex: 1,
        minWidth: 0,
    },
    tableTitle: {
        color: COLORS.cream,
        fontSize: 15,
        fontWeight: "800",
    },
    seatsRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
        gap: 5,
    },
    seatsText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "500",
    },
    statusColumn: {
        alignItems: "flex-end",
        marginLeft: 6,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 8,
        paddingVertical: 7,
        gap: 5,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 9,
        fontWeight: "800",
    },
    chevron: {
        marginTop: 9,
    },
    cardFooter: {
        minHeight: 43,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingHorizontal: 15,
        paddingVertical: 11,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    footerInfo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        flexShrink: 1,
    },
    footerText: {
        color: COLORS.muted,
        fontSize: 10,
        flexShrink: 1,
    },
    openDetails: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },
    openDetailsText: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
    },
    errorCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        padding: 15,
        borderRadius: 16,
        backgroundColor: COLORS.redLight,
        borderWidth: 1,
        borderColor: COLORS.redBorder,
        marginBottom: 17,
        gap: 10,
    },
    errorContent: {
        flex: 1,
    },
    errorTitle: {
        color: "#F2B5AD",
        fontSize: 13,
        fontWeight: "800",
        marginBottom: 5,
    },
    errorText: {
        color: "#F0D6CC",
        fontSize: 12,
        lineHeight: 18,
    },
    retryButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: COLORS.red,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        marginTop: 12,
        gap: 6,
    },
    retryText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
    },
    loadingContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 38,
    },
    loadingText: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 12,
    },
    emptyCard: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 22,
        paddingHorizontal: 22,
        paddingVertical: 35,
    },
    emptyIcon: {
        width: 67,
        height: 67,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.goldLight,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 22,
        marginBottom: 17,
    },
    emptyTitle: {
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "800",
    },
    emptyText: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
        textAlign: "center",
        marginTop: 9,
    },
    emptyButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.red,
        borderRadius: 14,
        paddingHorizontal: 17,
        paddingVertical: 12,
        marginTop: 20,
        gap: 8,
    },
    emptyButtonText: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
});

export default TableManagement;
