
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Keyboard,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import logo from "../../assets/logo.png";
import Toast from "../components/Toast";
import { useAuth } from "../context/AuthContext";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    input: "#302421",
    red: "#8B1E24",
    redBorder: "#A93A3F",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    placeholder: "#95867B",
    border: "#49332A",
    success: "#8DC9A0",
};

const Signup = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "Customer",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [toast, setToast] = useState({
        visible: false,
        type: "success",
        message: "",
    });

    const hideToast = useCallback(() => {
        setToast((prev) => ({ ...prev, visible: false }));
    }, []);

    const showToast = (type, message) => {
        setToast({ visible: true, type, message });
    };

    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSignup = async () => {
        Keyboard.dismiss();

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password
        ) {
            showToast("error", "Please complete all fields.");
            return;
        }

        if (formData.password.length < 8) {
            showToast(
                "error",
                "Your password must contain at least 8 characters."
            );
            return;
        }

        const signupUrl = process.env.EXPO_PUBLIC_SIGNUP_URL;

        if (!signupUrl) {
            showToast("error", "Signup configuration is missing.");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                signupUrl,
                {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                    role: "Customer",
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    withCredentials: true,
                }
            );

            const userData =
                response.data?.user ||
                response.data?.data?.user ||
                {};

            const token =
                response.data?.token ||
                response.data?.data?.token ||
                response.data?.accessToken ||
                response.data?.data?.accessToken;

            if (token) {
                await AsyncStorage.setItem("token", token);
            }

            login(userData);

            setFormData({
                name: "",
                email: "",
                password: "",
                role: "Customer",
            });

            setShowPassword(false);

            showToast(
                "success",
                "Your Desi Grill account has been created!"
            );

            setTimeout(() => {
                if (params.redirect === "/(tabs)/checkout") {
                    router.replace("/(tabs)/checkout");
                } else {
                    router.replace("/");
                }
            }, 3000);
        } catch (err) {
            console.error(
                "Signup error:",
                err.response?.status,
                err.response?.data || err.message
            );

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Please check your internet connection and try again.";

            showToast("error", message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: COLORS.background,
            }}
            edges={["top", "left", "right"]}
        >
            <StatusBar style="light" backgroundColor={COLORS.background} />

            <View
                style={{
                    flex: 1,
                    backgroundColor: COLORS.background,
                }}
            >
                <KeyboardAwareScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{
                        flexGrow: 1,
                        justifyContent: "center",
                    }}
                    enableOnAndroid
                    enableAutomaticScroll
                    extraScrollHeight={35}
                    extraHeight={100}
                    keyboardOpeningTime={0}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View
                        style={{
                            width: "100%",
                            maxWidth: 520,
                            alignSelf: "center",
                            paddingHorizontal: 22,
                            paddingVertical: 30,
                        }}
                    >
                        {/* Brand Header */}
                        <View
                            style={{
                                alignItems: "center",
                                marginBottom: 28,
                            }}
                        >
                            <View
                                style={{
                                    width: 108,
                                    height: 108,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: 29,
                                    backgroundColor: COLORS.surface,
                                    borderWidth: 1,
                                    borderColor: COLORS.border,
                                    marginBottom: 18,
                                }}
                            >
                                <Image
                                    source={logo}
                                    resizeMode="contain"
                                    style={{
                                        width: 90,
                                        height: 82,
                                    }}
                                />
                            </View>

                            <Text
                                style={{
                                    color: COLORS.gold,
                                    fontSize: 11,
                                    fontWeight: "900",
                                    letterSpacing: 3,
                                    marginBottom: 9,
                                }}
                            >
                                DESI GRILL
                            </Text>

                            <Text
                                style={{
                                    color: COLORS.cream,
                                    fontSize: 29,
                                    fontWeight: "900",
                                    textAlign: "center",
                                }}
                            >
                                Create{" "}
                                <Text style={{ color: COLORS.gold }}>
                                    Account
                                </Text>
                            </Text>

                            <Text
                                style={{
                                    marginTop: 9,
                                    color: COLORS.muted,
                                    fontSize: 12,
                                    lineHeight: 20,
                                    textAlign: "center",
                                }}
                            >
                                Join us for bold flavours and delicious bites.
                            </Text>

                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    marginTop: 16,
                                    gap: 7,
                                }}
                            >
                                <View
                                    style={{
                                        width: 22,
                                        height: 2,
                                        backgroundColor: COLORS.red,
                                    }}
                                />
                                <View
                                    style={{
                                        width: 38,
                                        height: 3,
                                        backgroundColor: COLORS.gold,
                                    }}
                                />
                                <View
                                    style={{
                                        width: 22,
                                        height: 2,
                                        backgroundColor: COLORS.red,
                                    }}
                                />
                            </View>
                        </View>

                        {/* Signup Form */}
                        <View
                            style={{
                                borderRadius: 25,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                                backgroundColor: COLORS.surface,
                                padding: 21,
                            }}
                        >
                            <Text
                                style={{
                                    color: COLORS.cream,
                                    fontSize: 19,
                                    fontWeight: "900",
                                    marginBottom: 6,
                                }}
                            >
                                Get started
                            </Text>

                            <Text
                                style={{
                                    color: COLORS.muted,
                                    fontSize: 11,
                                    lineHeight: 18,
                                    marginBottom: 23,
                                }}
                            >
                                Create your account to order your favourites.
                            </Text>

                            {/* Full Name */}
                            <View style={{ marginBottom: 18 }}>
                                <Text
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 10,
                                        fontWeight: "900",
                                        letterSpacing: 1.2,
                                        marginBottom: 9,
                                    }}
                                >
                                    FULL NAME
                                </Text>

                                <View
                                    style={{
                                        height: 54,
                                        flexDirection: "row",
                                        alignItems: "center",
                                        borderRadius: 15,
                                        borderWidth: 1,
                                        borderColor: COLORS.border,
                                        backgroundColor: COLORS.input,
                                        paddingHorizontal: 14,
                                    }}
                                >
                                    <Ionicons
                                        name="person-outline"
                                        size={19}
                                        color={COLORS.gold}
                                    />

                                    <TextInput
                                        style={{
                                            flex: 1,
                                            height: "100%",
                                            marginLeft: 11,
                                            color: COLORS.cream,
                                            fontSize: 13,
                                        }}
                                        placeholder="Enter your full name"
                                        placeholderTextColor={COLORS.placeholder}
                                        autoCapitalize="words"
                                        autoComplete="name"
                                        textContentType="name"
                                        returnKeyType="next"
                                        value={formData.name}
                                        onChangeText={(value) =>
                                            handleChange("name", value)
                                        }
                                        selectionColor={COLORS.gold}
                                    />
                                </View>
                            </View>

                            {/* Email Address */}
                            <View style={{ marginBottom: 18 }}>
                                <Text
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 10,
                                        fontWeight: "900",
                                        letterSpacing: 1.2,
                                        marginBottom: 9,
                                    }}
                                >
                                    EMAIL ADDRESS
                                </Text>

                                <View
                                    style={{
                                        height: 54,
                                        flexDirection: "row",
                                        alignItems: "center",
                                        borderRadius: 15,
                                        borderWidth: 1,
                                        borderColor: COLORS.border,
                                        backgroundColor: COLORS.input,
                                        paddingHorizontal: 14,
                                    }}
                                >
                                    <Ionicons
                                        name="mail-outline"
                                        size={19}
                                        color={COLORS.gold}
                                    />

                                    <TextInput
                                        style={{
                                            flex: 1,
                                            height: "100%",
                                            marginLeft: 11,
                                            color: COLORS.cream,
                                            fontSize: 13,
                                        }}
                                        placeholder="you@example.com"
                                        placeholderTextColor={COLORS.placeholder}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        autoComplete="email"
                                        textContentType="emailAddress"
                                        returnKeyType="next"
                                        value={formData.email}
                                        onChangeText={(value) =>
                                            handleChange("email", value)
                                        }
                                        selectionColor={COLORS.gold}
                                    />
                                </View>
                            </View>

                            {/* Password */}
                            <View style={{ marginBottom: 19 }}>
                                <Text
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 10,
                                        fontWeight: "900",
                                        letterSpacing: 1.2,
                                        marginBottom: 9,
                                    }}
                                >
                                    PASSWORD
                                </Text>

                                <View
                                    style={{
                                        height: 54,
                                        flexDirection: "row",
                                        alignItems: "center",
                                        borderRadius: 15,
                                        borderWidth: 1,
                                        borderColor: COLORS.border,
                                        backgroundColor: COLORS.input,
                                        paddingHorizontal: 14,
                                    }}
                                >
                                    <Ionicons
                                        name="lock-closed-outline"
                                        size={19}
                                        color={COLORS.gold}
                                    />

                                    <TextInput
                                        style={{
                                            flex: 1,
                                            height: "100%",
                                            marginLeft: 11,
                                            color: COLORS.cream,
                                            fontSize: 13,
                                        }}
                                        placeholder="Min. 8 characters"
                                        placeholderTextColor={COLORS.placeholder}
                                        secureTextEntry={!showPassword}
                                        autoCapitalize="none"
                                        autoComplete="new-password"
                                        textContentType="newPassword"
                                        returnKeyType="done"
                                        value={formData.password}
                                        onChangeText={(value) =>
                                            handleChange("password", value)
                                        }
                                        onSubmitEditing={handleSignup}
                                        selectionColor={COLORS.gold}
                                    />

                                    <TouchableOpacity
                                        onPress={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        activeOpacity={0.7}
                                        accessibilityRole="button"
                                        accessibilityLabel={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        hitSlop={{
                                            top: 10,
                                            bottom: 10,
                                            left: 10,
                                            right: 10,
                                        }}
                                    >
                                        <Ionicons
                                            name={
                                                showPassword
                                                    ? "eye-off-outline"
                                                    : "eye-outline"
                                            }
                                            size={21}
                                            color={COLORS.muted}
                                        />
                                    </TouchableOpacity>
                                </View>

                                <Text
                                    style={{
                                        color: COLORS.muted,
                                        fontSize: 10,
                                        marginTop: 8,
                                    }}
                                >
                                    Use at least 8 characters.
                                </Text>
                            </View>

                            {/* Account Role */}
                            <View style={{ marginBottom: 24 }}>
                                <Text
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 10,
                                        fontWeight: "900",
                                        letterSpacing: 1.2,
                                        marginBottom: 9,
                                    }}
                                >
                                    ACCOUNT ROLE
                                </Text>

                                <View
                                    style={{
                                        minHeight: 54,
                                        flexDirection: "row",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        borderRadius: 15,
                                        borderWidth: 1,
                                        borderColor: COLORS.border,
                                        backgroundColor: COLORS.input,
                                        paddingHorizontal: 14,
                                    }}
                                >
                                    <View
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            gap: 10,
                                        }}
                                    >
                                        <Ionicons
                                            name="person-circle-outline"
                                            size={21}
                                            color={COLORS.gold}
                                        />
                                        <Text
                                            style={{
                                                color: COLORS.cream,
                                                fontSize: 13,
                                                fontWeight: "700",
                                            }}
                                        >
                                            Customer
                                        </Text>
                                    </View>

                                    <Ionicons
                                        name="checkmark-circle"
                                        size={21}
                                        color={COLORS.success}
                                    />
                                </View>

                                <Text
                                    style={{
                                        color: COLORS.success,
                                        fontSize: 10,
                                        lineHeight: 16,
                                        marginTop: 8,
                                    }}
                                >
                                    Customer registration is open.
                                </Text>
                            </View>

                            {/* Create Account */}
                            <TouchableOpacity
                                style={{
                                    minHeight: 54,
                                    flexDirection: "row",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 9,
                                    borderRadius: 15,
                                    backgroundColor: COLORS.red,
                                    borderWidth: 1,
                                    borderColor: COLORS.redBorder,
                                    opacity: loading ? 0.7 : 1,
                                }}
                                onPress={handleSignup}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <ActivityIndicator color={COLORS.cream} />
                                ) : (
                                    <>
                                        <Text
                                            style={{
                                                color: COLORS.cream,
                                                fontSize: 14,
                                                fontWeight: "900",
                                            }}
                                        >
                                            Create Account
                                        </Text>
                                        <Ionicons
                                            name="arrow-forward"
                                            size={17}
                                            color={COLORS.gold}
                                        />
                                    </>
                                )}
                            </TouchableOpacity>

                            {/* Sign-in Link */}
                            <View
                                style={{
                                    flexDirection: "row",
                                    flexWrap: "wrap",
                                    justifyContent: "center",
                                    marginTop: 24,
                                }}
                            >
                                <Text
                                    style={{
                                        color: COLORS.muted,
                                        fontSize: 12,
                                    }}
                                >
                                    Already have an account?{" "}
                                </Text>

                                <Link
                                    href={{
                                        pathname: "/signin",
                                        params: params.redirect
                                            ? { redirect: params.redirect }
                                            : {},
                                    }}
                                    asChild
                                >
                                    <TouchableOpacity activeOpacity={0.7}>
                                        <Text
                                            style={{
                                                color: COLORS.gold,
                                                fontSize: 12,
                                                fontWeight: "900",
                                            }}
                                        >
                                            Sign In
                                        </Text>
                                    </TouchableOpacity>
                                </Link>
                            </View>
                        </View>

                        {/* Footer */}
                        <View
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 7,
                                marginTop: 22,
                            }}
                        >
                            <Ionicons
                                name="flame-outline"
                                size={15}
                                color={COLORS.gold}
                            />
                            <Text
                                style={{
                                    color: COLORS.muted,
                                    fontSize: 10,
                                    letterSpacing: 0.3,
                                }}
                            >
                                Made with flavour. Served with passion.
                            </Text>
                        </View>
                    </View>
                </KeyboardAwareScrollView>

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

export default Signup;
