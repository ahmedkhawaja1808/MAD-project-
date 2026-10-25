
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "../../components/Toast";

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

const ORDER_URL =
  process.env.EXPO_PUBLIC_GET_ORDER_BY_ID_URL;

// ========================================
// ORDER NOW COMPONENT
// ========================================

const OrderNow = () => {
  const router = useRouter();

  const { id, name, price, imageUrl } =
    useLocalSearchParams();

  const productId = Array.isArray(id)
    ? id[0]
    : id;

  const productName = Array.isArray(name)
    ? name[0]
    : name;

  const productImage = Array.isArray(imageUrl)
    ? imageUrl[0]
    : imageUrl;

  const productPrice =
    Number(
      Array.isArray(price)
        ? price[0]
        : price
    ) || 0;

  const [quantity, setQuantity] = useState(1);

  const [
    deliveryAddress,
    setDeliveryAddress,
  ] = useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("Cash On Delivery");

  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });

  const totalAmount = productPrice * quantity;

  // ======================================
  // TOAST
  // ======================================

  const showToast = (
    message,
    type = "success"
  ) => {
    setToast({
      visible: true,
      message,
      type,
    });
  };

  const hideToast = () => {
    setToast((current) => ({
      ...current,
      visible: false,
    }));
  };

  // ======================================
  // NAVIGATION
  // ======================================

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  };

  // ======================================
  // PLACE ORDER
  // ORIGINAL API LOGIC PRESERVED
  // ======================================

  const placeOrder = async () => {
    if (!productId) {
      showToast(
        "Product information is missing.",
        "error"
      );
      return;
    }

    if (!deliveryAddress.trim()) {
      showToast(
        "Please enter your delivery address.",
        "error"
      );
      return;
    }

    try {
      setLoading(true);

      const token =
        await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert(
          "Sign In Required",
          "Please sign in or create an account to complete your order.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Sign In",
              onPress: () =>
                router.push("/signin"),
            },
          ]
        );

        return;
      }

      const response = await axios.post(
        ORDER_URL,
        {
          orderItems: [
            {
              menuItem: productId,
              quantity,
            },
          ],
          deliveryAddress:
            deliveryAddress.trim(),
          paymentMethod,
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
            "Content-Type":
              "application/json",
          },
          withCredentials: true,
        }
      );

      if (
        response.data?.success === false
      ) {
        throw new Error(
          response.data?.message ||
            "Unable to place your order."
        );
      }

      showToast(
        "Order placed successfully!",
        "success"
      );

      setTimeout(() => {
        router.replace("/(tabs)/order");
      }, 1200);
    } catch (error) {
      console.error(
        "Place order error:",
        error.response?.data ||
          error.message
      );

      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        Alert.alert(
          "Sign In Required",
          "Please sign in again to place your order.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Sign In",
              onPress: () =>
                router.push("/signin"),
            },
          ]
        );
      } else {
        showToast(
          error.response?.data?.message ||
            error.message ||
            "Something went wrong. Please try again.",
          "error"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // MAIN SCREEN
  // ======================================

  return (
    <SafeAreaView
      className="flex-1"
      edges={["top"]}
      style={{
        backgroundColor: COLORS.background,
      }}
    >
      <StatusBar
        style="light"
        backgroundColor={COLORS.background}
        translucent={false}
      />

      {/* TOAST */}
      <Toast
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={hideToast}
      />

      {/* HEADER */}
      <View
        className="flex-row items-center border-b px-5 py-4"
        style={{
          backgroundColor: COLORS.background,
          borderBottomColor: COLORS.border,
        }}
      >
        <TouchableOpacity
          onPress={handleGoBack}
          activeOpacity={0.85}
          className="mr-4 h-11 w-11 items-center justify-center rounded-2xl border"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          <Ionicons
            name="arrow-back"
            size={21}
            color={COLORS.gold}
          />
        </TouchableOpacity>

        <View className="flex-1">
          <Text
            className="text-lg font-extrabold"
            style={{ color: COLORS.cream }}
          >
            Order Now
          </Text>

          <Text
            className="mt-1 text-xs"
            style={{ color: COLORS.muted }}
          >
            Customize your delicious order
          </Text>
        </View>

        <View
          className="h-11 w-11 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: COLORS.surface,
          }}
        >
          <Ionicons
            name="bag-handle-outline"
            size={23}
            color={COLORS.gold}
          />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 60,
          width: "100%",
          maxWidth: 650,
          alignSelf: "center",
        }}
      >
        {/* PAGE INTRO */}
        <View className="mb-6">
          <Text
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: COLORS.gold }}
          >
            DESIGRILL • YOUR ORDER
          </Text>

          <Text
            className="mt-2 text-3xl font-extrabold"
            style={{ color: COLORS.cream }}
          >
            Almost Ready!
          </Text>

          <Text
            className="mt-2 text-sm leading-6"
            style={{ color: COLORS.muted }}
          >
            Just a few more details before we prepare
            something delicious for you.
          </Text>
        </View>

        {/* PRODUCT CARD */}
        <View
          className="overflow-hidden rounded-3xl border"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          {productImage ? (
            <Image
              source={{ uri: productImage }}
              className="h-56 w-full"
              resizeMode="cover"
            />
          ) : (
            <View
              className="h-56 items-center justify-center"
              style={{
                backgroundColor: COLORS.surfaceAlt,
              }}
            >
              <Ionicons
                name="fast-food-outline"
                size={60}
                color={COLORS.gold}
              />
            </View>
          )}

          <View className="p-5">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text
                  className="text-xl font-extrabold"
                  style={{ color: COLORS.cream }}
                >
                  {productName || "Selected Product"}
                </Text>

                <Text
                  className="mt-2 text-xs"
                  style={{ color: COLORS.muted }}
                >
                  Freshly prepared at DesiGrill
                </Text>
              </View>

              <View
                className="h-11 w-11 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: COLORS.surfaceAlt,
                }}
              >
                <Ionicons
                  name="restaurant-outline"
                  size={23}
                  color={COLORS.gold}
                />
              </View>
            </View>

            <View
              className="mt-5 flex-row items-center justify-between border-t pt-4"
              style={{ borderTopColor: COLORS.border }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: COLORS.muted }}
              >
                Price per item
              </Text>

              <Text
                className="text-xl font-extrabold"
                style={{ color: COLORS.gold }}
              >
                Rs. {productPrice.toLocaleString("en-PK")}
              </Text>
            </View>
          </View>
        </View>

        {/* QUANTITY */}
        <View
          className="mt-5 rounded-3xl border p-5"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          <View className="flex-row items-center">
            <Ionicons
              name="layers-outline"
              size={22}
              color={COLORS.gold}
            />

            <Text
              className="ml-3 text-lg font-extrabold"
              style={{ color: COLORS.cream }}
            >
              Select Quantity
            </Text>
          </View>

          <View className="mt-5 flex-row items-center justify-between">
            <Text
              className="text-sm"
              style={{ color: COLORS.muted }}
            >
              Number of items
            </Text>

            <View className="flex-row items-center">
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={quantity <= 1}
                onPress={() =>
                  setQuantity((current) =>
                    Math.max(1, current - 1)
                  )
                }
                className="h-11 w-11 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: COLORS.surfaceAlt,
                  borderColor: COLORS.border,
                  opacity: quantity <= 1 ? 0.5 : 1,
                }}
              >
                <Ionicons
                  name="remove"
                  size={21}
                  color={COLORS.gold}
                />
              </TouchableOpacity>

              <Text
                className="mx-5 text-lg font-extrabold"
                style={{ color: COLORS.cream }}
              >
                {quantity}
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  setQuantity((current) => current + 1)
                }
                className="h-11 w-11 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: COLORS.gold,
                }}
              >
                <Ionicons
                  name="add"
                  size={21}
                  color={COLORS.background}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* DELIVERY ADDRESS */}
        <View
          className="mt-5 rounded-3xl border p-5"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          <View className="mb-4 flex-row items-center">
            <Ionicons
              name="location-outline"
              size={22}
              color={COLORS.gold}
            />

            <Text
              className="ml-3 text-lg font-extrabold"
              style={{ color: COLORS.cream }}
            >
              Delivery Address
            </Text>
          </View>

          <Text
            className="mb-3 text-xs leading-5"
            style={{ color: COLORS.muted }}
          >
            Enter the complete address where you
            would like your food delivered.
          </Text>

          <TextInput
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            placeholder="House number, street, area, city..."
            placeholderTextColor={COLORS.muted}
            multiline
            textAlignVertical="top"
            className="min-h-28 rounded-2xl border px-4 py-4 text-sm"
            style={{
              backgroundColor: COLORS.surfaceAlt,
              borderColor: COLORS.border,
              color: COLORS.cream,
            }}
          />
        </View>

        {/* PAYMENT METHOD */}
        <View
          className="mt-5 rounded-3xl border p-5"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          <View className="mb-2 flex-row items-center">
            <Ionicons
              name="card-outline"
              size={22}
              color={COLORS.gold}
            />

            <Text
              className="ml-3 text-lg font-extrabold"
              style={{ color: COLORS.cream }}
            >
              Payment Method
            </Text>
          </View>

          <Text
            className="mb-4 text-xs"
            style={{ color: COLORS.muted }}
          >
            Choose how you would like to pay.
          </Text>

          {["Cash On Delivery", "Online"].map((method) => {
            const selected = paymentMethod === method;

            return (
              <TouchableOpacity
                key={method}
                activeOpacity={0.85}
                onPress={() => setPaymentMethod(method)}
                className="mb-3 flex-row items-center rounded-2xl border p-4"
                style={{
                  backgroundColor: selected
                    ? COLORS.surfaceAlt
                    : COLORS.surface,
                  borderColor: selected
                    ? COLORS.gold
                    : COLORS.border,
                }}
              >
                <View
                  className="mr-3 h-11 w-11 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: COLORS.surfaceAlt,
                  }}
                >
                  <Ionicons
                    name={
                      method === "Cash On Delivery"
                        ? "cash-outline"
                        : "card-outline"
                    }
                    size={22}
                    color={COLORS.gold}
                  />
                </View>

                <View className="flex-1">
                  <Text
                    className="text-sm font-bold"
                    style={{
                      color: selected
                        ? COLORS.gold
                        : COLORS.cream,
                    }}
                  >
                    {method}
                  </Text>

                  <Text
                    className="mt-1 text-xs"
                    style={{ color: COLORS.muted }}
                  >
                    {method === "Cash On Delivery"
                      ? "Pay when your food arrives"
                      : "Pay using an online method"}
                  </Text>
                </View>

                <Ionicons
                  name={
                    selected
                      ? "radio-button-on"
                      : "radio-button-off"
                  }
                  size={21}
                  color={
                    selected ? COLORS.gold : COLORS.muted
                  }
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ORDER SUMMARY */}
        <View
          className="mt-5 rounded-3xl border p-5"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          <View className="mb-5 flex-row items-center">
            <Ionicons
              name="receipt-outline"
              size={23}
              color={COLORS.gold}
            />

            <Text
              className="ml-3 text-lg font-extrabold"
              style={{ color: COLORS.cream }}
            >
              Order Summary
            </Text>
          </View>

          <View className="flex-row items-start justify-between">
            <Text
              className="mr-3 flex-1 text-sm"
              style={{ color: COLORS.muted }}
            >
              {productName || "Product"} × {quantity}
            </Text>

            <Text
              className="text-sm font-bold"
              style={{ color: COLORS.cream }}
            >
              Rs. {totalAmount.toLocaleString("en-PK")}
            </Text>
          </View>

          <View
            className="my-5 h-px"
            style={{ backgroundColor: COLORS.border }}
          />

          <View className="flex-row items-center justify-between">
            <Text
              className="text-base font-extrabold"
              style={{ color: COLORS.cream }}
            >
              Total Amount
            </Text>

            <Text
              className="text-2xl font-extrabold"
              style={{ color: COLORS.gold }}
            >
              Rs. {totalAmount.toLocaleString("en-PK")}
            </Text>
          </View>
        </View>

        {/* PLACE ORDER BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={placeOrder}
          disabled={loading}
          className="mt-6 min-h-16 flex-row items-center justify-center rounded-2xl px-4 py-5"
          style={{
            backgroundColor: COLORS.burgundy,
            opacity: loading ? 0.65 : 1,
          }}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={COLORS.cream}
            />
          ) : (
            <>
              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color={COLORS.cream}
              />

              <Text
                className="ml-2 text-base font-extrabold"
                style={{ color: COLORS.cream }}
              >
                Place Order · Rs.{" "}
                {totalAmount.toLocaleString("en-PK")}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text
          className="mt-4 text-center text-xs leading-5"
          style={{ color: COLORS.muted }}
        >
          Your order will be submitted securely
          to DesiGrill.
        </Text>

        {/* FOOTER */}
        <View className="mt-10 items-center">
          <Text
            className="text-xs font-extrabold tracking-widest"
            style={{ color: COLORS.gold }}
          >
            DESIGRILL
          </Text>

          <Text
            className="mt-2 text-xs"
            style={{ color: COLORS.muted }}
          >
            Authentic Taste. Premium Experience.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default OrderNow;
