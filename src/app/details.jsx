
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";

import {
    ActivityIndicator,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import { useCart } from "../context/CartContext";

// ========================================
// DESIGRILL THEME
// ========================================

const COLORS = {
  background: "#171313",
  surface: "#241C1A",
  surfaceAlt: "#30241F",
  gold: "#D4A853",
  cream: "#FFF8ED",
  muted: "#9B8E84",
  border: "#49332A",
  burgundy: "#8B1E24",
  green: "#62B987",
  red: "#E87979",
};

// ========================================
// EXISTING API
// ========================================

const MENU_URL =
  process.env.EXPO_PUBLIC_MENU_URL ||
  process.env.EXPO_PUBLIC_GET_MENU_URL;

// ========================================
// MAIN COMPONENT
// ========================================

const MenuItemDetail = () => {
  const params = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { addToCart } = useCart();

  const id = Array.isArray(params.id)
    ? params.id[0]
    : params.id;

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const [toast, setToast] = useState({
    visible: false,
    type: "success",
    message: "",
  });

  const navigationTimer = useRef(null);

  // ======================================
  // TOAST HELPERS
  // ======================================

  const showToast = (
    message,
    type = "success"
  ) => {
    setToast({
      visible: true,
      type,
      message,
    });
  };

  const hideToast = () => {
    setToast((current) => ({
      ...current,
      visible: false,
    }));
  };

  // ======================================
  // FETCH MENU ITEM
  // ======================================

  useEffect(() => {
    let active = true;

    const fetchItemById = async () => {
      if (!id || !MENU_URL) {
        if (active) {
          setItem(null);
          setLoading(false);
        }

        return;
      }

      try {
        if (active) {
          setLoading(true);
        }

        const url = `${MENU_URL.replace(
          /\/+$/,
          ""
        )}/${encodeURIComponent(id)}`;

        const response = await axios.get(url, {
          headers: {
            Accept: "application/json",
          },
        });

        const responseData =
          response.data?.data ??
          response.data?.menuItem ??
          response.data?.item ??
          response.data;

        const menuItem = Array.isArray(responseData)
          ? responseData[0]
          : responseData;

        if (active) {
          setItem(
            menuItem &&
              (menuItem._id || menuItem.id)
              ? menuItem
              : null
          );
        }
      } catch (error) {
        console.error(
          "[DesiGrill] Fetch menu item error:",
          error.response?.data ||
            error.message
        );

        if (active) {
          setItem(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchItemById();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    return () => {
      if (navigationTimer.current) {
        clearTimeout(navigationTimer.current);
      }
    };
  }, []);

  // ======================================
  // ADD TO BUCKET
  // ======================================

  const handleAddToBucket = () => {
    if (
      !item ||
      item.isAvailable === false
    ) {
      return;
    }

    addToCart(item);

    showToast(
      `${item.name} added to your bucket.`,
      "success"
    );

    navigationTimer.current = setTimeout(() => {
      hideToast();
      router.push("/bucket");
    }, 1000);
  };

  // ======================================
  // ORDER NOW
  // ======================================

  const handleOrderNow = () => {
    if (
      !item ||
      item.isAvailable === false
    ) {
      return;
    }

    const productId =
      item._id || item.id;

    if (!productId) {
      showToast(
        "Product ID is missing.",
        "error"
      );
      return;
    }

    const imageUrl =
      typeof item.image === "string"
        ? item.image
        : item.image?.url ||
          item.image?.secure_url ||
          "";

    showToast(
      `${item.name || "Product"} selected for ordering`,
      "success"
    );

    navigationTimer.current = setTimeout(() => {
      hideToast();

      router.push({
        pathname: "/ordernow/[id]",
        params: {
          id: String(productId),
          name: item.name || "",
          price: String(item.price ?? 0),
          imageUrl,
        },
      });
    }, 1000);
  };

  // ======================================
  // PRODUCT HELPERS
  // ======================================

  const imageUrl =
    typeof item?.image === "string"
      ? item.image
      : item?.image?.url ||
        item?.image?.secure_url ||
        "";

  const isAvailable =
    item?.isAvailable !== false;

  const price = Number(item?.price);

  const formattedPrice =
    item?.price === undefined ||
    item?.price === null ||
    !Number.isFinite(price)
      ? "N/A"
      : price.toLocaleString("en-PK");

  // ======================================
  // HEADER
  // ======================================

  const renderBackButton = () => (
    <TouchableOpacity
      onPress={() => router.back()}
      activeOpacity={0.85}
      className="mb-6 flex-row items-center self-start rounded-2xl border px-4 py-3"
      style={{
        backgroundColor: COLORS.surface,
        borderColor: COLORS.border,
      }}
    >
      <Ionicons
        name="arrow-back"
        size={19}
        color={COLORS.gold}
      />

      <Text
        className="ml-2 text-sm font-bold"
        style={{ color: COLORS.gold }}
      >
        Back to Menu
      </Text>
    </TouchableOpacity>
  );

  // ======================================
  // MAIN SCREEN
  // ======================================

  return (
    <SafeAreaView
      className="flex-1"
      edges={["top", "left", "right"]}
      style={{
        backgroundColor: COLORS.background,
      }}
    >
      <StatusBar
        style="light"
        backgroundColor={COLORS.background}
        translucent={false}
      />

      {/* NAVBAR */}
      <View
        style={{
          backgroundColor: COLORS.background,
        }}
      >
        <Navbar />
      </View>

      {/* TOAST */}
      <Toast
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={hideToast}
      />

      {/* LOADING STATE */}
      {loading ? (
        <View className="flex-1 items-center justify-center px-6">
          <View
            className="mb-5 h-20 w-20 items-center justify-center rounded-3xl"
            style={{
              backgroundColor: COLORS.surface,
            }}
          >
            <Ionicons
              name="restaurant-outline"
              size={38}
              color={COLORS.gold}
            />
          </View>

          <ActivityIndicator
            size="large"
            color={COLORS.gold}
          />

          <Text
            className="mt-4 text-sm font-semibold"
            style={{
              color: COLORS.muted,
            }}
          >
            Loading your delicious choice...
          </Text>
        </View>
      ) : !item ? (
        /* ERROR / EMPTY STATE */
        <View className="flex-1 items-center justify-center px-6">
          <View
            className="mb-5 h-20 w-20 items-center justify-center rounded-3xl border"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <Ionicons
              name="alert-circle-outline"
              size={38}
              color={COLORS.red}
            />
          </View>

          <Text
            className="text-center text-xl font-extrabold"
            style={{
              color: COLORS.cream,
            }}
          >
            Item Not Found
          </Text>

          <Text
            className="mt-3 text-center text-sm leading-6"
            style={{
              color: COLORS.muted,
            }}
          >
            This menu item may have been removed
            or its details could not be loaded.
          </Text>

          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.85}
            className="mt-7 flex-row items-center rounded-2xl px-7 py-4"
            style={{
              backgroundColor: COLORS.gold,
            }}
          >
            <Ionicons
              name="arrow-back"
              size={19}
              color={COLORS.background}
            />

            <Text
              className="ml-2 font-extrabold"
              style={{
                color: COLORS.background,
              }}
            >
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 24,
              paddingBottom: 35,
              width: "100%",
              maxWidth: 650,
              alignSelf: "center",
            }}
          >
            {renderBackButton()}

            {/* PAGE INTRODUCTION */}
            <View className="mb-5">
              <Text
                className="text-xs font-bold uppercase tracking-widest"
                style={{
                  color: COLORS.gold,
                }}
              >
                DESIGRILL • OUR MENU
              </Text>

              <Text
                className="mt-2 text-3xl font-extrabold"
                style={{
                  color: COLORS.cream,
                }}
              >
                Food Details
              </Text>

              <Text
                className="mt-2 text-sm"
                style={{
                  color: COLORS.muted,
                }}
              >
                Authentic flavors, freshly prepared.
              </Text>
            </View>

            {/* PRODUCT IMAGE */}
            <View
              className="overflow-hidden rounded-3xl border"
              style={{
                backgroundColor: COLORS.surface,
                borderColor: COLORS.border,
              }}
            >
              {imageUrl ? (
                <Image
                  source={{ uri: imageUrl }}
                  className="h-64 w-full"
                  resizeMode="cover"
                />
              ) : (
                <View
                  className="h-64 items-center justify-center"
                  style={{
                    backgroundColor: COLORS.surfaceAlt,
                  }}
                >
                  <Ionicons
                    name="fast-food-outline"
                    size={56}
                    color={COLORS.gold}
                  />

                  <Text
                    className="mt-3 text-xs"
                    style={{
                      color: COLORS.muted,
                    }}
                  >
                    No image available
                  </Text>
                </View>
              )}

              {/* IMAGE BRAND LABEL */}
              <View
                className="absolute bottom-3 left-3 flex-row items-center rounded-xl border px-3 py-2"
                style={{
                  backgroundColor: COLORS.background,
                  borderColor: COLORS.border,
                }}
              >
                <Ionicons
                  name="flame-outline"
                  size={16}
                  color={COLORS.gold}
                />

                <Text
                  className="ml-2 text-xs font-extrabold"
                  style={{
                    color: COLORS.cream,
                  }}
                >
                  DESIGRILL SPECIAL
                </Text>
              </View>
            </View>

            {/* PRODUCT DETAILS CARD */}
            <View
              className="mt-5 rounded-3xl border p-5"
              style={{
                backgroundColor: COLORS.surface,
                borderColor: COLORS.border,
              }}
            >
              {/* GOLD ACCENT */}
              <View
                className="mb-5 h-1 w-12 rounded-full"
                style={{
                  backgroundColor: COLORS.gold,
                }}
              />

              {/* PRODUCT NAME */}
              <Text
                className="text-2xl font-extrabold leading-8"
                style={{
                  color: COLORS.cream,
                }}
              >
                {item.name || "Menu Item"}
              </Text>

              {/* PRICE */}
              <View className="mt-4 flex-row items-center justify-between">
                <Text
                  className="text-sm"
                  style={{
                    color: COLORS.muted,
                  }}
                >
                  Price
                </Text>

                <Text
                  className="text-2xl font-extrabold"
                  style={{
                    color: COLORS.gold,
                  }}
                >
                  Rs. {formattedPrice}
                </Text>
              </View>

              {/* CATEGORY & AVAILABILITY */}
              <View className="mt-5 flex-row flex-wrap items-center">
                <View
                  className="mb-2 mr-2 flex-row items-center rounded-xl border px-3 py-2"
                  style={{
                    backgroundColor: COLORS.surfaceAlt,
                    borderColor: COLORS.border,
                  }}
                >
                  <Ionicons
                    name="restaurant-outline"
                    size={15}
                    color={COLORS.gold}
                  />

                  <Text
                    className="ml-2 text-xs font-bold"
                    style={{
                      color: COLORS.gold,
                    }}
                  >
                    {item.category || "General"}
                  </Text>
                </View>

                <View
                  className="mb-2 flex-row items-center rounded-xl border px-3 py-2"
                  style={{
                    backgroundColor: isAvailable
                      ? "#20392C"
                      : "#402426",
                    borderColor: isAvailable
                      ? "#365C46"
                      : COLORS.burgundy,
                  }}
                >
                  <View
                    className="mr-2 h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: isAvailable
                        ? COLORS.green
                        : COLORS.red,
                    }}
                  />

                  <Text
                    className="text-xs font-bold"
                    style={{
                      color: isAvailable
                        ? COLORS.green
                        : COLORS.red,
                    }}
                  >
                    {isAvailable
                      ? "Available"
                      : "Unavailable"}
                  </Text>
                </View>
              </View>

              {/* DESCRIPTION */}
              <View
                className="mt-5 border-t pt-5"
                style={{
                  borderTopColor: COLORS.border,
                }}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color={COLORS.gold}
                  />

                  <Text
                    className="ml-2 text-base font-extrabold"
                    style={{
                      color: COLORS.cream,
                    }}
                  >
                    Description
                  </Text>
                </View>

                <Text
                  className="mt-3 text-sm leading-6"
                  style={{
                    color: COLORS.muted,
                  }}
                >
                  {item.description ||
                    "No description provided."}
                </Text>
              </View>
            </View>

            {/* RESTAURANT BRAND CARD */}
            <View
              className="mt-5 flex-row items-center rounded-3xl border p-4"
              style={{
                backgroundColor: COLORS.surface,
                borderColor: COLORS.border,
              }}
            >
              <View
                className="mr-3 h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: COLORS.surfaceAlt,
                }}
              >
                <Ionicons
                  name="flame-outline"
                  size={24}
                  color={COLORS.gold}
                />
              </View>

              <View className="flex-1">
                <Text
                  className="text-sm font-extrabold"
                  style={{
                    color: COLORS.cream,
                  }}
                >
                  Made with Passion
                </Text>

                <Text
                  className="mt-1 text-xs"
                  style={{
                    color: COLORS.muted,
                  }}
                >
                  Authentic Taste. Premium Experience.
                </Text>
              </View>

              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color={COLORS.gold}
              />
            </View>
          </ScrollView>

          {/* BOTTOM ACTION BAR */}
          <View
            className="border-t px-5 pt-4"
            style={{
              backgroundColor: COLORS.background,
              borderTopColor: COLORS.border,
              paddingBottom: Math.max(
                insets.bottom,
                14
              ),
            }}
          >
            {!isAvailable && (
              <View
                className="mb-3 flex-row items-center justify-center rounded-xl px-3 py-2"
                style={{
                  backgroundColor: "#402426",
                }}
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={COLORS.red}
                />

                <Text
                  className="ml-2 text-xs font-semibold"
                  style={{
                    color: COLORS.red,
                  }}
                >
                  This item is currently unavailable
                </Text>
              </View>
            )}

            <View className="flex-row items-center">
              {/* ADD TO BUCKET */}
              <TouchableOpacity
                onPress={handleAddToBucket}
                disabled={!isAvailable}
                activeOpacity={0.85}
                className="mr-2 flex-1 flex-row items-center justify-center rounded-2xl border px-3 py-4"
                style={{
                  backgroundColor: COLORS.surface,
                  borderColor: COLORS.gold,
                  opacity: isAvailable ? 1 : 0.5,
                }}
              >
                <Ionicons
                  name="cart-outline"
                  size={19}
                  color={COLORS.gold}
                />

                <Text
                  className="ml-2 text-xs font-extrabold"
                  style={{
                    color: COLORS.gold,
                  }}
                >
                  Add to Bucket
                </Text>
              </TouchableOpacity>

              {/* ORDER NOW */}
              <TouchableOpacity
                onPress={handleOrderNow}
                disabled={!isAvailable}
                activeOpacity={0.85}
                className="ml-2 flex-1 flex-row items-center justify-center rounded-2xl px-3 py-4"
                style={{
                  backgroundColor: COLORS.burgundy,
                  opacity: isAvailable ? 1 : 0.5,
                }}
              >
                <Ionicons
                  name="flash-outline"
                  size={19}
                  color={COLORS.cream}
                />

                <Text
                  className="ml-2 text-xs font-extrabold"
                  style={{
                    color: COLORS.cream,
                  }}
                >
                  Order Now
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

export default MenuItemDetail;
