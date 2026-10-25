
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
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
    redLight: "#3B2020",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    green: "#D4A853",
    greenLight: "#352C1D",
    white: "#FFFFFF",
};

const AddTable = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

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
        setToast({
            visible: true,
            type,
            message,
        });
    };

    const hideToast = () => {
        setToast((prev) => ({ ...prev, visible: false }));
    };

    const apiUrl = process.env.EXPO_PUBLIC_TABLE_CREATE_URL;

    const handleCreateTable = async () => {
        if (loading) return;

        if (!formData.tableNumber.trim() || !formData.seats.trim()) {
            showToast("error", "Table number and seats are required.");
            return;
        }

        const tableNum = Number(formData.tableNumber);
        const seatCount = Number(formData.seats);

        if (!Number.isFinite(tableNum) || tableNum <= 0) {
            showToast("error", "Please enter a valid table number.");
            return;
        }

        if (!Number.isFinite(seatCount) || seatCount <= 0) {
            showToast("error", "Please enter a valid seat count.");
            return;
        }

        if (!apiUrl) {
            showToast(
                "error",
                "EXPO_PUBLIC_TABLE_CREATE_URL is missing in .env file."
            );
            return;
        }

        setLoading(true);

        try {
            const token = await AsyncStorage.getItem("token");

            if (!token) {
                showToast("error", "Please log in again.");
                setLoading(false);
                return;
            }

            const payload = {
                tableNumber: tableNum,
                seats: seatCount,
                isAvailable: formData.isAvailable,
            };

            const response = await axios.post(apiUrl, payload, {
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                withCredentials: true,
            });

            if (response.status >= 200 && response.status < 300) {
                showToast("success", "Table created successfully!");

                setFormData({
                    tableNumber: "",
                    seats: "",
                    isAvailable: true,
                });

                setTimeout(() => {
                    router.back();
                }, 800);
            } else {
                showToast(
                    "error",
                    response.data?.message || "Failed to create table."
                );
            }
        } catch (error) {
            console.error(
                "Create table error:",
                error.response?.data || error.message
            );

            showToast(
                "error",
                error.response?.data?.message || "Failed to create table."
            );
        } finally {
            setLoading(false);
        }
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

            <KeyboardAwareScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                enableOnAndroid
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.pageContainer}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.backButton}
                        activeOpacity={0.75}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={18}
                            color={COLORS.gold}
                        />
                        <Text style={styles.backButtonText}>
                            Back to Tables
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.pageHeading}>
                        <View style={styles.eyebrowRow}>
                            <View style={styles.eyebrowLine} />
                            <Text style={styles.eyebrow}>
                                DESI GRILL · ADMIN
                            </Text>
                        </View>

                        <Text style={styles.pageTitle}>Create New Table</Text>

                        <Text style={styles.pageSubtitle}>
                            Set up your restaurant seating and manage table
                            availability.
                        </Text>
                    </View>

                    <View style={styles.heroCard}>
                        <View style={styles.heroIcon}>
                            <Ionicons
                                name="restaurant-outline"
                                size={32}
                                color={COLORS.gold}
                            />
                        </View>

                        <View style={styles.heroTextContainer}>
                            <Text style={styles.heroTitle}>
                                Your Dining Space
                            </Text>
                            <Text style={styles.heroSubtitle}>
                                Create a comfortable place for every guest.
                            </Text>
                        </View>

                        <View style={styles.heroAccent} />
                    </View>

                    <View style={styles.formCard}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.sectionIcon}>
                                <Ionicons
                                    name="grid-outline"
                                    size={21}
                                    color={COLORS.gold}
                                />
                            </View>

                            <View style={styles.sectionHeaderText}>
                                <Text style={styles.sectionTitle}>
                                    Table Details
                                </Text>
                                <Text style={styles.sectionSubtitle}>
                                    Complete the information below.
                                </Text>
                            </View>
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.fieldLabel}>
                                TABLE NUMBER
                            </Text>

                            <View style={styles.inputWrapper}>
                                <Ionicons
                                    name="pricetag-outline"
                                    size={19}
                                    color={COLORS.gold}
                                />

                                <TextInput
                                    value={formData.tableNumber}
                                    onChangeText={(val) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            tableNumber: val,
                                        }))
                                    }
                                    keyboardType="number-pad"
                                    editable={!loading}
                                    style={styles.input}
                                    placeholder="e.g. 1, 2, 3"
                                    placeholderTextColor="#8D7D72"
                                    accessibilityLabel="Table number"
                                />
                            </View>
                            <Text style={styles.helperText}>
                                Enter a unique number for this table.
                            </Text>
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.fieldLabel}>
                                SEATING CAPACITY
                            </Text>

                            <View style={styles.inputWrapper}>
                                <Ionicons
                                    name="people-outline"
                                    size={19}
                                    color={COLORS.gold}
                                />

                                <TextInput
                                    value={formData.seats}
                                    onChangeText={(val) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            seats: val,
                                        }))
                                    }
                                    keyboardType="number-pad"
                                    editable={!loading}
                                    style={styles.input}
                                    placeholder="e.g. 4 persons"
                                    placeholderTextColor="#8D7D72"
                                    accessibilityLabel="Seat capacity"
                                />
                            </View>
                            <Text style={styles.helperText}>
                                How many guests can sit at this table?
                            </Text>
                        </View>

                        <View style={styles.statusSection}>
                            <Text style={styles.fieldLabel}>
                                INITIAL STATUS
                            </Text>

                            <TouchableOpacity
                                onPress={() =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        isAvailable: !prev.isAvailable,
                                    }))
                                }
                                disabled={loading}
                                style={[
                                    styles.statusToggle,
                                    formData.isAvailable
                                        ? styles.statusAvailable
                                        : styles.statusUnavailable,
                                ]}
                                activeOpacity={0.8}
                            >
                                <View style={styles.statusLeft}>
                                    <View
                                        style={[
                                            styles.statusIcon,
                                            {
                                                backgroundColor:
                                                    formData.isAvailable
                                                        ? "#514222"
                                                        : COLORS.redLight,
                                            },
                                        ]}
                                    >
                                        <Ionicons
                                            name={
                                                formData.isAvailable
                                                    ? "checkmark-circle"
                                                    : "close-circle"
                                            }
                                            size={22}
                                            color={
                                                formData.isAvailable
                                                    ? COLORS.gold
                                                    : "#E58B86"
                                            }
                                        />
                                    </View>

                                    <View style={styles.statusTextContainer}>
                                        <Text
                                            style={[
                                                styles.statusTitle,
                                                {
                                                    color: formData.isAvailable
                                                        ? COLORS.gold
                                                        : "#E58B86",
                                                },
                                            ]}
                                        >
                                            {formData.isAvailable
                                                ? "Available for Guests"
                                                : "Unavailable"}
                                        </Text>

                                        <Text style={styles.statusDescription}>
                                            {formData.isAvailable
                                                ? "This table can be selected for reservations."
                                                : "This table will be marked unavailable."}
                                        </Text>
                                    </View>
                                </View>

                                <View
                                    style={[
                                        styles.switchTrack,
                                        formData.isAvailable
                                            ? styles.switchTrackOn
                                            : styles.switchTrackOff,
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.switchThumb,
                                            formData.isAvailable
                                                ? styles.switchThumbOn
                                                : styles.switchThumbOff,
                                        ]}
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.formNote}>
                            <Ionicons
                                name="information-circle-outline"
                                size={18}
                                color={COLORS.muted}
                            />
                            <Text style={styles.formNoteText}>
                                Check the table number and seating capacity
                                before saving.
                            </Text>
                        </View>

                        <TouchableOpacity
                            onPress={handleCreateTable}
                            disabled={loading}
                            style={[
                                styles.submitButton,
                                loading && styles.submitButtonDisabled,
                            ]}
                            activeOpacity={0.85}
                        >
                            {loading ? (
                                <ActivityIndicator
                                    size="small"
                                    color={COLORS.cream}
                                />
                            ) : (
                                <Ionicons
                                    name="add-circle-outline"
                                    size={21}
                                    color={COLORS.cream}
                                />
                            )}

                            <Text style={styles.submitButtonText}>
                                {loading ? "Creating Table..." : "Save Table"}
                            </Text>

                            {!loading && (
                                <Ionicons
                                    name="arrow-forward"
                                    size={18}
                                    color={COLORS.cream}
                                />
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.footerNote}>
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={16}
                            color={COLORS.gold}
                        />
                        <Text style={styles.footerNoteText}>
                            DESI GRILL · RESTAURANT MANAGEMENT
                        </Text>
                    </View>
                </View>
            </KeyboardAwareScrollView>

            <View style={styles.toastWrapper}>
                <Toast
                    visible={toast.visible}
                    type={toast.type}
                    message={toast.message}
                    onHide={hideToast}
                />
            </View>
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
    scrollView: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 18,
        paddingTop: 22,
        paddingBottom: 38,
        alignItems: "center",
    },
    pageContainer: {
        width: "100%",
        maxWidth: 760,
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        marginBottom: 25,
        gap: 8,
    },
    backButtonText: {
        color: COLORS.gold,
        fontSize: 12,
        fontWeight: "700",
    },
    pageHeading: {
        marginBottom: 22,
    },
    eyebrowRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    eyebrowLine: {
        width: 23,
        height: 3,
        borderRadius: 2,
        backgroundColor: COLORS.red,
        marginRight: 8,
    },
    eyebrow: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1.7,
    },
    pageTitle: {
        color: COLORS.cream,
        fontSize: 29,
        fontWeight: "900",
        letterSpacing: -0.7,
    },
    pageSubtitle: {
        color: COLORS.muted,
        fontSize: 13,
        lineHeight: 20,
        marginTop: 8,
        maxWidth: 470,
    },
    heroCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 21,
        padding: 17,
        marginBottom: 18,
        overflow: "hidden",
    },
    heroIcon: {
        width: 57,
        height: 57,
        borderRadius: 18,
        backgroundColor: "#35291D",
        borderWidth: 1,
        borderColor: "#66502B",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
    },
    heroTextContainer: {
        flex: 1,
    },
    heroTitle: {
        color: COLORS.cream,
        fontSize: 15,
        fontWeight: "800",
    },
    heroSubtitle: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 17,
        marginTop: 5,
    },
    heroAccent: {
        position: "absolute",
        right: -23,
        top: -35,
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 12,
        borderColor: "#38251E",
        opacity: 0.8,
    },
    formCard: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 24,
        padding: 20,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 7 },
        shadowOpacity: 0.18,
        shadowRadius: 14,
        elevation: 4,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 25,
    },
    sectionIcon: {
        width: 45,
        height: 45,
        borderRadius: 15,
        backgroundColor: "#35291D",
        borderWidth: 1,
        borderColor: "#66502B",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    sectionHeaderText: {
        flex: 1,
    },
    sectionTitle: {
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "900",
    },
    sectionSubtitle: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 4,
    },
    fieldContainer: {
        marginBottom: 21,
    },
    fieldLabel: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1.1,
        marginBottom: 9,
    },
    inputWrapper: {
        minHeight: 54,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
        backgroundColor: COLORS.surfaceLight,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 15,
    },
    input: {
        flex: 1,
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "600",
        paddingVertical: 14,
        paddingLeft: 11,
    },
    helperText: {
        color: "#95877C",
        fontSize: 10,
        lineHeight: 15,
        marginTop: 7,
        marginLeft: 2,
    },
    statusSection: {
        marginBottom: 20,
    },
    statusToggle: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderRadius: 17,
        padding: 13,
        gap: 10,
    },
    statusAvailable: {
        backgroundColor: COLORS.greenLight,
        borderColor: "#66502B",
    },
    statusUnavailable: {
        backgroundColor: COLORS.redLight,
        borderColor: "#673533",
    },
    statusLeft: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        minWidth: 0,
    },
    statusIcon: {
        width: 41,
        height: 41,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 11,
    },
    statusTextContainer: {
        flex: 1,
        minWidth: 0,
    },
    statusTitle: {
        fontSize: 12,
        fontWeight: "800",
    },
    statusDescription: {
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 15,
        marginTop: 4,
    },
    switchTrack: {
        width: 43,
        height: 25,
        borderRadius: 15,
        padding: 3,
        justifyContent: "center",
    },
    switchTrackOn: {
        backgroundColor: COLORS.red,
    },
    switchTrackOff: {
        backgroundColor: "#594741",
    },
    switchThumb: {
        width: 19,
        height: 19,
        borderRadius: 10,
        backgroundColor: COLORS.cream,
    },
    switchThumbOn: {
        alignSelf: "flex-end",
    },
    switchThumbOff: {
        alignSelf: "flex-start",
    },
    formNote: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#2C231E",
        borderRadius: 13,
        padding: 12,
        marginBottom: 20,
        gap: 9,
    },
    formNoteText: {
        flex: 1,
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 16,
    },
    submitButton: {
        minHeight: 54,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: "#A73A3F",
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 15,
        gap: 10,
    },
    submitButtonDisabled: {
        opacity: 0.65,
    },
    submitButtonText: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
        flex: 1,
        textAlign: "center",
    },
    footerNote: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 22,
        gap: 8,
    },
    footerNoteText: {
        color: "#8D7D72",
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1.1,
    },
    toastWrapper: {
        position: "absolute",
        top: 82,
        left: 16,
        right: 16,
        zIndex: 100,
    },
});

export default AddTable;
