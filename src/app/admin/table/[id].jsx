
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../../components/Navbar";
import Toast from "../../../components/Toast";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    surfaceLight: "#302421",
    red: "#8B1E24",
    redLight: "#3A2020",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    success: "#80C99A",
    successBg: "#203329",
    danger: "#F08080",
};

const TableDetails = () => {
    const params = useLocalSearchParams();
    const cleanId = Array.isArray(params.id) ? params.id[0] : params.id;
    const router = useRouter();

    const [table, setTable] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const [formData, setFormData] = useState({
        tableNumber: "",
        seats: "",
        isAvailable: true,
    });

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

    const fetchApiUrl = process.env.EXPO_PUBLIC_TABLE_VIEW_URL;
    const updateApiUrl = process.env.EXPO_PUBLIC_TABLE_UPDATE_URL;
    const deleteApiUrl = process.env.EXPO_PUBLIC_TABLE_DELETE_URL;

    const getEndpoint = (baseUrl) => {
        if (!baseUrl || !cleanId) return "";
        return `${baseUrl.trim().replace(/\/+$/, "")}/${encodeURIComponent(cleanId)}`;
    };

    const mapTable = (data) => {
        const tableItem = Array.isArray(data) ? data[0] : data;

        if (!tableItem?._id) {
            return false;
        }

        setTable(tableItem);

        setFormData({
            tableNumber: String(tableItem.tableNumber ?? ""),
            seats: String(tableItem.seats ?? ""),
            isAvailable: tableItem.isAvailable !== false,
        });

        return true;
    };

    const fetchTable = useCallback(async () => {
        if (!cleanId || !fetchApiUrl) {
            setTable(null);
            setLoading(false);

            showToast(
                "error",
                !cleanId
                    ? "Table ID is missing."
                    : "Table fetch API URL is missing in .env."
            );

            return false;
        }

        try {
            const token = await AsyncStorage.getItem("token");

            const response = await axios.get(getEndpoint(fetchApiUrl), {
                headers: {
                    Accept: "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                withCredentials: true,
            });

            const data =
                response.data?.data ??
                response.data?.table ??
                response.data;

            const mapped = mapTable(data);

            if (!mapped) {
                setTable(null);
                showToast("error", "Table not found.");
            }

            return mapped;
        } catch (error) {
            console.error(
                "Fetch table error:",
                error.response?.data || error.message
            );

            setTable(null);

            showToast(
                "error",
                error.response?.data?.message ||
                    "Unable to load table details."
            );

            return false;
        } finally {
            setLoading(false);
        }
    }, [cleanId, fetchApiUrl]);

    useEffect(() => {
        fetchTable();
    }, [fetchTable]);

    const handleSaveUpdate = async () => {
        if (updating || deleting) return;

        if (
            !formData.tableNumber.trim() ||
            !formData.seats.trim()
        ) {
            showToast("error", "Table number and seats are required.");
            return;
        }

        const tableNum = Number(formData.tableNumber);
        const seatCount = Number(formData.seats);

        if (!Number.isSafeInteger(tableNum) || tableNum <= 0) {
            showToast(
                "error",
                "Please enter a valid positive table number."
            );
            return;
        }

        if (!Number.isSafeInteger(seatCount) || seatCount <= 0) {
            showToast(
                "error",
                "Please enter a valid positive seat count."
            );
            return;
        }

        if (!cleanId || !updateApiUrl) {
            showToast(
                "error",
                "Table update API URL or table ID is missing."
            );
            return;
        }

        setUpdating(true);

        try {
            const token = await AsyncStorage.getItem("token");

            if (!token) {
                showToast("error", "Please log in again.");
                return;
            }

            const response = await axios.put(
                getEndpoint(updateApiUrl),
                {
                    tableNumber: tableNum,
                    seats: seatCount,
                    isAvailable: formData.isAvailable,
                },
                {
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    withCredentials: true,
                }
            );

            if (
                response.status !== 200 ||
                response.data?.success !== true
            ) {
                showToast(
                    "error",
                    response.data?.message ||
                        "The server did not confirm the update."
                );
                return;
            }

            const refreshed = await fetchTable();

            if (!refreshed) {
                showToast(
                    "error",
                    "The table was updated, but reloading its details failed."
                );
                return;
            }

            setIsEditing(false);
            showToast("success", "Table updated successfully!");
        } catch (error) {
            console.error("Update table error:", {
                status: error.response?.status,
                response: error.response?.data,
                message: error.message,
            });

            showToast(
                "error",
                error.response?.data?.message ||
                    "Failed to update table."
            );
        } finally {
            setUpdating(false);
        }
    };

    const confirmDelete = async () => {
        if (deleting || updating) return;

        if (!cleanId || !deleteApiUrl) {
            showToast(
                "error",
                "Table delete API URL or table ID is missing."
            );
            return;
        }

        setDeleting(true);

        try {
            const token = await AsyncStorage.getItem("token");

            if (!token) {
                showToast("error", "Please log in again.");
                return;
            }

            const response = await axios.delete(
                getEndpoint(deleteApiUrl),
                {
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    withCredentials: true,
                }
            );

            if (response.data?.success === false) {
                showToast(
                    "error",
                    response.data?.message || "Failed to delete table."
                );
                return;
            }

            showToast("success", "Table deleted successfully!");

            setTimeout(() => {
                router.replace("/admin/table");
            }, 1500);
        } catch (error) {
            console.error(
                "Delete table error:",
                error.response?.status,
                error.response?.data || error.message
            );

            showToast(
                "error",
                error.response?.data?.message ||
                    `Failed to delete table (${
                        error.response?.status || "network error"
                    }).`
            );
        } finally {
            setDeleting(false);
        }
    };

    const handleDelete = () => {
        if (deleting || updating) return;

        setToast({
            visible: true,
            type: "confirm",
            message: `Are you sure you want to delete Table #${table?.tableNumber}? This action cannot be undone.`,
        });
    };

    const handleConfirmDelete = () => {
        if (deleting || updating) return;

        hideToast();
        confirmDelete();
    };

    const cancelEditing = async () => {
        if (updating || deleting) return;

        setIsEditing(false);

        const restored = await fetchTable();

        if (!restored) {
            showToast(
                "error",
                "Unable to reload the saved table details."
            );
        }
    };

    const goBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/admin/table");
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.safeArea} edges={["top"]}>
                <StatusBar style="light" backgroundColor={COLORS.background} />
                <View style={styles.navbar}>
                    <Navbar />
                </View>

                <View style={styles.centerState}>
                    <ActivityIndicator size="large" color={COLORS.gold} />
                    <Text style={styles.stateSubtitle}>
                        Loading table details...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!table) {
        return (
            <SafeAreaView style={styles.safeArea} edges={["top"]}>
                <StatusBar style="light" backgroundColor={COLORS.background} />
                <View style={styles.navbar}>
                    <Navbar />
                </View>

                <View style={styles.centerState}>
                    <View style={styles.emptyIcon}>
                        <Ionicons
                            name="alert-circle-outline"
                            size={38}
                            color={COLORS.danger}
                        />
                    </View>

                    <Text style={styles.emptyTitle}>Table Not Found</Text>

                    <Text style={styles.emptyDescription}>
                        The table could not be loaded. Check the table ID and
                        API configuration.
                    </Text>

                    <TouchableOpacity
                        onPress={goBack}
                        style={styles.primaryButton}
                        activeOpacity={0.8}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={17}
                            color={COLORS.cream}
                        />
                        <Text style={styles.primaryButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>

                <Toast
                    visible={toast.visible}
                    type={toast.type}
                    message={toast.message}
                    onHide={hideToast}
                    onConfirm={handleConfirmDelete}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <StatusBar style="light" backgroundColor={COLORS.background} />

            <View style={styles.navbar}>
                <Navbar />
            </View>

            <KeyboardAwareScrollView
                style={styles.flex}
                contentContainerStyle={styles.scrollContent}
                enableOnAndroid
                enableAutomaticScroll
                extraScrollHeight={40}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.content}>
                    <TouchableOpacity
                        onPress={goBack}
                        style={styles.backButton}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={17}
                            color={COLORS.gold}
                        />
                        <Text style={styles.backText}>
                            Back to Management
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.pageHeader}>
                        <View style={styles.eyebrow}>
                            <Ionicons
                                name="flame-outline"
                                size={13}
                                color={COLORS.gold}
                            />
                            <Text style={styles.eyebrowText}>
                                DESI GRILL · ADMIN
                            </Text>
                        </View>

                        <Text style={styles.pageTitle}>
                            Table Management
                        </Text>
                        <Text style={styles.pageSubtitle}>
                            View and manage your restaurant seating.
                        </Text>
                    </View>

                    <View style={styles.tableHero}>
                        <View style={styles.tableIllustration}>
                            <Ionicons
                                name="restaurant-outline"
                                size={43}
                                color={COLORS.gold}
                            />
                        </View>

                        <Text style={styles.heroLabel}>RESTAURANT TABLE</Text>
                        <Text style={styles.heroNumber}>
                            Table #{table.tableNumber}
                        </Text>

                        <View
                            style={[
                                styles.statusPill,
                                table.isAvailable !== false
                                    ? styles.statusAvailable
                                    : styles.statusUnavailable,
                            ]}
                        >
                            <View
                                style={[
                                    styles.statusDot,
                                    {
                                        backgroundColor:
                                            table.isAvailable !== false
                                                ? COLORS.success
                                                : COLORS.danger,
                                    },
                                ]}
                            />
                            <Text
                                style={[
                                    styles.statusText,
                                    {
                                        color:
                                            table.isAvailable !== false
                                                ? COLORS.success
                                                : COLORS.danger,
                                    },
                                ]}
                            >
                                {table.isAvailable !== false
                                    ? "Available"
                                    : "Unavailable"}
                            </Text>
                        </View>
                    </View>

                    {!isEditing ? (
                        <View style={styles.detailsCard}>
                            <View style={styles.cardHeading}>
                                <View style={styles.headingIcon}>
                                    <Ionicons
                                        name="information-circle-outline"
                                        size={21}
                                        color={COLORS.gold}
                                    />
                                </View>
                                <View style={styles.headingCopy}>
                                    <Text style={styles.cardTitle}>
                                        Table Information
                                    </Text>
                                    <Text style={styles.cardSubtitle}>
                                        Current table configuration
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.seatSummary}>
                                <View style={styles.seatIcon}>
                                    <Ionicons
                                        name="people-outline"
                                        size={25}
                                        color={COLORS.gold}
                                    />
                                </View>
                                <View style={styles.seatCopy}>
                                    <Text style={styles.seatLabel}>
                                        Seating Capacity
                                    </Text>
                                    <Text style={styles.seatValue}>
                                        {table.seats}{" "}
                                        {Number(table.seats) === 1
                                            ? "Person"
                                            : "People"}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <DetailRow
                                icon="grid-outline"
                                label="Table Number"
                                value={String(table.tableNumber)}
                            />

                            <DetailRow
                                icon="people-outline"
                                label="Total Seats"
                                value={String(table.seats)}
                            />

                            <DetailRow
                                icon="checkmark-circle-outline"
                                label="Availability"
                                value={
                                    table.isAvailable !== false
                                        ? "Available"
                                        : "Unavailable"
                                }
                                valueColor={
                                    table.isAvailable !== false
                                        ? COLORS.success
                                        : COLORS.danger
                                }
                                last
                            />
                        </View>
                    ) : (
                        <View style={styles.detailsCard}>
                            <View style={styles.cardHeading}>
                                <View style={styles.headingIcon}>
                                    <Ionicons
                                        name="create-outline"
                                        size={21}
                                        color={COLORS.gold}
                                    />
                                </View>
                                <View style={styles.headingCopy}>
                                    <Text style={styles.cardTitle}>
                                        Edit Table Details
                                    </Text>
                                    <Text style={styles.cardSubtitle}>
                                        Update the seating configuration
                                    </Text>
                                </View>
                            </View>

                            <Text style={styles.label}>Table Number *</Text>
                            <TextInput
                                value={formData.tableNumber}
                                onChangeText={(value) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        tableNumber: value,
                                    }))
                                }
                                keyboardType="number-pad"
                                editable={!updating && !deleting}
                                selectionColor={COLORS.gold}
                                style={styles.input}
                                placeholder="Enter table number"
                                placeholderTextColor={COLORS.muted}
                            />

                            <Text style={styles.label}>Seat Capacity *</Text>
                            <TextInput
                                value={formData.seats}
                                onChangeText={(value) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        seats: value,
                                    }))
                                }
                                keyboardType="number-pad"
                                editable={!updating && !deleting}
                                selectionColor={COLORS.gold}
                                style={styles.input}
                                placeholder="Enter number of seats"
                                placeholderTextColor={COLORS.muted}
                            />

                            <Text style={styles.label}>Availability</Text>

                            <TouchableOpacity
                                onPress={() =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        isAvailable: !prev.isAvailable,
                                    }))
                                }
                                disabled={updating || deleting}
                                style={styles.availabilityRow}
                                activeOpacity={0.8}
                            >
                                <View style={styles.availabilityCopy}>
                                    <Text style={styles.availabilityTitle}>
                                        {formData.isAvailable
                                            ? "Available to Customers"
                                            : "Unavailable"}
                                    </Text>
                                    <Text style={styles.availabilitySubtitle}>
                                        {formData.isAvailable
                                            ? "Customers can book this table."
                                            : "Customers cannot book this table."}
                                    </Text>
                                </View>

                                <View
                                    style={[
                                        styles.toggleTrack,
                                        formData.isAvailable &&
                                            styles.toggleTrackActive,
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.toggleThumb,
                                            formData.isAvailable &&
                                                styles.toggleThumbActive,
                                        ]}
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>
                    )}

                    <View style={styles.bottomNote}>
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={15}
                            color={COLORS.muted}
                        />
                        <Text style={styles.bottomNoteText}>
                            DESI GRILL · RESTAURANT MANAGEMENT
                        </Text>
                    </View>
                </View>
            </KeyboardAwareScrollView>

            <View style={styles.actionBar}>
                {!isEditing ? (
                    <>
                        <TouchableOpacity
                            onPress={() => setIsEditing(true)}
                            disabled={deleting || updating}
                            style={[styles.actionButton, styles.editButton]}
                            activeOpacity={0.8}
                        >
                            <Ionicons
                                name="create-outline"
                                size={18}
                                color={COLORS.cream}
                            />
                            <Text style={styles.editButtonText}>
                                Update Table
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleDelete}
                            disabled={deleting || updating}
                            style={[styles.actionButton, styles.deleteButton]}
                            activeOpacity={0.8}
                        >
                            {deleting ? (
                                <ActivityIndicator
                                    size="small"
                                    color={COLORS.cream}
                                />
                            ) : (
                                <>
                                    <Ionicons
                                        name="trash-outline"
                                        size={18}
                                        color={COLORS.cream}
                                    />
                                    <Text style={styles.actionButtonText}>
                                        Delete
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity
                            onPress={handleSaveUpdate}
                            disabled={updating || deleting}
                            style={[styles.actionButton, styles.editButton]}
                            activeOpacity={0.8}
                        >
                            {updating ? (
                                <ActivityIndicator
                                    size="small"
                                    color={COLORS.cream}
                                />
                            ) : (
                                <Ionicons
                                    name="checkmark-circle-outline"
                                    size={18}
                                    color={COLORS.cream}
                                />
                            )}
                            <Text style={styles.editButtonText}>
                                {updating ? "Saving..." : "Save Changes"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={cancelEditing}
                            disabled={updating || deleting}
                            style={[styles.actionButton, styles.cancelButton]}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>

            <Toast
                visible={toast.visible}
                type={toast.type}
                message={toast.message}
                onHide={hideToast}
                onConfirm={handleConfirmDelete}
            />
        </SafeAreaView>
    );
};

const DetailRow = ({ icon, label, value, valueColor, last = false }) => (
    <View style={[styles.detailRow, !last && styles.detailRowBorder]}>
        <View style={styles.detailLabelGroup}>
            <Ionicons name={icon} size={17} color={COLORS.muted} />
            <Text style={styles.detailLabel}>{label}</Text>
        </View>
        <Text
            style={[
                styles.detailValue,
                valueColor ? { color: valueColor } : null,
            ]}
        >
            {value}
        </Text>
    </View>
);

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    navbar: {
        backgroundColor: COLORS.background,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        paddingBottom: 5,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 30,
        flexGrow: 1,
    },
    content: {
        width: "100%",
        maxWidth: 900,
        alignSelf: "center",
    },
    centerState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 28,
        backgroundColor: COLORS.background,
    },
    stateSubtitle: {
        marginTop: 13,
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "600",
    },
    emptyIcon: {
        width: 82,
        height: 82,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 18,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.redLight,
    },
    emptyTitle: {
        color: COLORS.cream,
        fontSize: 20,
        fontWeight: "900",
    },
    emptyDescription: {
        marginTop: 9,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 20,
        textAlign: "center",
        maxWidth: 320,
    },
    primaryButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 23,
        paddingHorizontal: 25,
        paddingVertical: 13,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.gold,
        backgroundColor: COLORS.red,
    },
    primaryButtonText: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingVertical: 10,
        marginBottom: 20,
    },
    backText: {
        marginLeft: 8,
        color: COLORS.gold,
        fontSize: 12,
        fontWeight: "800",
    },
    pageHeader: {
        marginBottom: 23,
    },
    eyebrow: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 7,
        marginBottom: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.redLight,
    },
    eyebrowText: {
        marginLeft: 6,
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 1.1,
    },
    pageTitle: {
        color: COLORS.cream,
        fontSize: 28,
        fontWeight: "900",
        letterSpacing: -0.5,
    },
    pageSubtitle: {
        marginTop: 7,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
    },
    tableHero: {
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 27,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    tableIllustration: {
        width: 80,
        height: 80,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 25,
        borderWidth: 1,
        borderColor: COLORS.gold,
        backgroundColor: COLORS.redLight,
    },
    heroLabel: {
        marginTop: 17,
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 2,
    },
    heroNumber: {
        marginTop: 6,
        color: COLORS.cream,
        fontSize: 27,
        fontWeight: "900",
    },
    statusPill: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 13,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        borderWidth: 1,
    },
    statusAvailable: {
        backgroundColor: COLORS.successBg,
        borderColor: "#365B43",
    },
    statusUnavailable: {
        backgroundColor: COLORS.redLight,
        borderColor: COLORS.border,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        marginRight: 7,
    },
    statusText: {
        fontSize: 10,
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    detailsCard: {
        marginTop: 18,
        padding: 20,
        borderRadius: 23,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    cardHeading: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 22,
    },
    headingIcon: {
        width: 43,
        height: 43,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.redLight,
    },
    headingCopy: {
        flex: 1,
    },
    cardTitle: {
        color: COLORS.cream,
        fontSize: 15,
        fontWeight: "900",
    },
    cardSubtitle: {
        marginTop: 4,
        color: COLORS.muted,
        fontSize: 10,
    },
    seatSummary: {
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        borderRadius: 16,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    seatIcon: {
        width: 46,
        height: 46,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 13,
        borderRadius: 14,
        backgroundColor: COLORS.redLight,
    },
    seatCopy: {
        flex: 1,
    },
    seatLabel: {
        color: COLORS.muted,
        fontSize: 11,
    },
    seatValue: {
        marginTop: 4,
        color: COLORS.gold,
        fontSize: 17,
        fontWeight: "900",
    },
    divider: {
        height: 1,
        marginVertical: 17,
        backgroundColor: COLORS.border,
    },
    detailRow: {
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingVertical: 12,
    },
    detailRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    detailLabelGroup: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        gap: 9,
    },
    detailLabel: {
        color: COLORS.muted,
        fontSize: 12,
    },
    detailValue: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
        textAlign: "right",
    },
    label: {
        marginBottom: 8,
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
    input: {
        minHeight: 52,
        paddingHorizontal: 14,
        paddingVertical: 13,
        marginBottom: 20,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surfaceLight,
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "600",
    },
    availabilityRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 15,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surfaceLight,
    },
    availabilityCopy: {
        flex: 1,
        paddingRight: 12,
    },
    availabilityTitle: {
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
    availabilitySubtitle: {
        marginTop: 5,
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 15,
    },
    toggleTrack: {
        width: 43,
        height: 25,
        justifyContent: "center",
        padding: 3,
        borderRadius: 20,
        backgroundColor: COLORS.border,
    },
    toggleTrackActive: {
        backgroundColor: COLORS.red,
    },
    toggleThumb: {
        width: 19,
        height: 19,
        borderRadius: 10,
        backgroundColor: COLORS.muted,
    },
    toggleThumbActive: {
        alignSelf: "flex-end",
        backgroundColor: COLORS.gold,
    },
    bottomNote: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 22,
        gap: 7,
    },
    bottomNoteText: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1,
    },
    actionBar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 13,
        paddingBottom: 13,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    actionButton: {
        flex: 1,
        minHeight: 49,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 10,
        borderRadius: 14,
        gap: 8,
    },
    editButton: {
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: COLORS.gold,
    },
    editButtonText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "900",
    },
    deleteButton: {
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    actionButtonText: {
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
    },
    cancelButton: {
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cancelButtonText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "800",
    },
});

TableDetails.displayName = "TableDetails";

export default TableDetails;
