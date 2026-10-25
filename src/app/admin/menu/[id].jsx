import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../../components/Navbar";
import Toast from "../../../components/Toast";

const MenuItemDetails = () => {
    const params = useLocalSearchParams();
    const cleanId = Array.isArray(params.id) ? params.id[0] : params.id;
    const router = useRouter();

    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [removeImage, setRemoveImage] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        price: "",
        category: "",
        description: "",
        isAvailable: true,
        image: null,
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

    const getApiUrl = process.env.EXPO_PUBLIC_MENU_URL;
    const updateApiUrl = process.env.EXPO_PUBLIC_UPDATE_MENU_URL;
    const deleteApiUrl = process.env.EXPO_PUBLIC_DELETE_MENU_URL;

    const getEndpoint = (baseUrl) =>
        `${baseUrl.replace(/\/$/, "")}/${encodeURIComponent(cleanId)}`;

    const mapMenuItem = (data) => {
        const menuItem = Array.isArray(data) ? data[0] : data;

        if (!menuItem?._id) return false;

        setItem(menuItem);
        setFormData({
            name: menuItem.name || "",
            price: String(menuItem.price ?? ""),
            category: menuItem.category || "",
            description: menuItem.description || "",
            isAvailable: menuItem.isAvailable !== false,
            image: menuItem.image || null,
        });

        setRemoveImage(false);
        return true;
    };

    const fetchMenuItem = useCallback(async () => {
        if (!cleanId || !getApiUrl) {
            setLoading(false);
            return false;
        }

        try {
            const token = await AsyncStorage.getItem("token");

            const response = await axios.get(getEndpoint(getApiUrl), {
                headers: {
                    Accept: "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                withCredentials: true,
            });

            const data =
                response.data?.data ??
                response.data?.menuItem ??
                response.data?.item ??
                response.data;

            const mapped = mapMenuItem(data);

            if (!mapped) setItem(null);

            return mapped;
        } catch (error) {
            console.error(
                "Fetch menu item error:",
                error.response?.data || error.message
            );

            showToast(
                "error",
                error.response?.data?.message ||
                    "Unable to load menu item details."
            );

            return false;
        } finally {
            setLoading(false);
        }
    }, [cleanId, getApiUrl]);

    useEffect(() => {
        fetchMenuItem();
    }, [fetchMenuItem]);

    const handlePickImage = async () => {
        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                showToast("error", "Photo library permission is required.");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets?.length) {
                const asset = result.assets[0];
                const extension =
                    asset.uri.split(".").pop()?.split("?")[0] || "jpg";

                setFormData((prev) => ({
                    ...prev,
                    image: {
                        uri: asset.uri,
                        name:
                            asset.fileName ||
                            `menu-${cleanId}.${extension}`,
                        type: asset.mimeType || `image/${extension}`,
                    },
                }));

                setRemoveImage(false);
            }
        } catch (error) {
            console.error("Image picker error:", error);
            showToast("error", "Unable to select image.");
        }
    };

    const handleRemoveImage = () => {
        setFormData((prev) => ({ ...prev, image: null }));
        setRemoveImage(true);
    };

    const handleSaveUpdate = async () => {
        if (!formData.name.trim() || formData.price === "") {
            showToast("error", "Name and price are required.");
            return;
        }

        if (
            !Number.isFinite(Number(formData.price)) ||
            Number(formData.price) < 0
        ) {
            showToast("error", "Please enter a valid price.");
            return;
        }

        if (!cleanId || !updateApiUrl || !getApiUrl) {
            showToast("error", "API URL or product ID is missing.");
            return;
        }

        setUpdating(true);

        try {
            const token = await AsyncStorage.getItem("token");

            if (!token) {
                showToast("error", "Please log in again.");
                return;
            }

            const payload = new FormData();

            payload.append("name", formData.name.trim());
            payload.append("price", String(Number(formData.price)));
            payload.append("category", formData.category);
            payload.append("description", formData.description);
            payload.append("isAvailable", String(formData.isAvailable));

            if (formData.image?.uri && !formData.image?.url) {
                payload.append("image", {
                    uri: formData.image.uri,
                    name: formData.image.name || `menu-${cleanId}.jpg`,
                    type: formData.image.type || "image/jpeg",
                });
            }

            if (removeImage) {
                payload.append("removeImage", "true");
            }

            const response = await axios.put(
                getEndpoint(updateApiUrl),
                payload,
                {
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    withCredentials: true,
                }
            );

            if (
                response.status !== 200 ||
                response.data?.success === false
            ) {
                throw new Error(
                    response.data?.message ||
                        "The server rejected the update."
                );
            }

            const refreshed = await fetchMenuItem();

            if (!refreshed) {
                showToast(
                    "error",
                    "Update response received, but reloading the saved item failed."
                );
                return;
            }

            setIsEditing(false);
            showToast("success", "Menu item updated successfully!");
        } catch (error) {
            console.error("Update failed:", {
                url: error.config?.url,
                status: error.response?.status,
                response: error.response?.data,
                message: error.message,
            });

            showToast(
                "error",
                error.response?.data?.message ||
                    error.message ||
                    "Failed to update menu item."
            );
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            "Delete Menu Item",
            "Are you sure you want to delete this product? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        if (!deleteApiUrl) {
                            showToast("error", "Delete API URL is missing.");
                            return;
                        }

                        try {
                            setDeleting(true);

                            const token =
                                await AsyncStorage.getItem("token");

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
                                    response.data?.message ||
                                        "Failed to delete item."
                                );
                                return;
                            }

                            showToast(
                                "success",
                                "Menu item deleted successfully!"
                            );

                            setTimeout(() => router.back(), 1500);
                        } catch (error) {
                            console.error(
                                "Delete menu item error:",
                                error.response?.data || error.message
                            );

                            showToast(
                                "error",
                                error.response?.data?.message ||
                                    "Failed to delete item."
                            );
                        } finally {
                            setDeleting(false);
                        }
                    },
                },
            ]
        );
    };

    const cancelEditing = async () => {
        setIsEditing(false);
        setRemoveImage(false);
        await fetchMenuItem();
    };

    const displayImageUrl =
        item?.image?.url ||
        (typeof item?.image === "string" ? item.image : null);

    const editPreviewUri =
        formData.image?.uri ||
        formData.image?.url ||
        (!removeImage ? displayImageUrl : null);

    const startEditing = () => {
        setRemoveImage(false);
        setIsEditing(true);
    };

    const inputClass =
        "mb-5 min-h-12 rounded-xl border border-[#49332A] bg-[#302421] px-4 py-3 text-[13px] text-[#FFF8ED]";

    const labelClass =
        "mb-2 text-xs font-extrabold text-[#FFF8ED]";

    if (loading) {
        return (
            <SafeAreaView
                className="flex-1 bg-[#171313]"
                edges={["top"]}
            >
                <StatusBar style="light" backgroundColor="#171313" />

                <View className="border-b border-[#49332A] bg-[#241C1A]">
                    <Navbar />
                </View>

                <View className="flex-1 items-center justify-center bg-[#171313]">
                    <ActivityIndicator size="large" color="#D4A853" />
                    <Text className="mt-4 text-xs text-[#C4B9AE]">
                        Loading product details...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!item) {
        return (
            <SafeAreaView
                className="flex-1 bg-[#171313]"
                edges={["top"]}
            >
                <StatusBar style="light" backgroundColor="#171313" />

                <View className="border-b border-[#49332A] bg-[#241C1A]">
                    <Navbar />
                </View>

                <View className="flex-1 items-center justify-center bg-[#171313] px-7">
                    <View className="mb-5 h-20 w-20 items-center justify-center rounded-3xl border border-[#49332A] bg-[#401D1D]">
                        <Ionicons
                            name="alert-circle-outline"
                            size={37}
                            color="#E87979"
                        />
                    </View>

                    <Text className="text-center text-xl font-black text-[#FFF8ED]">
                        Product Not Found
                    </Text>

                    <Text className="mt-3 text-center text-xs leading-5 text-[#C4B9AE]">
                        This item may have been removed or the details could not be loaded.
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.back()}
                        activeOpacity={0.85}
                        className="mt-6 flex-row items-center justify-center gap-2 rounded-xl bg-[#8B1E24] px-6 py-3"
                    >
                        <Ionicons
                            name="arrow-back"
                            size={17}
                            color="#FFF8ED"
                        />
                        <Text className="text-xs font-extrabold text-[#FFF8ED]">
                            Go Back
                        </Text>
                    </TouchableOpacity>
                </View>

                <Toast
                    visible={toast.visible}
                    type={toast.type}
                    message={toast.message}
                    onHide={hideToast}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            className="flex-1 bg-[#171313]"
            edges={["top"]}
        >
            <StatusBar style="light" backgroundColor="#171313" />

            <View className="border-b border-[#49332A] bg-[#241C1A]">
                <Navbar />
            </View>

            <KeyboardAwareScrollView
                className="flex-1 bg-[#171313]"
                contentContainerStyle={{
                    paddingHorizontal: 18,
                    paddingTop: 22,
                    paddingBottom: 35,
                    width: "100%",
                    maxWidth: 886,
                    alignSelf: "center",
                }}
                enableOnAndroid
                enableAutomaticScroll
                extraScrollHeight={40}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity
                    onPress={() => router.back()}
                    activeOpacity={0.8}
                    className="mb-5 self-start flex-row items-center gap-2 rounded-xl border border-[#49332A] bg-[#241C1A] px-4 py-3"
                >
                    <Ionicons
                        name="arrow-back"
                        size={18}
                        color="#D4A853"
                    />
                    <Text className="text-[11px] font-extrabold text-[#D4A853]">
                        Back to Management
                    </Text>
                </TouchableOpacity>

                {!isEditing ? (
                    <View className="h-64 w-full overflow-hidden rounded-[21px] border border-[#49332A] bg-[#241C1A]">
                        {displayImageUrl ? (
                            <Image
                                source={{ uri: displayImageUrl }}
                                className="h-full w-full"
                                resizeMode="cover"
                            />
                        ) : (
                            <View className="flex-1 items-center justify-center">
                                <Ionicons
                                    name="fast-food-outline"
                                    size={52}
                                    color="#D4A853"
                                />
                                <Text className="mt-3 text-xs text-[#C4B9AE]">
                                    No image available
                                </Text>
                            </View>
                        )}

                        <View className="absolute bottom-3 left-3 flex-row items-center gap-2 rounded-lg border border-[#49332A] bg-[#171313] px-3 py-2">
                            <Ionicons
                                name="restaurant-outline"
                                size={13}
                                color="#FFF8ED"
                            />
                            <Text className="text-[9px] font-black tracking-widest text-[#FFF8ED]">
                                DESI GRILL MENU
                            </Text>
                        </View>
                    </View>
                ) : (
                    <View className="mb-5">
                        <Text className={labelClass}>Product Image</Text>

                        {editPreviewUri ? (
                            <View className="h-60 overflow-hidden rounded-[20px] border border-[#49332A] bg-[#241C1A]">
                                <Image
                                    source={{ uri: editPreviewUri }}
                                    className="h-full w-full"
                                    resizeMode="cover"
                                />

                                <View className="absolute bottom-3 right-3 flex-row gap-2">
                                    <TouchableOpacity
                                        onPress={handlePickImage}
                                        activeOpacity={0.85}
                                        className="flex-row items-center gap-1 rounded-xl bg-[#8B1E24] px-3 py-2"
                                    >
                                        <Ionicons
                                            name="camera-outline"
                                            size={16}
                                            color="#FFF8ED"
                                        />
                                        <Text className="text-[10px] font-extrabold text-[#FFF8ED]">
                                            Change
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={handleRemoveImage}
                                        activeOpacity={0.85}
                                        className="flex-row items-center gap-1 rounded-xl bg-[#702526] px-3 py-2"
                                    >
                                        <Ionicons
                                            name="trash-outline"
                                            size={16}
                                            color="#FFF8ED"
                                        />
                                        <Text className="text-[10px] font-extrabold text-[#FFF8ED]">
                                            Remove
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <TouchableOpacity
                                onPress={handlePickImage}
                                activeOpacity={0.85}
                                className="h-40 items-center justify-center rounded-[20px] border border-dashed border-[#D4A853] bg-[#241C1A]"
                            >
                                <Ionicons
                                    name="image-outline"
                                    size={36}
                                    color="#D4A853"
                                />
                                <Text className="mt-3 text-xs font-extrabold text-[#D4A853]">
                                    Tap to add product image
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {!isEditing ? (
                    <View className="mt-5 overflow-hidden rounded-[21px] border border-[#49332A] bg-[#241C1A] p-5">
                        <View className="mb-5 h-1 w-12 rounded-full bg-[#D4A853]" />

                        <View className="flex-row items-start justify-between gap-3">
                            <Text className="flex-1 text-[22px] font-black leading-7 text-[#FFF8ED]">
                                {item.name}
                            </Text>

                            <Text className="text-lg font-black text-[#D4A853]">
                                Rs. {item.price}
                            </Text>
                        </View>

                        <View className="mt-4 flex-row flex-wrap items-center gap-2">
                            <View className="rounded-lg border border-[#49332A] bg-[#3B2E1B] px-3 py-2">
                                <Text className="text-[11px] font-extrabold text-[#D4A853]">
                                    {item.category || "General"}
                                </Text>
                            </View>

                            <View
                                className={`flex-row items-center gap-2 rounded-lg border px-3 py-2 ${
                                    item.isAvailable === false
                                        ? "border-[#713333] bg-[#401D1D]"
                                        : "border-[#34563C] bg-[#1E3328]"
                                }`}
                            >
                                <View
                                    className={`h-2 w-2 rounded-full ${
                                        item.isAvailable === false
                                            ? "bg-[#E87979]"
                                            : "bg-[#76C893]"
                                    }`}
                                />

                                <Text
                                    className={`text-[11px] font-extrabold ${
                                        item.isAvailable === false
                                            ? "text-[#E87979]"
                                            : "text-[#76C893]"
                                    }`}
                                >
                                    {item.isAvailable === false
                                        ? "Unavailable"
                                        : "Available"}
                                </Text>
                            </View>
                        </View>

                        <View className="mt-6 border-t border-[#49332A] pt-5">
                            <Text className="text-[10px] font-black tracking-widest text-[#D4A853]">
                                DESCRIPTION
                            </Text>

                            <Text className="mt-3 text-[13px] leading-6 text-[#C4B9AE]">
                                {item.description ||
                                    "No description provided."}
                            </Text>
                        </View>

                        <View className="mt-5 border-t border-[#49332A] pt-4">
                            <Text className="text-[9px] font-black tracking-widest text-[#C4B9AE]">
                                ITEM ID
                            </Text>

                            <Text className="mt-2 text-[11px] text-[#FFF8ED]">
                                {String(item._id || cleanId)}
                            </Text>
                        </View>
                    </View>
                ) : (
                    <View className="mt-1 rounded-[21px] border border-[#49332A] bg-[#241C1A] p-5">
                        <View className="mb-6 h-1 w-12 rounded-full bg-[#D4A853]" />

                        <View className="mb-6 flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl border border-[#49332A] bg-[#3B2E1B]">
                                <Ionicons
                                    name="create-outline"
                                    size={21}
                                    color="#D4A853"
                                />
                            </View>

                            <View className="flex-1">
                                <Text className="text-[17px] font-black text-[#FFF8ED]">
                                    Edit Product Details
                                </Text>
                                <Text className="mt-1 text-[11px] text-[#C4B9AE]">
                                    Update your menu item information
                                </Text>
                            </View>
                        </View>

                        <Text className={labelClass}>Item Name</Text>
                        <TextInput
                            value={formData.name}
                            onChangeText={(value) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    name: value,
                                }))
                            }
                            className={inputClass}
                            placeholder="Enter item name"
                            placeholderTextColor="#95877C"
                        />

                        <Text className={labelClass}>Price (Rs.)</Text>
                        <TextInput
                            value={formData.price}
                            onChangeText={(value) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    price: value,
                                }))
                            }
                            keyboardType="decimal-pad"
                            className={inputClass}
                            placeholder="Enter price"
                            placeholderTextColor="#95877C"
                        />

                        <Text className={labelClass}>Category</Text>
                        <TextInput
                            value={formData.category}
                            onChangeText={(value) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    category: value,
                                }))
                            }
                            className={inputClass}
                            placeholder="Enter category"
                            placeholderTextColor="#95877C"
                        />

                        <Text className={labelClass}>Availability</Text>
                        <TouchableOpacity
                            onPress={() =>
                                setFormData((prev) => ({
                                    ...prev,
                                    isAvailable: !prev.isAvailable,
                                }))
                            }
                            activeOpacity={0.85}
                            className={`mb-5 flex-row items-center justify-between gap-3 rounded-xl border p-4 ${
                                formData.isAvailable
                                    ? "border-[#34563C] bg-[#1E3328]"
                                    : "border-[#713333] bg-[#401D1D]"
                            }`}
                        >
                            <View className="flex-1">
                                <Text className="text-xs font-extrabold text-[#FFF8ED]">
                                    {formData.isAvailable
                                        ? "Available to Customers"
                                        : "Unavailable"}
                                </Text>

                                <Text className="mt-1 text-[10px] leading-4 text-[#C4B9AE]">
                                    {formData.isAvailable
                                        ? "This item can be ordered."
                                        : "This item is hidden from ordering."}
                                </Text>
                            </View>

                            <Ionicons
                                name={
                                    formData.isAvailable
                                        ? "checkmark-circle"
                                        : "close-circle"
                                }
                                size={23}
                                color={
                                    formData.isAvailable
                                        ? "#76C893"
                                        : "#E87979"
                                }
                            />
                        </TouchableOpacity>

                        <Text className={labelClass}>Description</Text>
                        <TextInput
                            value={formData.description}
                            onChangeText={(value) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    description: value,
                                }))
                            }
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            className="min-h-32 rounded-xl border border-[#49332A] bg-[#302421] px-4 py-3 text-[13px] text-[#FFF8ED]"
                            placeholder="Enter description"
                            placeholderTextColor="#95877C"
                        />
                    </View>
                )}
            </KeyboardAwareScrollView>

            <View className="flex-row items-center gap-3 border-t border-[#49332A] bg-[#171313] px-4 py-3">
                {!isEditing ? (
                    <>
                        <TouchableOpacity
                            onPress={startEditing}
                            className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-[#A94343] bg-[#8B1E24] px-2"
                            activeOpacity={0.85}
                        >
                            <Ionicons
                                name="create-outline"
                                size={18}
                                color="#FFF8ED"
                            />
                            <Text className="text-[11px] font-extrabold text-[#FFF8ED]">
                                Update Item
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleDelete}
                            disabled={deleting}
                            className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-[#994343] bg-[#702526] px-2"
                            activeOpacity={0.85}
                        >
                            {deleting ? (
                                <ActivityIndicator
                                    size="small"
                                    color="#FFF8ED"
                                />
                            ) : (
                                <>
                                    <Ionicons
                                        name="trash-outline"
                                        size={18}
                                        color="#FFF8ED"
                                    />
                                    <Text className="text-[11px] font-extrabold text-[#FFF8ED]">
                                        Delete Item
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity
                            onPress={handleSaveUpdate}
                            disabled={updating}
                            className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-[#A94343] bg-[#8B1E24] px-2"
                            activeOpacity={0.85}
                        >
                            {updating ? (
                                <ActivityIndicator
                                    size="small"
                                    color="#FFF8ED"
                                />
                            ) : (
                                <>
                                    <Ionicons
                                        name="checkmark-circle-outline"
                                        size={18}
                                        color="#FFF8ED"
                                    />
                                    <Text className="text-[11px] font-extrabold text-[#FFF8ED]">
                                        Save Changes
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={cancelEditing}
                            disabled={updating}
                            className="min-h-12 flex-1 items-center justify-center rounded-xl border border-[#49332A] bg-[#241C1A] px-2"
                            activeOpacity={0.85}
                        >
                            <Text className="text-xs font-extrabold text-[#C4B9AE]">
                                Cancel
                            </Text>
                        </TouchableOpacity>
                    </>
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

export default MenuItemDetails;