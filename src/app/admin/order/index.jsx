
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import Navbar from "../../../components/Navbar";
import Toast from "../../../components/Toast";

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
  purple: "#B8A0E8",
};

// ========================================
// MAIN COMPONENT
// ========================================

const OrderList = () => {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    type: "success",
    message: "",
  });

  // ======================================
  // TOAST HANDLERS
  // ======================================

  const showToast = (type, message) => {
    setToast({
      visible: true,
      type,
      message,
    });
  };

  const hideToast = () => {
    setToast((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  // ======================================
  // ORDER STATUS COLORS
  // ======================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "Preparing":
        return {
          backgroundColor: "#42351F",
          borderColor: "#70582F",
          color: COLORS.gold,
          icon: "flame-outline",
        };

      case "Ready":
        return {
          backgroundColor: "#332840",
          borderColor: "#5E4676",
          color: COLORS.purple,
          icon: "checkmark-circle-outline",
        };

      case "Completed":
        return {
          backgroundColor: "#20392C",
          borderColor: "#365C46",
          color: COLORS.green,
          icon: "checkmark-done-circle-outline",
        };

      case "Cancelled":
        return {
          backgroundColor: "#402426",
          borderColor: COLORS.burgundy,
          color: COLORS.red,
          icon: "close-circle-outline",
        };

      default:
        return {
          backgroundColor: "#42351F",
          borderColor: "#70582F",
          color: COLORS.gold,
          icon: "time-outline",
        };
    }
  };

  // ======================================
  // FETCH ORDERS
  // ORIGINAL API LOGIC PRESERVED
  // ======================================

  const fetchOrders = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const url = process.env.EXPO_PUBLIC_GET_ALL_ORDERS_URL;

      if (!url) {
        throw new Error(
          "EXPO_PUBLIC_GET_ALL_ORDERS_URL is missing in .env."
        );
      }

      const response = await axios.get(url, {
        headers: {
          Accept: "application/json",
          ...(token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {}),
        },
        withCredentials: true,
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      console.log(
        "Fetch orders error:",
        error.response?.data || error.message
      );

      showToast(
        "error",
        error.response?.data?.message ||
          error.message ||
          "Failed to load orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ======================================
  // REFRESH ON FOCUS
  // ======================================

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchOrders();
    }, [fetchOrders])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  // ======================================
  // ORDER CARD
  // ======================================

  const renderOrder = ({ item }) => {
    const orderId = item._id || item.id;
    const orderItems = item.orderItems || [];
    const status = item.orderStatus || "Pending";
    const statusStyle = getStatusStyle(status);

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => {
          if (orderId) {
            router.push(`/admin/order/${orderId}`);
          } else {
            showToast("error", "Invalid order ID.");
          }
        }}
        className="mb-4 rounded-3xl border p-4"
        style={{
          backgroundColor: COLORS.surface,
          borderColor: COLORS.border,
        }}
      >
        {/* ORDER HEADER */}
        <View className="flex-row items-start">
          <View
            className="mr-3 h-13 w-13 items-center justify-center rounded-2xl"
            style={{
              width: 52,
              height: 52,
              backgroundColor: COLORS.surfaceAlt,
            }}
          >
            <Ionicons
              name="receipt-outline"
              size={25}
              color={COLORS.gold}
            />
          </View>

          <View className="flex-1">
            <Text
              className="text-base font-extrabold"
              style={{ color: COLORS.cream }}
            >
              Order #
              {String(orderId || "")
                .slice(-6)
                .toUpperCase()}
            </Text>

            <Text
              className="mt-1 text-xs"
              style={{ color: COLORS.muted }}
            >
              {orderItems.length}{" "}
              {orderItems.length === 1 ? "Product" : "Products"}
            </Text>
          </View>

          <View
            className="flex-row items-center rounded-full border px-3 py-2"
            style={{
              backgroundColor: statusStyle.backgroundColor,
              borderColor: statusStyle.borderColor,
            }}
          >
            <Ionicons
              name={statusStyle.icon}
              size={13}
              color={statusStyle.color}
            />

            <Text
              className="ml-1 text-xs font-extrabold"
              style={{ color: statusStyle.color }}
            >
              {status}
            </Text>
          </View>
        </View>

        {/* DIVIDER */}
        <View
          className="my-4 h-px"
          style={{
            backgroundColor: COLORS.border,
          }}
        />

        {/* ORDER DETAILS */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text
              className="text-xs font-medium"
              style={{ color: COLORS.muted }}
            >
              Total Amount
            </Text>

            <Text
              className="mt-1 text-lg font-extrabold"
              style={{ color: COLORS.gold }}
            >
              Rs.{" "}
              {(Number(item.totalAmount) || 0).toLocaleString()}
            </Text>
          </View>

          <View className="items-end">
            <Text
              className="text-xs font-medium"
              style={{ color: COLORS.muted }}
            >
              Payment Method
            </Text>

            <Text
              className="mt-1 text-xs font-bold"
              style={{ color: COLORS.cream }}
            >
              {item.paymentMethod || "Not specified"}
            </Text>
          </View>
        </View>

        <Text style={{ color: COLORS.gold, marginTop: 10 }}>Payment: {item.paymentMode === "demo" && item.demoPaymentReference ? "Demo confirmed (no money)" : item.paymentStatus || "Pending"}</Text>
        {/* VIEW ORDER */}
        <View
          className="mt-4 flex-row items-center justify-between rounded-2xl px-4 py-3"
          style={{
            backgroundColor: COLORS.surfaceAlt,
          }}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: COLORS.gold }}
          >
            View Order Details
          </Text>

          <Ionicons
            name="arrow-forward-outline"
            size={19}
            color={COLORS.gold}
          />
        </View>
      </TouchableOpacity>
    );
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

      {/* NAVBAR */}
      <View
        style={{
          backgroundColor: COLORS.background,
        }}
      >
        <Navbar />
      </View>

      <View className="flex-1 px-5 pt-6">
        {/* PAGE HEADER */}
        <View className="mb-6">
          <Text
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: COLORS.gold }}
          >
            DESIGRILL • ADMIN
          </Text>

          <Text
            className="mt-2 text-3xl font-extrabold"
            style={{ color: COLORS.cream }}
          >
            Order Management
          </Text>

          <Text
            className="mt-2 text-sm"
            style={{ color: COLORS.muted }}
          >
            Manage and track your restaurant orders.
          </Text>
        </View>

        {/* TOTAL ORDERS CARD */}
        <View
          className="mb-6 rounded-3xl border p-5"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          <View className="flex-row items-center">
            <View
              className="h-14 w-14 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: COLORS.surfaceAlt,
              }}
            >
              <Ionicons
                name="receipt-outline"
                size={28}
                color={COLORS.gold}
              />
            </View>

            <View className="ml-4 flex-1">
              <Text
                className="text-xs font-medium"
                style={{ color: COLORS.muted }}
              >
                Total Orders
              </Text>

              <Text
                className="mt-1 text-3xl font-extrabold"
                style={{ color: COLORS.cream }}
              >
                {orders.length}
              </Text>
            </View>

            <View
              className="h-10 w-10 items-center justify-center rounded-full"
              style={{
                backgroundColor: COLORS.surfaceAlt,
              }}
            >
              <Ionicons
                name="stats-chart-outline"
                size={20}
                color={COLORS.gold}
              />
            </View>
          </View>
        </View>

        {/* LIST HEADING */}
        <View className="mb-4 flex-row items-center justify-between">
          <Text
            className="text-lg font-extrabold"
            style={{ color: COLORS.cream }}
          >
            All Orders
          </Text>

          <Text
            className="text-xs font-bold"
            style={{ color: COLORS.gold }}
          >
            {orders.length}{" "}
            {orders.length === 1 ? "Order" : "Orders"}
          </Text>
        </View>

        {/* LOADING */}
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator
              size="large"
              color={COLORS.gold}
            />

            <Text
              className="mt-4 text-sm font-semibold"
              style={{ color: COLORS.muted }}
            >
              Loading orders...
            </Text>
          </View>
        ) : orders.length === 0 ? (
          /* EMPTY STATE */
          <View
            className="mb-6 flex-1 items-center justify-center rounded-3xl border px-5 py-12"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <View
              className="mb-5 h-20 w-20 items-center justify-center rounded-3xl"
              style={{
                backgroundColor: COLORS.surfaceAlt,
              }}
            >
              <Ionicons
                name="receipt-outline"
                size={38}
                color={COLORS.gold}
              />
            </View>

            <Text
              className="mb-2 text-xl font-extrabold"
              style={{ color: COLORS.cream }}
            >
              No Orders Found
            </Text>

            <Text
              className="text-center text-sm leading-6"
              style={{ color: COLORS.muted }}
            >
              Customer orders will appear here
              when they place an order.
            </Text>
          </View>
        ) : (
          /* ORDER LIST */
          <FlatList
            data={orders}
            keyExtractor={(item, index) =>
              item._id
                ? item._id.toString()
                : index.toString()
            }
            renderItem={renderOrder}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 40,
            }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={COLORS.gold}
                colors={[COLORS.gold]}
              />
            }
          />
        )}
      </View>

      {/* EXISTING TOAST COMPONENT */}
      <Toast
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={hideToast}
      />
    </SafeAreaView>
  );
};

export default OrderList;
