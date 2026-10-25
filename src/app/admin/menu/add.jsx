
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../../components/Navbar";
import Toast from "../../../components/Toast";
import { useAuth } from "../../../context/AuthContext";

const CATEGORIES = ["Mains", "Starters", "Desserts", "Drinks", "Sides"];
const API_URL = process.env.EXPO_PUBLIC_NEW_MENU_URL;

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
    successLight: "#203329",
};

const AddMenu = () => {
    const router = useRouter();
    const { user } = useAuth();
    const { width } = useWindowDimensions();

    const isDesktop = width >= 768;

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("Mains");
    const [image, setImage] = useState(null);
    const [isAvailable, setIsAvailable] = useState(true);
    const [loading, setLoading] = useState(false);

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

    const pickImage = async () => {
        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                showToast(
                    "error",
                    "Please allow photo library access to select a food image."
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets?.[0]) {
                setImage(result.assets[0]);
            }
        } catch {
            showToast("error", "Unable to open the image library.");
        }
    };

    const handleCreateMenu = async () => {
        if (loading) return;

        if (
            !name.trim() ||
            !description.trim() ||
            !price.trim() ||
            !category ||
            !image
        ) {
            showToast(
                "error",
                "Please complete all required fields and select a food image."
            );
            return;
        }

        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice) || numericPrice < 0) {
            showToast(
                "error",
                "Price must be a valid number greater than or equal to zero."
            );
            return;
        }

        if (!API_URL) {
            showToast(
                "error",
                "Please configure EXPO_PUBLIC_NEW_MENU_URL in your .env file."
            );
            return;
        }

        const formData = new FormData();

        formData.append("name", name.trim());
        formData.append("description", description.trim());
        formData.append("price", String(numericPrice));
        formData.append("category", category);
        formData.append("isAvailable", String(isAvailable));

        const fileName =
            image.fileName || image.uri.split("/").pop() || "food-image.jpg";

        const extension = fileName.split(".").pop()?.toLowerCase();

        const mimeType =
            image.mimeType ||
            (extension === "png"
                ? "image/png"
                : extension === "webp"
                ? "image/webp"
                : "image/jpeg");

        formData.append("image", {
            uri: image.uri,
            name: fileName,
            type: mimeType,
        });

        try {
            setLoading(true);

            const token =
                user?.token ||
                user?.accessToken ||
                user?.data?.token;

            const response = await axios.post(API_URL, formData, {
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                timeout: 30000,
            });

            showToast(
                "success",
                response.data?.message || "Menu item created successfully."
            );

            setName("");
            setDescription("");
            setPrice("");
            setCategory("Mains");
            setImage(null);
            setIsAvailable(true);
            setLoading(false);

            setTimeout(() => {
                router.replace("/admin/menu");
            }, 1500);
        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                (error.code === "ECONNABORTED"
                    ? "The request timed out. Please try again."
                    : error.message) ||
                "Failed to create menu item.";

            showToast("error", message);
            setLoading(false);
        }
    };

    const renderInput = ({
        label,
        value,
        onChangeText,
        placeholder,
        multiline = false,
        keyboardType = "default",
    }) => (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>

            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={COLORS.muted}
                multiline={multiline}
                keyboardType={keyboardType}
                editable={!loading}
                selectionColor={COLORS.gold}
                style={[
                    styles.input,
                    multiline && styles.multilineInput,
                ]}
            />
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
                translucent={false}
            />

            <View style={styles.navbar}>
                <Navbar />
            </View>

            <View style={styles.toastWrapper}>
                <Toast
                    visible={toast.visible}
                    type={toast.type}
                    message={toast.message}
                    onHide={hideToast}
                />
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    style={styles.flex}
                    contentContainerStyle={[
                        styles.scrollContent,
                        {
                            paddingHorizontal: isDesktop ? 32 : 20,
                        },
                    ]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View
                        style={[
                            styles.content,
                            { maxWidth: 760 },
                        ]}
                    >
                        <TouchableOpacity
                            onPress={() => router.back()}
                            style={styles.backButton}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={18}
                                color={COLORS.gold}
                            />
                            <Text style={styles.backText}>Back to Menu</Text>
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
                                Add Menu Item
                            </Text>

                            <Text style={styles.pageSubtitle}>
                                Bring a new favourite to your menu. Add the
                                details, choose a category, and upload a food
                                image.
                            </Text>
                        </View>

                        <View style={styles.formCard}>
                            <View style={styles.cardHeader}>
                                <View style={styles.headerIcon}>
                                    <Ionicons
                                        name="restaurant-outline"
                                        size={23}
                                        color={COLORS.gold}
                                    />
                                </View>

                                <View style={styles.headerCopy}>
                                    <Text style={styles.cardTitle}>
                                        Food Details
                                    </Text>
                                    <Text style={styles.cardSubtitle}>
                                        Fields marked * are required.
                                    </Text>
                                </View>
                            </View>

                            {renderInput({
                                label: "Food Name *",
                                value: name,
                                onChangeText: setName,
                                placeholder: "e.g. Chicken Tikka",
                            })}

                            {renderInput({
                                label: "Description *",
                                value: description,
                                onChangeText: setDescription,
                                placeholder:
                                    "Describe the flavours and ingredients...",
                                multiline: true,
                            })}

                            {renderInput({
                                label: "Price (PKR) *",
                                value: price,
                                onChangeText: setPrice,
                                placeholder: "e.g. 650",
                                keyboardType: "decimal-pad",
                            })}

                            <View style={styles.field}>
                                <Text style={styles.label}>Category *</Text>

                                <View style={styles.categoryContainer}>
                                    {CATEGORIES.map((item) => {
                                        const selected = category === item;

                                        return (
                                            <TouchableOpacity
                                                key={item}
                                                onPress={() => setCategory(item)}
                                                disabled={loading}
                                                activeOpacity={0.75}
                                                style={[
                                                    styles.categoryChip,
                                                    selected &&
                                                        styles.categoryChipSelected,
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.categoryText,
                                                        selected &&
                                                            styles.categoryTextSelected,
                                                    ]}
                                                >
                                                    {item}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>

                            <View style={styles.field}>
                                <Text style={styles.label}>
                                    Food Image *
                                </Text>

                                {image ? (
                                    <View style={styles.imagePreviewContainer}>
                                        <Image
                                            source={{ uri: image.uri }}
                                            style={styles.imagePreview}
                                            resizeMode="cover"
                                        />

                                        <View style={styles.imageCaption}>
                                            <Ionicons
                                                name="checkmark-circle"
                                                size={16}
                                                color={COLORS.success}
                                            />
                                            <Text
                                                numberOfLines={1}
                                                style={styles.imageCaptionText}
                                            >
                                                {image.fileName ||
                                                    "Food image selected"}
                                            </Text>
                                        </View>

                                        <TouchableOpacity
                                            onPress={pickImage}
                                            disabled={loading}
                                            style={styles.changeImageButton}
                                            activeOpacity={0.75}
                                        >
                                            <Ionicons
                                                name="camera-outline"
                                                size={18}
                                                color={COLORS.gold}
                                            />
                                            <Text
                                                style={styles.changeImageText}
                                            >
                                                Change Image
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        onPress={pickImage}
                                        disabled={loading}
                                        style={styles.uploadArea}
                                        activeOpacity={0.75}
                                    >
                                        <View style={styles.uploadIcon}>
                                            <Ionicons
                                                name="cloud-upload-outline"
                                                size={27}
                                                color={COLORS.gold}
                                            />
                                        </View>

                                        <Text style={styles.uploadTitle}>
                                            Select Food Image
                                        </Text>

                                        <Text style={styles.uploadSubtitle}>
                                            Choose a photo from your device
                                        </Text>

                                        <View style={styles.uploadButton}>
                                            <Ionicons
                                                name="image-outline"
                                                size={16}
                                                color={COLORS.cream}
                                            />
                                            <Text style={styles.uploadButtonText}>
                                                Browse Images
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                )}
                            </View>

                            <View style={styles.availabilityRow}>
                                <View style={styles.availabilityIcon}>
                                    <Ionicons
                                        name={
                                            isAvailable
                                                ? "checkmark-circle-outline"
                                                : "eye-off-outline"
                                        }
                                        size={21}
                                        color={
                                            isAvailable
                                                ? COLORS.success
                                                : COLORS.red
                                        }
                                    />
                                </View>

                                <View style={styles.availabilityCopy}>
                                    <Text style={styles.availabilityTitle}>
                                        Available for ordering
                                    </Text>
                                    <Text style={styles.availabilitySubtitle}>
                                        Allow customers to order this item.
                                    </Text>
                                </View>

                                <Switch
                                    value={isAvailable}
                                    onValueChange={setIsAvailable}
                                    disabled={loading}
                                    trackColor={{
                                        false: COLORS.border,
                                        true: COLORS.red,
                                    }}
                                    thumbColor={
                                        isAvailable
                                            ? COLORS.gold
                                            : COLORS.muted
                                    }
                                />
                            </View>

                            <TouchableOpacity
                                onPress={handleCreateMenu}
                                disabled={loading}
                                style={[
                                    styles.createButton,
                                    loading && styles.createButtonLoading,
                                ]}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <ActivityIndicator color={COLORS.cream} />
                                ) : (
                                    <Ionicons
                                        name="add-circle-outline"
                                        size={21}
                                        color={COLORS.cream}
                                    />
                                )}

                                <Text style={styles.createButtonText}>
                                    {loading
                                        ? "Creating Menu..."
                                        : "Create Menu Item"}
                                </Text>

                                {!loading && (
                                    <Ionicons
                                        name="arrow-forward"
                                        size={17}
                                        color={COLORS.gold}
                                    />
                                )}
                            </TouchableOpacity>

                            <View style={styles.footerNote}>
                                <Ionicons
                                    name="shield-checkmark-outline"
                                    size={15}
                                    color={COLORS.muted}
                                />
                                <Text style={styles.footerNoteText}>
                                    Check your details before creating the item.
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.bottomCaption}>
                            DESI GRILL · MADE WITH FLAVOUR
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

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
    toastWrapper: {
        position: "absolute",
        top: 80,
        left: 20,
        right: 20,
        zIndex: 50,
    },
    scrollContent: {
        flexGrow: 1,
        alignItems: "center",
        paddingTop: 24,
        paddingBottom: 48,
        backgroundColor: COLORS.background,
    },
    content: {
        width: "100%",
    },
    backButton: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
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
        marginBottom: 24,
    },
    eyebrow: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 7,
        marginBottom: 13,
        borderRadius: 8,
        backgroundColor: COLORS.redLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    eyebrowText: {
        marginLeft: 6,
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 1.2,
    },
    pageTitle: {
        color: COLORS.cream,
        fontSize: 30,
        fontWeight: "900",
        letterSpacing: -0.6,
    },
    pageSubtitle: {
        marginTop: 8,
        color: COLORS.muted,
        fontSize: 13,
        lineHeight: 21,
        maxWidth: 560,
    },
    formCard: {
        padding: 20,
        borderRadius: 26,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 27,
    },
    headerIcon: {
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 13,
        borderRadius: 16,
        backgroundColor: COLORS.redLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    headerCopy: {
        flex: 1,
    },
    cardTitle: {
        color: COLORS.cream,
        fontSize: 17,
        fontWeight: "900",
    },
    cardSubtitle: {
        marginTop: 4,
        color: COLORS.muted,
        fontSize: 11,
    },
    field: {
        marginBottom: 22,
    },
    label: {
        marginBottom: 9,
        color: COLORS.cream,
        fontSize: 12,
        fontWeight: "800",
    },
    input: {
        minHeight: 54,
        width: "100%",
        paddingHorizontal: 15,
        paddingVertical: 14,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surfaceLight,
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "500",
    },
    multilineInput: {
        minHeight: 125,
        textAlignVertical: "top",
        paddingTop: 15,
    },
    categoryContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 9,
    },
    categoryChip: {
        paddingHorizontal: 15,
        paddingVertical: 11,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surfaceLight,
    },
    categoryChipSelected: {
        backgroundColor: COLORS.red,
        borderColor: COLORS.gold,
    },
    categoryText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "700",
    },
    categoryTextSelected: {
        color: COLORS.cream,
    },
    imagePreviewContainer: {
        padding: 10,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surfaceLight,
    },
    imagePreview: {
        width: "100%",
        height: 220,
        borderRadius: 12,
        backgroundColor: COLORS.background,
    },
    imageCaption: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 11,
        paddingHorizontal: 3,
    },
    imageCaptionText: {
        flex: 1,
        marginLeft: 7,
        color: COLORS.muted,
        fontSize: 11,
    },
    changeImageButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 12,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.redLight,
    },
    changeImageText: {
        marginLeft: 8,
        color: COLORS.gold,
        fontSize: 12,
        fontWeight: "800",
    },
    uploadArea: {
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
        paddingVertical: 28,
        borderRadius: 18,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: COLORS.gold,
        backgroundColor: COLORS.surfaceLight,
    },
    uploadIcon: {
        width: 58,
        height: 58,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 13,
        borderRadius: 18,
        backgroundColor: COLORS.redLight,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    uploadTitle: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "800",
    },
    uploadSubtitle: {
        marginTop: 6,
        color: COLORS.muted,
        fontSize: 11,
        textAlign: "center",
    },
    uploadButton: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 18,
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 12,
        backgroundColor: COLORS.red,
    },
    uploadButtonText: {
        marginLeft: 7,
        color: COLORS.cream,
        fontSize: 11,
        fontWeight: "800",
    },
    availabilityRow: {
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        marginBottom: 23,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surfaceLight,
    },
    availabilityIcon: {
        width: 38,
        height: 38,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 11,
        borderRadius: 12,
        backgroundColor: COLORS.background,
    },
    availabilityCopy: {
        flex: 1,
        paddingRight: 8,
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
    createButton: {
        minHeight: 55,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 17,
        borderRadius: 15,
        backgroundColor: COLORS.red,
        borderWidth: 1,
        borderColor: COLORS.gold,
        gap: 9,
    },
    createButtonLoading: {
        opacity: 0.7,
    },
    createButtonText: {
        flex: 1,
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
        textAlign: "center",
    },
    footerNote: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 18,
    },
    footerNoteText: {
        marginLeft: 7,
        color: COLORS.muted,
        fontSize: 10,
    },
    bottomCaption: {
        marginTop: 23,
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 2,
        textAlign: "center",
    },
});

export default AddMenu;
