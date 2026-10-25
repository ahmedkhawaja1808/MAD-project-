
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";

import {
    ActivityIndicator,
    Platform,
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
};

// ========================================
// REUSABLE DETAIL ROW
// ========================================

const DetailRow = ({ icon, label, value, last = false }) => {
  const displayValue =
    value === null ||
    value === undefined ||
    value === ""
      ? "Not provided"
      : String(value);

  return (
    <View
      className="flex-row items-center py-4"
      style={{
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: COLORS.border,
      }}
    >
      <View
        className="mr-3 h-12 w-12 items-center justify-center rounded-2xl"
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

      <View className="flex-1">
        <Text
          className="mb-1 text-xs font-medium"
          style={{ color: COLORS.muted }}
        >
          {label}
        </Text>

        <Text
          className="text-sm font-bold"
          style={{ color: COLORS.cream }}
          selectable
        >
          {displayValue}
        </Text>
      </View>
    </View>
  );
};

// ========================================
// MAIN COMPONENT
// ========================================

const ReservationDetails = () => {
  const { id } = useLocalSearchParams();

  const router = useRouter();

  const reservationId = Array.isArray(id)
    ? id[0]
    : id;

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    type: "success",
    message: "",
  });

  // ======================================
  // TOAST HANDLERS
  // ======================================

  const showToast = useCallback((type, message) => {
    setToast({
      visible: true,
      type,
      message,
    });
  }, []);

  const hideToast = useCallback(() => {
    setToast((previous) => ({
      ...previous,
      visible: false,
    }));
  }, []);

  // ======================================
  // FETCH RESERVATION
  // ORIGINAL API LOGIC PRESERVED
  // ======================================

  const getReservation = useCallback(async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        showToast(
          "error",
          "Please log in again to continue."
        );
        return;
      }

      const baseUrl =
        process.env.EXPO_PUBLIC_GET_RESERVATION_BY_ID_URL;

      if (!baseUrl || !reservationId) {
        throw new Error(
          "Reservation URL or ID is missing."
        );
      }

      const response = await axios.get(
        `${baseUrl}/${reservationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          timeout: 20000,
        }
      );

      const data = response.data?.reservation;

      if (!data) {
        throw new Error(
          "Reservation details were not found."
        );
      }

      setReservation(data);
    } catch (error) {
      console.error(
        "Error fetching reservation:",
        error.response?.data || error.message
      );

      showToast(
        "error",
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch reservation details."
      );
    } finally {
      setLoading(false);
    }
  }, [reservationId, showToast]);

  useEffect(() => {
    if (reservationId) {
      getReservation();
    } else {
      setLoading(false);
      showToast(
        "error",
        "Reservation ID is missing."
      );
    }
  }, [reservationId, getReservation, showToast]);

  // ======================================
  // UPDATE RESERVATION STATUS
  // ORIGINAL API LOGIC PRESERVED
  // ======================================

  const updateStatus = async (newStatus) => {
    if (updating) return;

    try {
      setUpdating(true);

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        showToast(
          "error",
          "Please log in again."
        );
        return;
      }

      const baseUrl =
        process.env.EXPO_PUBLIC_UPDATE_RESERVATION_STATUS_URL;

      if (!baseUrl || !reservationId) {
        throw new Error(
          "Reservation update URL or ID is missing."
        );
      }

      const response = await axios.put(
        `${baseUrl}/${reservationId}`,
        {
          status: newStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          timeout: 20000,
        }
      );

      setReservation((previous) => ({
        ...previous,
        ...(response.data?.reservation || {}),
        status:
          response.data?.reservation?.status ||
          newStatus,
      }));

      showToast(
        "success",
        response.data?.message ||
          `Reservation ${newStatus.toLowerCase()} successfully.`
      );
    } catch (error) {
      console.error(
        "Error updating reservation:",
        error.response?.data || error.message
      );

      showToast(
        "error",
        error.response?.data?.message ||
          "Failed to update reservation status."
      );
    } finally {
      setUpdating(false);
    }
  };

  // ======================================
  // CONFIRM ACTION
  // ======================================

  const confirmStatusUpdate = (newStatus) => {
    const message =
      newStatus === "Confirmed"
        ? "Confirm this reservation?"
        : "Cancel this reservation?";

    if (Platform.OS === "web") {
      if (
        typeof window !== "undefined" &&
        window.confirm(message)
      ) {
        updateStatus(newStatus);
      }

      return;
    }

    // Preserve the original native behavior.
    updateStatus(newStatus);
  };

  // ======================================
  // HELPERS
  // ======================================

  const formatDate = (date) => {
    if (!date) return "Not provided";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? String(date)
      : parsedDate.toLocaleDateString("en-US", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
  };

  const getTableName = () => {
    if (!reservation?.table) {
      return "Not assigned";
    }

    if (typeof reservation.table === "string") {
      return reservation.table;
    }

    return (
      reservation.table.tableNumber ||
      reservation.table.number ||
      reservation.table.name ||
      reservation.table._id ||
      "Assigned"
    );
  };

  const status = reservation?.status || "Pending";

  const normalizedStatus = String(status).toLowerCase();

  const isConfirmed = normalizedStatus === "confirmed";
  const isCancelled = normalizedStatus === "cancelled";
  const isCompleted = normalizedStatus === "completed";

  const statusColor =
    isCancelled
      ? COLORS.red
      : isConfirmed || isCompleted
      ? COLORS.green
      : COLORS.gold;

  const statusBackground =
    isCancelled
      ? "#402426"
      : isConfirmed || isCompleted
      ? "#20392C"
      : "#433621";

  const statusIcon =
    isCancelled
      ? "close-circle"
      : isConfirmed
      ? "checkmark-circle"
      : isCompleted
      ? "checkmark-done-circle"
      : "time";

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
            style={{ color: COLORS.muted }}
          >
            Loading reservation details...
          </Text>
        </View>
      ) : !reservation ? (
        /* ERROR STATE */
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
            style={{ color: COLORS.cream }}
          >
            Unable to Load Reservation
          </Text>

          <Text
            className="mt-3 text-center text-sm leading-6"
            style={{ color: COLORS.muted }}
          >
            We couldn't load your reservation details.
            Please try again.
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={getReservation}
            className="mt-7 flex-row items-center rounded-2xl px-8 py-4"
            style={{
              backgroundColor: COLORS.gold,
            }}
          >
            <Ionicons
              name="refresh-outline"
              size={19}
              color={COLORS.background}
            />

            <Text
              className="ml-2 font-extrabold"
              style={{ color: COLORS.background }}
            >
              Try Again
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.back()}
            className="mt-4 px-4 py-3"
          >
            <Text
              className="font-semibold"
              style={{ color: COLORS.muted }}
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
            paddingBottom: 55,
            maxWidth: 850,
            width: "100%",
            alignSelf: "center",
          }}
        >
          {/* BACK BUTTON */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.back()}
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
              Back to Reservations
            </Text>
          </TouchableOpacity>

          {/* SCREEN HEADING */}
          <View className="mb-6">
            <Text
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: COLORS.gold }}
            >
              DESIGRILL • DINE IN
            </Text>

            <Text
              className="mt-2 text-3xl font-extrabold"
              style={{ color: COLORS.cream }}
            >
              Reservation Details
            </Text>

            <Text
              className="mt-2 text-sm leading-6"
              style={{ color: COLORS.muted }}
            >
              Your dining experience, all in one place.
            </Text>
          </View>

          {/* STATUS HERO */}
          <View
            className="mb-5 rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <View className="flex-row items-center justify-between">
              <View
                className="h-14 w-14 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: statusBackground,
                }}
              >
                <Ionicons
                  name={statusIcon}
                  size={29}
                  color={statusColor}
                />
              </View>

              <View
                className="flex-row items-center rounded-full px-4 py-2"
                style={{
                  backgroundColor: statusBackground,
                }}
              >
                <View
                  className="mr-2 h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: statusColor,
                  }}
                />

                <Text
                  className="text-xs font-extrabold uppercase"
                  style={{ color: statusColor }}
                >
                  {status}
                </Text>
              </View>
            </View>

            <Text
              className="mt-5 text-xl font-extrabold"
              style={{ color: COLORS.cream }}
            >
              {getTableName()}
            </Text>

            <Text
              className="mt-2 text-sm"
              style={{ color: COLORS.muted }}
            >
              {formatDate(reservation.date)}
              {" • "}
              {reservation.startTime || "Time not set"}
            </Text>

            <View
              className="my-5 h-px"
              style={{
                backgroundColor: COLORS.border,
              }}
            />

            <Text
              className="mb-1 text-xs font-bold uppercase tracking-widest"
              style={{ color: COLORS.muted }}
            >
              Reservation ID
            </Text>

            <Text
              className="text-xs font-semibold"
              style={{ color: COLORS.cream }}
              selectable
            >
              {reservation._id || reservationId}
            </Text>
          </View>

          {/* DETAILS CARD */}
          <View
            className="rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <View className="mb-2 flex-row items-center">
              <Ionicons
                name="receipt-outline"
                size={22}
                color={COLORS.gold}
              />

              <Text
                className="ml-2 text-lg font-extrabold"
                style={{ color: COLORS.cream }}
              >
                Booking Information
              </Text>
            </View>

            <DetailRow
              icon="person-outline"
              label="Customer"
              value={
                reservation.user?.name ||
                reservation.user?.email
              }
            />

            <DetailRow
              icon="mail-outline"
              label="Email Address"
              value={reservation.user?.email}
            />

            <DetailRow
              icon="calendar-outline"
              label="Reservation Date"
              value={formatDate(reservation.date)}
            />

            <DetailRow
              icon="time-outline"
              label="Start Time"
              value={reservation.startTime}
            />

            <DetailRow
              icon="hourglass-outline"
              label="End Time"
              value={reservation.endTime}
            />

            <DetailRow
              icon="restaurant-outline"
              label="Reserved Table"
              value={getTableName()}
            />

            <DetailRow
              icon="people-outline"
              label="Number of Guests"
              value={
                reservation.numberOfGuests ??
                reservation.guests ??
                reservation.numberOfPeople ??
                reservation.people
              }
            />

            <DetailRow
              icon="calendar-clear-outline"
              label="Created At"
              value={formatDate(reservation.createdAt)}
              last={!reservation.specialRequests}
            />

            {Boolean(reservation.specialRequests) && (
              <DetailRow
                icon="chatbubble-ellipses-outline"
                label="Special Requests"
                value={reservation.specialRequests}
                last
              />
            )}
          </View>

          {/* MANAGE RESERVATION */}
          <View
            className="mt-5 rounded-3xl border p-5"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: COLORS.border,
            }}
          >
            <View className="flex-row items-center">
              <Ionicons
                name="settings-outline"
                size={23}
                color={COLORS.gold}
              />

              <Text
                className="ml-2 text-lg font-extrabold"
                style={{ color: COLORS.cream }}
              >
                Manage Reservation
              </Text>
            </View>

            <Text
              className="mb-5 mt-2 text-xs leading-5"
              style={{ color: COLORS.muted }}
            >
              View or update the status of this reservation.
            </Text>

            {isCancelled || isCompleted ? (
              <View
                className="flex-row items-center rounded-2xl p-4"
                style={{
                  backgroundColor: statusBackground,
                }}
              >
                <Ionicons
                  name={
                    isCancelled
                      ? "close-circle"
                      : "checkmark-circle"
                  }
                  size={24}
                  color={statusColor}
                />

                <Text
                  className="ml-3 flex-1 text-sm font-semibold"
                  style={{ color: COLORS.cream }}
                >
                  {isCancelled
                    ? "This reservation has been cancelled."
                    : "This reservation is completed."}
                </Text>
              </View>
            ) : (
              <>
                {/* CONFIRM BUTTON */}
                {!isConfirmed && (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() =>
                      confirmStatusUpdate("Confirmed")
                    }
                    disabled={updating}
                    className="min-h-14 flex-row items-center justify-center rounded-2xl p-4"
                    style={{
                      backgroundColor: COLORS.gold,
                      opacity: updating ? 0.6 : 1,
                    }}
                  >
                    {updating ? (
                      <ActivityIndicator
                        color={COLORS.background}
                      />
                    ) : (
                      <>
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={21}
                          color={COLORS.background}
                        />

                        <Text
                          className="ml-2 font-extrabold"
                          style={{ color: COLORS.background }}
                        >
                          Confirm Reservation
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}

                {/* CANCEL BUTTON */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() =>
                    confirmStatusUpdate("Cancelled")
                  }
                  disabled={updating}
                  className={`min-h-14 flex-row items-center justify-center rounded-2xl p-4 ${
                    !isConfirmed ? "mt-3" : ""
                  }`}
                  style={{
                    backgroundColor: COLORS.burgundy,
                    opacity: updating ? 0.6 : 1,
                  }}
                >
                  {updating && isConfirmed ? (
                    <ActivityIndicator
                      color={COLORS.cream}
                    />
                  ) : (
                    <>
                      <Ionicons
                        name="close-circle-outline"
                        size={21}
                        color={COLORS.cream}
                      />

                      <Text
                        className="ml-2 font-extrabold"
                        style={{ color: COLORS.cream }}
                      >
                        Cancel Reservation
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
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

      {/* ORIGINAL TOAST COMPONENT */}
      <Toast
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={hideToast}
      />
    </SafeAreaView>
  );
};

export default ReservationDetails;
