
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import axios from "axios";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";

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
// YOUR BACKEND API
// ========================================

const API_BASE =
  "https://mad-backend-theta.vercel.app/api/v1";

// Keep your existing working table-list endpoint.
const TABLES_URL =
  process.env.EXPO_PUBLIC_TABLE_URL;

const AVAILABILITY_URL =
  `${API_BASE}/table/availability`;

const CREATE_RESERVATION_URL =
  `${API_BASE}/new/reservation`;

const OPENING_HOUR = 9;
const CLOSING_HOUR = 22;
const BOOKING_MINUTES = 60;

// ========================================
// HELPERS
// ========================================

const formatDate = (value) => {
  const year = value.getFullYear();

  const month = String(
    value.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    value.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatTime = (value) => {
  const hours = String(
    value.getHours()
  ).padStart(2, "0");

  const minutes = String(
    value.getMinutes()
  ).padStart(2, "0");

  return `${hours}:${minutes}`;
};

const displayTime = (value) => {
  return value.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const displayDate = (value) => {
  return value.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getInitialDateTime = () => {
  const value = new Date();

  value.setSeconds(0, 0);

  // Select a future 15-minute slot.
  value.setMinutes(
    Math.ceil((value.getMinutes() + 1) / 15) * 15
  );

  const minutes =
    value.getHours() * 60 +
    value.getMinutes();

  if (minutes < OPENING_HOUR * 60) {
    value.setHours(OPENING_HOUR, 0, 0, 0);
  } else if (
    minutes >
    CLOSING_HOUR * 60 - BOOKING_MINUTES
  ) {
    value.setDate(value.getDate() + 1);
    value.setHours(OPENING_HOUR, 0, 0, 0);
  }

  return value;
};

const getArray = (response) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.tables)) {
    return response.tables;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.tables)) {
    return response.data.tables;
  }

  if (
    Array.isArray(
      response?.data?.data?.tables
    )
  ) {
    return response.data.data.tables;
  }

  return [];
};

const getTableId = (table) => {
  return table?._id || table?.id;
};

const getTableName = (table) => {
  if (table?.tableNumber != null) {
    return `Table ${table.tableNumber}`;
  }

  return (
    table?.tableName ||
    table?.name ||
    "Restaurant Table"
  );
};

const getToken = async (user) => {
  return (
    user?.token ||
    (await AsyncStorage.getItem("token"))
  );
};

const getErrorMessage = (error) => {
  if (error?.response) {
    const status = error.response.status;

    const message =
      error.response.data?.message ||
      error.response.data?.error;

    return (
      message ||
      `Server returned HTTP ${status}`
    );
  }

  if (
    error?.code === "ECONNABORTED"
  ) {
    return "The server request timed out. Please try again.";
  }

  if (error?.request) {
    return "Unable to connect to the server. Check your internet connection.";
  }

  return error?.message || "Something went wrong.";
};

// ========================================
// MAIN COMPONENT
// ========================================

