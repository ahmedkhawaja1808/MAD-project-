
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import {
    useFocusEffect,
    useLocalSearchParams,
    useRouter,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    ScrollView,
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

const ORDER_STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

// ========================================
// REUSABLE SECTION HEADER
// ========================================

const SectionHeader = ({ icon, title }) => {
  return (
    <View className="mb-5 flex-row items-center">
      <View
        className="mr-3 h-10 w-10 items-center justify-center rounded-xl"
        style={{
          backgroundColor: COLORS.surfaceAlt,
        }}
      >
        <Ionicons
          name={icon}
          size={21}
          color={COLORS.gold}
        />
      </View>

      <Text
        className="flex-1 text-lg font-extrabold"
        style={{ color: COLORS.cream }}
      >
        {title}
      </Text>
    </View>
  );
};

// ========================================
// REUSABLE INFO ROW
// ========================================

const InfoRow = ({ label, value, last = false }) => {
  return (
    <View
      className="flex-row items-start justify-between py-3"
      style={{
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: COLORS.border,
      }}
    >
      <Text
        className="mr-3 flex-1 text-sm"
        style={{ color: COLORS.muted }}
      >
        {label}
      </Text>

      <Text
        className="flex-1 text-right text-sm font-semibold"
        style={{ color: COLORS.cream }}
      >
        {value === undefined || value === null || value === ""
          ? "N/A"
          : String(value)}
      </Text>
    </View>
  );
};

// ========================================
// MAIN COMPONENT
// ========================================

const OrderDetails = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const orderId = Array.isArray(id) ? id[0] : id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    type: "success",
    message: "",
  });

  // ======================================
  // TOAST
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
  // FETCH ORDER
  // KEEP EXISTING API
  // ======================================

  const fetchOrder = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("token");
      const url = process.env.EXPO_PUBLIC_GET_ORDER_BY_ID_URL;

      if (!url) {
        throw new Error(
          "Order details API URL is missing from .env"
        );
      }

      const response = await axios.get(
        `${url.replace(/\/+$/, "")}/${orderId}`,
        {
          headers: {
            Accept: "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          withCredentials: true,
        }
      );

      setOrder(response.data.order);
    } catch (error) {
      console.log(
        "Fetch order error:",
        error.response?.data || error.message
      );

      setOrder(null);

      showToast(
        "error",
        error.response?.data?.message ||
          "Failed to fetch order details"
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOrder();
    }, [orderId])
  );

  // ======================================
  // UPDATE ORDER STATUS
  // KEEP EXISTING API
  // ======================================

  const updateStatus = async (orderStatus, confirmCashReceived = false) => {
    if (
      !order ||
      updating ||
      (!confirmCashReceived && order.orderStatus === orderStatus)
    ) {
      return;
    }

    try {
      setUpdating(true);

      const token = await AsyncStorage.getItem("token");
      const url =
        process.env.EXPO_PUBLIC_UPDATE_ORDER_STATUS_URL;

      if (!url) {
        throw new Error(
          "Order status API URL is missing from .env"
        );
      }

      const response = await axios.put(
        `${url.replace(/\/+$/, "")}/${order._id}`,
        confirmCashReceived ? { confirmCashReceived: true } : { orderStatus },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          withCredentials: true,
        }
      );

      setOrder((prev) => ({
        ...prev,
        ...response.data.order,
        user: prev.user,
        orderItems: prev.orderItems,
      }));

      showToast(
        "success",
        confirmCashReceived ? "Cash receipt confirmed" : "Order status updated successfully"
      );
    } catch (error) {
      console.log(
        "Update order status error:",
        error.response?.data || error.message
      );

      showToast(
        "error",
        error.response?.data?.message ||
          "Failed to update order status"
      );
    } finally {
      setUpdating(false);
    }
  };

  // ======================================
  // STATUS DESIGN
  // ======================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "Preparing":
        return {
          color: COLORS.gold,
          backgroundColor: "#42351F",
          borderColor: "#70582F",
          icon: "flame-outline",
        };

      case "Ready":
        return {
          color: COLORS.purple,
          backgroundColor: "#332840",
          borderColor: "#5E4676",
          icon: "checkmark-circle-outline",
        };

      case "Completed":
        return {
          color: COLORS.green,
          backgroundColor: "#20392C",
          borderColor: "#365C46",
          icon: "checkmark-done-circle-outline",
        };

      case "Cancelled":
        return {
          color: COLORS.red,
          backgroundColor: "#402426",
          borderColor: COLORS.burgundy,
          icon: "close-circle-outline",
        };

      default:
        return {
          color: COLORS.gold,
          backgroundColor: "#42351F",
          borderColor: "#70582F",
          icon: "time-outline",
        };
    }
  };

  const getPaymentColor = (status) => {
    if (status === "Paid") return COLORS.green;
    if (status === "Failed") return COLORS.red;
    return COLORS.gold;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "N/A"
      : parsedDate.toLocaleString("en-US", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });
  };

  const orderItems = order?.orderItems || [];
  const customer = order?.user;

  const currentStatus = order?.orderStatus || "Pending";
  const currentStatusStyle = getStatusStyle(currentStatus);

  // ======================================
  // MAIN SCREEN
  // ======================================

  return (
    <SafeAreaView
      className="flex-1"
      edges={["top"]}
      style={{ backgroundColor: COLORS.background }}
    >
      <StatusBar
        style="light"
        backgroundColor={COLORS.background}
        translucent={false}
      />

      {/* NAVBAR */}
      <View style={{ backgroundColor: COLORS.background }}>
        <Navbar />
      </View>

      <Toast
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={hideToast}
      />

      {/* LOADING */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <View
            className="mb-5 h-20 w-20 items-center justify-center rounded-3xl"
            style={{ backgroundColor: COLORS.surface }}
          >
            <Ionicons
              name="receipt-outline"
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
            style={{ color: COLORS.muted }}
          >
            Loading order details...
          </Text>
        </View>
      ) : !order ? (
        /* ERROR STATE */
        <View className="flex-1 items-center justify-center px-6">
          <View
            className="mb-5 h-20 w-20 items-center justify-center rounded-3xl"
            style={{ backgroundColor: COLORS.surface }}
          >
            <Ionicons
              name="alert-circle-outline"
              size={40}
              color={COLORS.red}
            />
          </View>

          <Text
            className="text-xl font-extrabold"
            style={{ color: COLORS.cream }}
          >
            Order Not Found
          </Text>

          <Text
            className="mt-3 text-center text-sm leading-6"
            style={{ color: COLORS.muted }}
          >
            This order could not be loaded or you may not
            have permission to view it.
          </Text>

          <TouchableOpacity
            onPress={() => router.back()}
            className="mt-7 flex-row items-center rounded-2xl px-7 py-4"
            style={{ backgroundColor: COLORS.gold }}
          >
            <Ionicons
              name="arrow-back"
              size={19}
              color={COLORS.background}
            />

            <Text
              className="ml-2 font-extrabold"
              style={{ color: COLORS.background }}
            >
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 22,
            paddingBottom: 60,
            width: "100%",
            maxWidth: 850,
            alignSelf: "center",
          }}
        >
          {/* BACK BUTTON */}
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
              Back to Orders
            </Text>
          </TouchableOpacity>

          {/* PAGE HEADING */}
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
              Order Details
            </Text>

            <Text
              className="mt-2 text-sm"
              style={{ color: COLORS.muted }}
            >
              Review and manage this customer order.
            </Text>
          </View>

          {/* ORDER SUMMARY CARD */}
          <View
            className="mb-5 rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: COLORS.muted }}
                >
                  Order Number
                </Text>

                <Text
                  className="mt-2 text-2xl font-extrabold"
                  style={{ color: COLORS.cream }}
                >
                  #{String(order._id || orderId || "")
                    .slice(-6)
                    .toUpperCase()}
                </Text>
              </View>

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
            </View>

            <View
              className="my-5 h-px"
              style={{ backgroundColor: COLORS.border }}
            />

            <Text
              className="mb-3 text-xs font-semibold"
              style={{ color: COLORS.muted }}
            >
              Current Order Status
            </Text>

            <View
              className="self-start flex-row items-center rounded-full border px-4 py-2"
              style={{
                backgroundColor:
                  currentStatusStyle.backgroundColor,
                borderColor: currentStatusStyle.borderColor,
              }}
            >
              <Ionicons
                name={currentStatusStyle.icon}
                size={17}
                color={currentStatusStyle.color}
              />

              <Text
                className="ml-2 text-xs font-extrabold"
                style={{ color: currentStatusStyle.color }}
              >
                {currentStatus}
              </Text>
            </View>

            <View className="mt-5 flex-row items-center">
              <Ionicons
                name="calendar-outline"
                size={16}
                color={COLORS.muted}
              />

              <Text
                className="ml-2 text-xs"
                style={{ color: COLORS.muted }}
              >
                {formatDate(order.createdAt)}
              </Text>
            </View>
          </View>

          {/* CUSTOMER DETAILS */}
          <View
            className="mb-5 rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <SectionHeader
              icon="person-outline"
              title="Customer Details"
            />

            <InfoRow
              label="Customer Name"
              value={customer?.name}
            />

            <InfoRow
              label="Email Address"
              value={customer?.email}
            />

            <View className="pt-3">
              <Text
                className="mb-2 text-sm"
                style={{ color: COLORS.muted }}
              >
                Delivery Address
              </Text>

              <View
                className="rounded-2xl p-4"
                style={{
                  backgroundColor: COLORS.surfaceAlt,
                }}
              >
                <View className="flex-row items-start">
                  <Ionicons
                    name="location-outline"
                    size={20}
                    color={COLORS.gold}
                  />

                  <Text
                    className="ml-3 flex-1 text-sm leading-6"
                    style={{ color: COLORS.cream }}
                  >
                    {order.deliveryAddress || "No address provided"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* ORDERED PRODUCTS */}
          <View
            className="mb-5 rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <SectionHeader
              icon="fast-food-outline"
              title="Ordered Products"
            />

            {orderItems.length === 0 ? (
              <View
                className="items-center rounded-2xl p-6"
                style={{ backgroundColor: COLORS.surfaceAlt }}
              >
                <Ionicons
                  name="restaurant-outline"
                  size={28}
                  color={COLORS.gold}
                />

                <Text
                  className="mt-3 text-sm"
                  style={{ color: COLORS.muted }}
                >
                  No products found.
                </Text>
              </View>
            ) : (
              orderItems.map((item, index) => {
                const menuItem = item.menuItem;
                const quantity = Number(item.quantity) || 0;
                const price = Number(item.price) || 0;

                return (
                  <View
                    key={String(
                      item._id || `${order._id}-${index}`
                    )}
                    className="py-4"
                    style={{
                      borderTopWidth: index > 0 ? 1 : 0,
                      borderTopColor: COLORS.border,
                    }}
                  >
                    <View className="flex-row items-center">
                      <View
                        className="mr-3 h-12 w-12 items-center justify-center rounded-2xl"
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

                      <View className="flex-1">
                        <Text
                          className="text-sm font-bold"
                          style={{ color: COLORS.cream }}
                        >
                          {menuItem?.name ||
                            "Unavailable product"}
                        </Text>

                        <Text
                          className="mt-1 text-xs"
                          style={{ color: COLORS.muted }}
                        >
                          Rs. {price.toLocaleString()} ×{" "}
                          {quantity}
                        </Text>
                      </View>

                      <Text
                        className="text-sm font-extrabold"
                        style={{ color: COLORS.gold }}
                      >
                        Rs.{" "}
                        {(price * quantity).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}

            {/* TOTAL */}
            <View
              className="mt-3 flex-row items-center justify-between pt-5"
              style={{
                borderTopWidth: 1,
                borderTopColor: COLORS.border,
              }}
            >
              <Text
                className="text-base font-bold"
                style={{ color: COLORS.cream }}
              >
                Total Amount
              </Text>

              <Text
                className="text-xl font-extrabold"
                style={{ color: COLORS.gold }}
              >
                Rs.{" "}
                {(Number(order.totalAmount) || 0).toLocaleString()}
              </Text>
            </View>
          </View>

          {/* PAYMENT DETAILS */}
          <View
            className="mb-5 rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <SectionHeader
              icon="card-outline"
              title="Payment Details"
            />

            <InfoRow
              label="Payment Method"
              value={order.paymentMethod}
            />

            <View className="flex-row items-center justify-between pt-4">
              <Text
                className="text-sm"
                style={{ color: COLORS.muted }}
              >
                Payment Status
              </Text>

              <View
                className="rounded-full px-3 py-2"
                style={{
                  backgroundColor:
                    order.paymentStatus === "Paid"
                      ? "#20392C"
                      : order.paymentStatus === "Failed"
                      ? "#402426"
                      : "#42351F",
                }}
              >
                <Text
                  className="text-xs font-extrabold"
                  style={{
                    color: getPaymentColor(
                      order.paymentStatus
                    ),
                  }}
                >
                  {order.paymentMode === "demo" && order.demoPaymentReference ? "Demo confirmed (no money)" : order.paymentStatus || "Pending"}
                </Text>
              </View>
            </View>
          </View>

          {order.paymentMode === "demo" && order.demoPaymentReference && (
            <Text style={{ color: COLORS.gold, marginBottom: 12 }}>Demo reference: {order.demoPaymentReference}. No real payment collected.</Text>
          )}
          {order.paymentMethod === "Cash On Delivery" && order.paymentStatus !== "Paid" && order.orderStatus !== "Cancelled" && (
            <TouchableOpacity disabled={updating} onPress={() => updateStatus(null, true)} style={{ backgroundColor: COLORS.green, padding: 15, borderRadius: 12, marginBottom: 16 }}>
              <Text style={{ color: COLORS.background, fontWeight: "bold", textAlign: "center" }}>Confirm Cash Received</Text>
            </TouchableOpacity>
          )}
          {/* UPDATE ORDER STATUS */}
          <View
            className="rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <SectionHeader
              icon="sync-outline"
              title="Update Order Status"
            />

            <Text
              className="mb-4 text-xs leading-5"
              style={{ color: COLORS.muted }}
            >
              Only managers can update order status.
              Select a new status below.
            </Text>

            {ORDER_STATUSES.map((status) => {
              const selected =
                order.orderStatus === status;

              const statusStyle = getStatusStyle(status);

              return (
                <TouchableOpacity
                  key={status}
                  disabled={updating || selected || (status === "Completed" && order.paymentStatus !== "Paid" && !(order.paymentMode === "demo" && order.demoPaymentReference))}
                  onPress={() => updateStatus(status)}
                  activeOpacity={0.85}
                  className="mb-3 flex-row items-center justify-between rounded-2xl border p-4"
                  style={{
                    backgroundColor: selected
                      ? COLORS.surfaceAlt
                      : COLORS.surface,
                    borderColor: selected
                      ? COLORS.gold
                      : COLORS.border,
                    opacity:
                      updating && !selected ? 0.5 : 1,
                  }}
                >
                  <View className="flex-row items-center">
                    <View
                      className="mr-3 h-10 w-10 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor:
                          statusStyle.backgroundColor,
                      }}
                    >
                      <Ionicons
                        name={statusStyle.icon}
                        size={20}
                        color={statusStyle.color}
                      />
                    </View>

                    <View>
                      <Text
                        className="text-sm font-bold"
                        style={{
                          color: selected
                            ? COLORS.gold
                            : COLORS.cream,
                        }}
                      >
                        {status}
                      </Text>

                      {selected && (
                        <Text
                          className="mt-1 text-xs"
                          style={{ color: COLORS.muted }}
                        >
                          Current Status
                        </Text>
                      )}
                    </View>
                  </View>

                  {selected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={23}
                      color={COLORS.gold}
                    />
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={19}
                      color={COLORS.muted}
                    />
                  )}
                </TouchableOpacity>
              );
            })}

            {updating && (
              <View className="mt-2 flex-row items-center justify-center py-3">
                <ActivityIndicator
                  size="small"
                  color={COLORS.gold}
                />

                <Text
                  className="ml-3 text-xs"
                  style={{ color: COLORS.muted }}
                >
                  Updating order status...
                </Text>
              </View>
            )}
          </View>

          {/* BRAND FOOTER */}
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
      )}
    </SafeAreaView>
  );
};

export default OrderDetails;