const Reservation = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] =
    useState(null);

  const [initialBooking] = useState(
    getInitialDateTime
  );

  const [selectedDate, setSelectedDate] =
    useState(
      () => new Date(initialBooking)
    );

  const [startDateTime, setStartDateTime] =
    useState(
      () => new Date(initialBooking)
    );

  const [guests, setGuests] = useState(2);

  const [
    specialRequests,
    setSpecialRequests,
  ] = useState("");

  const [pickerType, setPickerType] =
    useState(null);

  const [pickerValue, setPickerValue] =
    useState(new Date());

  const [loading, setLoading] =
    useState(true);

  const [checking, setChecking] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [
    showAvailabilityOptions,
    setShowAvailabilityOptions,
  ] = useState(false);

  const [reservedSlots, setReservedSlots] =
    useState([]);

  const [hasChecked, setHasChecked] =
    useState(false);

  const [availabilityMessage, setAvailabilityMessage] =
    useState("");

  // Combine chosen date with chosen time.
  const bookingStart = new Date(selectedDate);

  bookingStart.setHours(
    startDateTime.getHours(),
    startDateTime.getMinutes(),
    0,
    0
  );

  const bookingEnd = new Date(
    bookingStart.getTime() +
      BOOKING_MINUTES * 60000
  );

  const date = formatDate(selectedDate);
  const startTime = formatTime(bookingStart);
  const endTime = formatTime(bookingEnd);

  // ======================================
  // FETCH TABLES
  // ======================================

  const fetchTables = async () => {
    try {
      setLoading(true);

      if (!TABLES_URL) {
        throw new Error(
          "EXPO_PUBLIC_TABLE_URL is missing from your .env file."
        );
      }

      const token = await getToken(user);

      const response = await axios.get(
        TABLES_URL,
        {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
          timeout: 30000,
        }
      );

      const tableList = getArray(
        response.data
      );

      setTables(
        tableList.map((table) => ({
          ...table,
          slotStatus: null,
          unavailableReason: null,
        }))
      );
    } catch (error) {
      console.error(
        "[DesiGrill] Table loading:",
        error?.response?.data ||
          error.message
      );

      Alert.alert(
        "Unable to Load Tables",
        getErrorMessage(error)
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  // ======================================
  // RESET AVAILABILITY
  // ======================================

  const resetAvailability = () => {
    setHasChecked(false);
    setReservedSlots([]);
    setAvailabilityMessage("");

    setSelectedTable((current) =>
      current
        ? {
            ...current,
            slotStatus: null,
          }
        : null
    );

    setTables((current) =>
      current.map((table) => ({
        ...table,
        slotStatus: null,
        unavailableReason: null,
      }))
    );
  };

  // ======================================
  // PICKERS
  // ======================================

  const openPicker = (type) => {
    setPickerValue(
      type === "date"
        ? new Date(selectedDate)
        : new Date(startDateTime)
    );

    setPickerType(type);
  };

  const confirmPicker = (type, value) => {
    if (!value) {
      setPickerType(null);
      return;
    }

    if (type === "date") {
      const newDate = new Date(value);

      newDate.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (newDate < today) {
        Alert.alert(
          "Invalid Date",
          "Please select today or a future date."
        );

        setPickerType(null);
        return;
      }

      setSelectedDate(newDate);
    } else {
      const newTime = new Date(
        startDateTime
      );

      newTime.setHours(
        value.getHours(),
        value.getMinutes(),
        0,
        0
      );

      setStartDateTime(newTime);
    }

    resetAvailability();
    setPickerType(null);
  };

  // ======================================
  // VALIDATE BOOKING
  // ======================================

  const validateBooking = () => {
    const today = new Date();

    const selectedDay = new Date(
      selectedDate
    );

    selectedDay.setHours(0, 0, 0, 0);

    const todayDay = new Date();
    todayDay.setHours(0, 0, 0, 0);

    if (selectedDay < todayDay) {
      Alert.alert(
        "Invalid Date",
        "Please choose a future reservation date."
      );

      return false;
    }

    const startMinutes =
      bookingStart.getHours() * 60 +
      bookingStart.getMinutes();

    const endMinutes =
      startMinutes + BOOKING_MINUTES;

    if (
      startMinutes < OPENING_HOUR * 60 ||
      endMinutes > CLOSING_HOUR * 60
    ) {
      Alert.alert(
        "Outside Opening Hours",
        "Choose a one-hour slot between 9:00 AM and 10:00 PM."
      );

      return false;
    }

    if (
      bookingStart.getTime() <=
      today.getTime()
    ) {
      Alert.alert(
        "Invalid Time",
        "Please select a future start time."
      );

      return false;
    }

    if (
      !Number.isInteger(guests) ||
      guests < 1
    ) {
      Alert.alert(
        "Invalid Guest Count",
        "Please select at least one guest."
      );

      return false;
    }

    return true;
  };

  // ======================================
  // CHECK AVAILABILITY
  // ======================================

  const checkAvailability = async (
    table = selectedTable
  ) => {
    if (!validateBooking()) return;

    try {
      setChecking(true);
      setAvailabilityMessage("");
      setReservedSlots([]);
      setHasChecked(false);

      const params = {
        date,
        startTime,
        endTime,
        guests: Number(guests),
      };

      if (table) {
        params.tableId = getTableId(table);
      }

      console.log(
        "[DesiGrill] Availability request:",
        AVAILABILITY_URL,
        params
      );

      const token = await getToken(user);

      const response = await axios.get(
        AVAILABILITY_URL,
        {
          params,
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
          timeout: 30000,
        }
      );

      const data =
        response.data?.data ||
        response.data;

      if (data?.success === false) {
        throw new Error(
          data.message ||
            "Could not check availability."
        );
      }

      // SINGLE TABLE CHECK
      if (table) {
        const tableAvailable =
          data.available === true ||
          data.isAvailable === true ||
          (
            Array.isArray(
              data.availableTables
            ) &&
            data.availableTables.some(
              (item) =>
                String(
                  getTableId(item)
                ) ===
                String(
                  getTableId(table)
                )
            )
          );

        const updatedTable = {
          ...table,
          slotStatus: tableAvailable
            ? "available"
            : "reserved",
          unavailableReason:
            tableAvailable
              ? null
              : data.message ||
                "This table is not available.",
        };

        setSelectedTable(updatedTable);

        setTables((current) =>
          current.map((item) =>
            String(getTableId(item)) ===
            String(getTableId(table))
              ? updatedTable
              : item
          )
        );

        const conflicts =
          data.conflictingReservations ||
          data.reservedSlots ||
          [];

        setReservedSlots(
          Array.isArray(conflicts)
            ? conflicts
            : []
        );

        setAvailabilityMessage(
          data.message ||
            (
              tableAvailable
                ? "This table is available!"
                : "Table not available."
            )
        );
      } else {
        // ALL TABLES CHECK
        //
        // Backend may return:
        // tables: [
        //   {
        //     table: {...},
        //     available: true/false,
        //     reason: null/string
        //   }
        // ]

        if (
          Array.isArray(data.tables)
        ) {
          const updatedTables =
            data.tables
              .filter((result) => result.table)
              .map((result) => ({
                ...result.table,
                slotStatus:
                  result.available === true
                    ? "available"
                    : "reserved",
                unavailableReason:
                  result.reason || null,
              }));

          setTables(updatedTables);
        } else if (
          Array.isArray(
            data.availableTables
          )
        ) {
          const availableIds = new Set(
            data.availableTables.map(
              (item) =>
                String(
                  typeof item === "object"
                    ? getTableId(item)
                    : item
                )
            )
          );

          setTables((current) =>
            current.map((item) => ({
              ...item,
              slotStatus:
                availableIds.has(
                  String(
                    getTableId(item)
                  )
                )
                  ? "available"
                  : "reserved",
            }))
          );
        } else {
          throw new Error(
            "The server returned an unexpected availability response."
          );
        }

        setSelectedTable(null);

        setAvailabilityMessage(
          "Select an available table below to continue."
        );
      }

      setHasChecked(true);
    } catch (error) {
      console.error(
        "[DesiGrill] Availability error:",
        {
          status:
            error.response?.status,
          data:
            error.response?.data,
          message:
            error.message,
        }
      );

      Alert.alert(
        "Availability Error",
        getErrorMessage(error)
      );
    } finally {
      setChecking(false);
    }
  };

  // ======================================
  // OPEN BOOKING OPTIONS
  // ======================================

  const openTableOptions = (table) => {
    setSelectedTable(table);
    setReservedSlots([]);
    setAvailabilityMessage("");
    setShowAvailabilityOptions(true);
  };

  const openAllAvailability = () => {
    setSelectedTable(null);
    resetAvailability();
    setShowAvailabilityOptions(true);
  };

  // ======================================
  // MY RESERVATIONS
  // ======================================

  const openMyReservations = async () => {
    const token = await getToken(user);

    if (!token) {
      Alert.alert(
        "Sign In Required",
        "Please sign in to view your reservations.",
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

    router.push(
      "/account/reservations"
    );
  };

  // ======================================
  // CREATE RESERVATION
  // ======================================

  const createReservation = async () => {
    if (
      !selectedTable ||
      selectedTable.slotStatus !==
        "available"
    ) {
      Alert.alert(
        "Check Availability",
        "Please select an available table first."
      );

      return;
    }

    if (!validateBooking()) return;

    try {
      setSubmitting(true);

      const token = await getToken(user);

      if (!token) {
        Alert.alert(
          "Sign In Required",
          "Please sign in before making a reservation.",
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

      // Matches your reservation controller.
      // Backend calculates endTime.
      // Backend gets user ID from token.

      const payload = {
        table: getTableId(
          selectedTable
        ),
        date,
        startTime,
        guests: Number(guests),
        specialRequests:
          specialRequests.trim(),
      };

      const response = await axios.post(
        CREATE_RESERVATION_URL,
        payload,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
            "Content-Type":
              "application/json",
          },
          timeout: 30000,
        }
      );

      if (
        response.data?.success === false
      ) {
        throw new Error(
          response.data.message ||
            "Reservation failed."
        );
      }

      Alert.alert(
        "Reservation Submitted!",
        response.data?.message ||
          "Your reservation has been submitted successfully.",
        [
          {
            text: "Done",
            onPress: () => {
              setShowAvailabilityOptions(
                false
              );

              setSelectedTable(null);
              setSpecialRequests("");
              resetAvailability();
              fetchTables();
            },
          },
          {
            text: "My Reservations",
            onPress: () => {
              setShowAvailabilityOptions(
                false
              );

              router.push(
                "/account/reservations"
              );
            },
          },
        ]
      );
    } catch (error) {
      console.error(
        "[DesiGrill] Reservation error:",
        error.response?.data ||
          error.message
      );

      Alert.alert(
        "Reservation Failed",
        getErrorMessage(error)
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ======================================
  // TABLE STATUS COLOR
  // ======================================

  const getTableColor = (table) => {
    if (
      table.slotStatus === "available"
    ) {
      return COLORS.green;
    }

    if (
      table.slotStatus === "reserved"
    ) {
      return COLORS.red;
    }

    return COLORS.muted;
  };

  // ======================================
  // TABLE CARD
  // ======================================

  const renderTableCard = (
    table,
    index
  ) => {
    const statusColor =
      getTableColor(table);

    const isAvailable =
      table.slotStatus === "available";

    const isUnavailable =
      table.slotStatus === "reserved";

    return (
      <TouchableOpacity
        key={String(
          getTableId(table) ||
            `table-${index}`
        )}
        activeOpacity={0.85}
        onPress={() =>
          openTableOptions(table)
        }
        className="mb-4 w-[48%] items-center rounded-3xl border p-4"
        style={{
          backgroundColor:
            COLORS.surface,
          borderColor:
            COLORS.border,
          minHeight: 190,
        }}
      >
        <View
          className="mb-3 h-14 w-14 items-center justify-center rounded-2xl"
          style={{
            backgroundColor:
              COLORS.surfaceAlt,
          }}
        >
          <Ionicons
            name="restaurant-outline"
            size={27}
            color={COLORS.gold}
          />
        </View>

        <Text
          className="text-center text-sm font-extrabold"
          style={{
            color: COLORS.cream,
          }}
        >
          {getTableName(table)}
        </Text>

        <View className="mt-2 flex-row items-center">
          <Ionicons
            name="people-outline"
            size={14}
            color={COLORS.muted}
          />

          <Text
            className="ml-1 text-xs"
            style={{
              color: COLORS.muted,
            }}
          >
            {table.seats ?? "—"} Seats
          </Text>
        </View>

        <View className="mt-3 flex-row items-center">
          <View
            className="mr-2 h-2 w-2 rounded-full"
            style={{
              backgroundColor:
                statusColor,
            }}
          />

          <Text
            className="text-xs font-semibold"
            style={{
              color: statusColor,
            }}
          >
            {isAvailable
              ? "Available"
              : isUnavailable
                ? "Unavailable"
                : "Check Times"}
          </Text>
        </View>

        <View
          className="mt-3 w-full items-center rounded-xl py-2"
          style={{
            backgroundColor:
              COLORS.surfaceAlt,
          }}
        >
          <Text
            className="text-xs font-bold"
            style={{
              color: COLORS.gold,
            }}
          >
            {isAvailable
              ? "Reserve Now"
              : "Select Table"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // ======================================
  // BOOKING FORM
  // ======================================

  const renderBookingOptions = () => {
    return (
      <View
        className="mt-2 rounded-3xl border p-5"
        style={{
          backgroundColor:
            COLORS.surface,
          borderColor:
            COLORS.border,
        }}
      >
        {/* HEADING */}
        <View className="mb-5 flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text
              className="text-xl font-extrabold"
              style={{
                color: COLORS.cream,
              }}
            >
              {selectedTable
                ? `Reserve ${getTableName(selectedTable)}`
                : "Find Your Table"}
            </Text>

            <Text
              className="mt-2 text-xs leading-5"
              style={{
                color: COLORS.muted,
              }}
            >
              Choose your date, time,
              and number of guests.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              setShowAvailabilityOptions(
                false
              );

              setSelectedTable(null);
              resetAvailability();
            }}
            className="h-9 w-9 items-center justify-center rounded-full"
            style={{
              backgroundColor:
                COLORS.surfaceAlt,
            }}
          >
            <Ionicons
              name="close"
              size={20}
              color={COLORS.cream}
            />
          </TouchableOpacity>
        </View>

        {/* DATE */}
        <Text
          className="mb-2 text-xs font-bold uppercase tracking-widest"
          style={{
            color: COLORS.muted,
          }}
        >
          Reservation Date
        </Text>

        <TouchableOpacity
          activeOpacity={0.85}
          className="mb-5 flex-row items-center rounded-2xl border p-4"
          style={{
            backgroundColor:
              COLORS.surfaceAlt,
            borderColor:
              COLORS.border,
          }}
          onPress={() =>
            openPicker("date")
          }
        >
          <Ionicons
            name="calendar-outline"
            size={21}
            color={COLORS.gold}
          />

          <Text
            className="ml-3 flex-1 font-bold"
            style={{
              color: COLORS.cream,
            }}
          >
            {displayDate(
              selectedDate
            )}
          </Text>

          <Ionicons
            name="chevron-down"
            size={18}
            color={COLORS.muted}
          />
        </TouchableOpacity>

        {/* TIME */}
        <Text
          className="mb-2 text-xs font-bold uppercase tracking-widest"
          style={{
            color: COLORS.muted,
          }}
        >
          Start Time
        </Text>

        <TouchableOpacity
          activeOpacity={0.85}
          className="mb-5 flex-row items-center rounded-2xl border p-4"
          style={{
            backgroundColor:
              COLORS.surfaceAlt,
            borderColor:
              COLORS.border,
          }}
          onPress={() =>
            openPicker("time")
          }
        >
          <Ionicons
            name="time-outline"
            size={21}
            color={COLORS.gold}
          />

          <Text
            className="ml-3 flex-1 font-bold"
            style={{
              color: COLORS.cream,
            }}
          >
            {displayTime(
              bookingStart
            )}
          </Text>

          <Ionicons
            name="chevron-down"
            size={18}
            color={COLORS.muted}
          />
        </TouchableOpacity>

        {/* DURATION */}
        <View
          className="mb-5 flex-row items-center rounded-2xl p-4"
          style={{
            backgroundColor:
              COLORS.surfaceAlt,
          }}
        >
          <Ionicons
            name="hourglass-outline"
            size={22}
            color={COLORS.gold}
          />

          <View className="ml-3 flex-1">
            <Text
              className="text-xs"
              style={{
                color: COLORS.muted,
              }}
            >
              Booking Duration
            </Text>

            <Text
              className="mt-1 text-sm font-bold"
              style={{
                color: COLORS.cream,
              }}
            >
              {displayTime(
                bookingStart
              )}
              {" – "}
              {displayTime(
                bookingEnd
              )}
            </Text>
          </View>

          <Text
            className="text-xs font-bold"
            style={{
              color: COLORS.gold,
            }}
          >
            1 HOUR
          </Text>
        </View>

        {/* GUEST COUNT */}
        <Text
          className="mb-2 text-xs font-bold uppercase tracking-widest"
          style={{
            color: COLORS.muted,
          }}
        >
          Number of Guests
        </Text>

        <View
          className="mb-5 flex-row items-center justify-between rounded-2xl border p-2"
          style={{
            backgroundColor:
              COLORS.surfaceAlt,
            borderColor:
              COLORS.border,
          }}
        >
          <TouchableOpacity
            className="h-11 w-11 items-center justify-center rounded-xl"
            style={{
              backgroundColor:
                COLORS.surface,
            }}
            disabled={guests <= 1}
            onPress={() => {
              setGuests((value) =>
                Math.max(1, value - 1)
              );

              resetAvailability();
            }}
          >
            <Ionicons
              name="remove"
              size={20}
              color={
                guests <= 1
                  ? COLORS.muted
                  : COLORS.gold
              }
            />
          </TouchableOpacity>

          <View className="flex-row items-center">
            <Ionicons
              name="people-outline"
              size={19}
              color={COLORS.gold}
            />

            <Text
              className="ml-2 font-bold"
              style={{
                color: COLORS.cream,
              }}
            >
              {guests}{" "}
              {guests === 1
                ? "Guest"
                : "Guests"}
            </Text>
          </View>

          <TouchableOpacity
            className="h-11 w-11 items-center justify-center rounded-xl"
            style={{
              backgroundColor:
                COLORS.surface,
            }}
            onPress={() => {
              setGuests(
                (value) => value + 1
              );

              resetAvailability();
            }}
          >
            <Ionicons
              name="add"
              size={20}
              color={COLORS.gold}
            />
          </TouchableOpacity>
        </View>

        {/* AVAILABILITY BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            checkAvailability(
              selectedTable
            )
          }
          disabled={checking || submitting}
          className="min-h-14 flex-row items-center justify-center rounded-2xl p-4"
          style={{
            backgroundColor:
              COLORS.gold,
            opacity: checking ? 0.65 : 1,
          }}
        >
          {checking ? (
            <ActivityIndicator
              color={
                COLORS.background
              }
            />
          ) : (
            <>
              <Ionicons
                name="search-outline"
                size={20}
                color={
                  COLORS.background
                }
              />

              <Text
                className="ml-2 font-extrabold"
                style={{
                  color:
                    COLORS.background,
                }}
              >
                {selectedTable
                  ? "Check This Table"
                  : "Check All Tables"}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* AVAILABILITY MESSAGE */}
        {hasChecked &&
          Boolean(availabilityMessage) && (
            <View
              className="mt-4 rounded-2xl p-3"
              style={{
                backgroundColor:
                  COLORS.surfaceAlt,
              }}
            >
              <Text
                className="text-center text-xs leading-5"
                style={{
                  color: COLORS.cream,
                }}
              >
                {availabilityMessage}
              </Text>
            </View>
          )}

        {/* AVAILABLE TABLES FROM ALL-TABLE SEARCH */}
        {hasChecked &&
          !selectedTable && (
            <View className="mt-5">
              <Text
                className="mb-3 text-base font-bold"
                style={{
                  color: COLORS.cream,
                }}
              >
                Available Tables
              </Text>

              <View className="flex-row flex-wrap justify-between">
                {tables
                  .filter(
                    (table) =>
                      table.slotStatus ===
                      "available"
                  )
                  .map((table, index) => (
                    <TouchableOpacity
                      key={String(
                        getTableId(table) ||
                          index
                      )}
                      activeOpacity={0.85}
                      onPress={() =>
                        setSelectedTable(
                          table
                        )
                      }
                      className="mb-3 w-[48%] items-center rounded-2xl border p-4"
                      style={{
                        backgroundColor:
                          COLORS.surfaceAlt,
                        borderColor:
                          COLORS.green,
                      }}
                    >
                      <Ionicons
                        name="restaurant-outline"
                        color={COLORS.gold}
                        size={25}
                      />

                      <Text
                        className="mt-2 text-center text-sm font-bold"
                        style={{
                          color:
                            COLORS.cream,
                        }}
                      >
                        {getTableName(
                          table
                        )}
                      </Text>

                      <Text
                        className="mt-1 text-xs"
                        style={{
                          color:
                            COLORS.muted,
                        }}
                      >
                        {table.seats ?? "—"} Seats
                      </Text>

                      <Text
                        className="mt-2 text-xs font-bold"
                        style={{
                          color:
                            COLORS.green,
                        }}
                      >
                        Select Table
                      </Text>
                    </TouchableOpacity>
                  ))}
              </View>

              {tables.every(
                (table) =>
                  table.slotStatus !==
                  "available"
              ) && (
                <Text
                  className="text-center text-sm"
                  style={{
                    color: COLORS.muted,
                  }}
                >
                  No tables are available
                  for this time.
                </Text>
              )}
            </View>
          )}

        {/* AVAILABLE TABLE CONFIRMATION */}
        {selectedTable?.slotStatus ===
          "available" && (
          <View className="mt-5">
            <View
              className="flex-row items-center rounded-2xl p-4"
              style={{
                backgroundColor:
                  "#20392C",
              }}
            >
              <Ionicons
                name="checkmark-circle"
                size={23}
                color={COLORS.green}
              />

              <Text
                className="ml-2 flex-1 text-sm font-bold"
                style={{
                  color: "#BDE8CC",
                }}
              >
                This table is available!
              </Text>
            </View>

            {/* OPTIONAL REQUESTS */}
            <Text
              className="mb-2 mt-5 text-sm font-bold"
              style={{
                color: COLORS.cream,
              }}
            >
              Special Requests (Optional)
            </Text>

            <TextInput
              value={specialRequests}
              onChangeText={
                setSpecialRequests
              }
              placeholder="Any special arrangements?"
              placeholderTextColor={
                COLORS.muted
              }
              multiline
              maxLength={500}
              className="min-h-24 rounded-2xl border p-4"
              style={{
                color: COLORS.cream,
                backgroundColor:
                  COLORS.surfaceAlt,
                borderColor:
                  COLORS.border,
                textAlignVertical:
                  "top",
              }}
            />

            {/* CONFIRM BUTTON */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={createReservation}
              disabled={submitting || checking}
              className="mt-4 min-h-14 items-center justify-center rounded-2xl p-4"
              style={{
                backgroundColor:
                  COLORS.burgundy,
                opacity: submitting
                  ? 0.65
                  : 1,
              }}
            >
              {submitting ? (
                <ActivityIndicator
                  color={COLORS.cream}
                />
              ) : (
                <Text
                  className="font-extrabold"
                  style={{
                    color: COLORS.cream,
                  }}
                >
                  Confirm Reservation
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* UNAVAILABLE TABLE */}
        {selectedTable?.slotStatus ===
          "reserved" && (
          <View
            className="mt-4 flex-row items-center rounded-2xl p-4"
            style={{
              backgroundColor:
                "#402426",
            }}
          >
            <Ionicons
              name="close-circle"
              size={22}
              color={COLORS.red}
            />

            <Text
              className="ml-2 flex-1 text-xs font-semibold"
              style={{
                color: "#FFC6C1",
              }}
            >
              {selectedTable.unavailableReason ||
                "This table is unavailable for the selected time."}
            </Text>
          </View>
        )}

        {/* CONFLICTING RESERVATIONS */}
        {reservedSlots.length > 0 && (
          <View className="mt-5">
            <Text
              className="mb-2 font-bold"
              style={{
                color: COLORS.cream,
              }}
            >
              Booked Time Slots
            </Text>

            {reservedSlots.map(
              (slot, index) => (
                <View
                  key={String(
                    slot._id || index
                  )}
                  className="flex-row items-center py-2"
                >
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={COLORS.red}
                  />

                  <Text
                    className="ml-2 text-xs"
                    style={{
                      color: COLORS.muted,
                    }}
                  >
                    {slot.startTime ||
                      slot.start}
                    {" – "}
                    {slot.endTime ||
                      slot.end}
                  </Text>
                </View>
              )
            )}
          </View>
        )}

        {/* FOOTER INFO */}
        <Text
          className="mt-6 text-center text-xs leading-5"
          style={{
            color: COLORS.muted,
          }}
        >
          Open daily 9:00 AM – 10:00 PM
          {"\n"}
          Reservations last one hour
        </Text>
      </View>
    );
  };

  // ======================================
  // DATE / TIME PICKER
  // ======================================

  const renderPicker = () => {
    if (!pickerType) return null;

    const currentType = pickerType;

    const picker = (
      <DateTimePicker
        value={pickerValue}
        mode={currentType}
        display={
          Platform.OS === "ios"
            ? "spinner"
            : "default"
        }
        minimumDate={
          currentType === "date"
            ? new Date()
            : undefined
        }
        minuteInterval={15}
        themeVariant="dark"
        onChange={(event, value) => {
          if (
            Platform.OS === "android"
          ) {
            if (
              event.type === "set" &&
              value
            ) {
              confirmPicker(
                currentType,
                value
              );
            } else {
              setPickerType(null);
            }
          } else if (value) {
            setPickerValue(value);
          }
        }}
      />
    );

    // Android uses its native picker.
    if (
      Platform.OS === "android"
    ) {
      return picker;
    }

    // iOS uses an in-app modal.
    return (
      <Modal
        visible
        transparent
        animationType="fade"
        onRequestClose={() =>
          setPickerType(null)
        }
      >
        <View className="flex-1 justify-center bg-black/70 px-5">
          <View
            className="rounded-3xl border p-5"
            style={{
              backgroundColor:
                COLORS.surface,
              borderColor:
                COLORS.border,
            }}
          >
            <Text
              className="mb-4 text-center text-lg font-extrabold"
              style={{
                color: COLORS.cream,
              }}
            >
              {currentType === "date"
                ? "Select Date"
                : "Select Time"}
            </Text>

            {picker}

            <TouchableOpacity
              onPress={() =>
                confirmPicker(
                  currentType,
                  pickerValue
                )
              }
              className="mt-4 items-center rounded-2xl py-4"
              style={{
                backgroundColor:
                  COLORS.gold,
              }}
            >
              <Text
                className="font-bold"
                style={{
                  color:
                    COLORS.background,
                }}
              >
                Confirm
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                setPickerType(null)
              }
              className="items-center py-4"
            >
              <Text
                style={{
                  color: COLORS.muted,
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // ======================================
  // MAIN SCREEN
  // ======================================

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1"
      style={{
        backgroundColor:
          COLORS.background,
      }}
    >
      <StatusBar
        style="light"
        backgroundColor={
          COLORS.background
        }
        translucent={false}
      />

      {/* NAVBAR */}
      <View
        style={{
          backgroundColor:
            COLORS.background,
        }}
      >
        <Navbar />
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 60,
        }}
      >
        {/* PAGE HEADER */}
        <View className="mb-6">
          <Text
            className="text-xs font-bold uppercase tracking-widest"
            style={{
              color: COLORS.gold,
            }}
          >
            DESIGRILL • DINE IN
          </Text>

          <Text
            className="mt-2 text-3xl font-extrabold"
            style={{
              color: COLORS.cream,
            }}
          >
            Reserve a Table
          </Text>

          <Text
            className="mt-2 text-sm leading-6"
            style={{
              color: COLORS.muted,
            }}
          >
            Great food deserves a great seat.
            Book your perfect dining experience.
          </Text>
        </View>

        {/* CHECK AVAILABILITY */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={
            openAllAvailability
          }
          className="mb-3 flex-row items-center rounded-3xl p-5"
          style={{
            backgroundColor:
              COLORS.gold,
          }}
        >
          <View
            className="h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor:
                "#17131320",
            }}
          >
            <Ionicons
              name="calendar-outline"
              size={25}
              color={
                COLORS.background
              }
            />
          </View>

          <View className="ml-3 flex-1">
            <Text
              className="text-base font-extrabold"
              style={{
                color:
                  COLORS.background,
              }}
            >
              Check Availability
            </Text>

            <Text
              className="mt-1 text-xs"
              style={{
                color:
                  COLORS.background,
              }}
            >
              Choose date, time & guests
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={
              COLORS.background
            }
          />
        </TouchableOpacity>

        {/* MY RESERVATIONS */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={
            openMyReservations
          }
          className="mb-7 flex-row items-center rounded-3xl border p-5"
          style={{
            backgroundColor:
              COLORS.surface,
            borderColor:
              COLORS.border,
          }}
        >
          <View
            className="h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor:
                COLORS.surfaceAlt,
            }}
          >
            <Ionicons
              name="receipt-outline"
              size={24}
              color={COLORS.gold}
            />
          </View>

          <View className="ml-3 flex-1">
            <Text
              className="text-base font-bold"
              style={{
                color: COLORS.cream,
              }}
            >
              My Reservations
            </Text>

            <Text
              className="mt-1 text-xs"
              style={{
                color: COLORS.muted,
              }}
            >
              View your bookings and status
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={COLORS.gold}
          />
        </TouchableOpacity>

        {/* BOOKING FORM OR TABLE LIST */}
        {showAvailabilityOptions ? (
          renderBookingOptions()
        ) : (
          <>
            {/* TABLE SECTION HEADER */}
            <View className="mb-3 flex-row items-center justify-between">
              <Text
                className="text-xl font-extrabold"
                style={{
                  color: COLORS.cream,
                }}
              >
                Choose Your Table
              </Text>

              <Text
                className="text-xs font-bold"
                style={{
                  color: COLORS.gold,
                }}
              >
                {tables.length} Tables
              </Text>
            </View>

            <Text
              className="mb-5 text-xs leading-5"
              style={{
                color: COLORS.muted,
              }}
            >
              Select any table to choose
              your date and preferred time.
            </Text>

            {loading ? (
              <ActivityIndicator
                size="large"
                color={COLORS.gold}
                style={{
                  marginVertical: 35,
                }}
              />
            ) : tables.length === 0 ? (
              <View
                className="items-center rounded-3xl border p-8"
                style={{
                  backgroundColor:
                    COLORS.surface,
                  borderColor:
                    COLORS.border,
                }}
              >
                <Ionicons
                  name="restaurant-outline"
                  size={40}
                  color={COLORS.gold}
                />

                <Text
                  className="mt-3 text-sm font-semibold"
                  style={{
                    color: COLORS.cream,
                  }}
                >
                  No tables found
                </Text>

                <TouchableOpacity
                  onPress={
                    fetchTables
                  }
                  className="mt-5 rounded-xl px-6 py-3"
                  style={{
                    backgroundColor:
                      COLORS.gold,
                  }}
                >
                  <Text
                    className="font-bold"
                    style={{
                      color:
                        COLORS.background,
                    }}
                  >
                    Try Again
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="flex-row flex-wrap justify-between">
                {tables.map(
                  renderTableCard
                )}
              </View>
            )}
          </>
        )}

        {/* BRAND FOOTER */}
        <View className="mt-10 items-center">
          <Text
            className="text-xs font-extrabold tracking-widest"
            style={{
              color: COLORS.gold,
            }}
          >
            DESIGRILL
          </Text>

          <Text
            className="mt-2 text-xs"
            style={{
              color: COLORS.muted,
            }}
          >
            Authentic Taste. Premium Experience.
          </Text>
        </View>
      </ScrollView>

      {renderPicker()}
    </SafeAreaView>
  );
};

export default Reservation;
