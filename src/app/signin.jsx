import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useRef, useState } from "react";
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
    background: "#100D0C",
    surface: "#211A17",
    input: "#2B2220",
    red: "#E75D3F",
    redBorder: "#F17A62",
    gold: "#F2C14E",
    cream: "#FFF9F2",
    muted: "#CBBFB3",
    placeholder: "#9F9187",
    border: "#483830",
};

const Signin = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { login } = useAuth();
    const passwordInput = useRef(null);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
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

    const handleSignin = async () => {
        Keyboard.dismiss();

        if (!formData.email.trim() || !formData.password) {
            showToast("error", "Please enter your email and password.");
            return;
        }

        const signinUrl = process.env.EXPO_PUBLIC_SIGNIN_URL;

        if (!signinUrl) {
            showToast("error", "Sign-in configuration is missing.");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                signinUrl,
                {
                    email: formData.email.trim(),
                    password: formData.password,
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

            if (!token) {
                console.log("Login response structure:", response.data);

                showToast(
                    "error",
                    "No authentication token returned. Please check your login API response."
                );
                return;
            }

            await AsyncStorage.setItem("token", token);

            const role = String(
                userData.role || response.data?.role || ""
            )
                .trim()
                .toLowerCase();

            login(userData);

            setFormData({
                email: "",
                password: "",
            });

            setShowPassword(false);

            showToast("success", "You have signed in successfully.");

            setTimeout(() => {
                if (role === "manager" || role === "admin") {
                    router.replace("/admin/dashboard");
                } else if (params.redirect === "/(tabs)/checkout") {
                    router.replace("/(tabs)/checkout");
                } else {
                    router.replace("/");
                }
            }, 3000);
        } catch (err) {
            console.error(
                "Sign-in error:",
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
                            paddingVertical: 32,
                        }}
                    >
                        {/* Brand Header */}
                        <View
                            style={{
                                alignItems: "center",
                                marginBottom: 24,
                            }}
                        >
                            <View
                                style={{
                                    width: 92,
                                    height: 92,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: 28,
                                    backgroundColor: COLORS.surface,
                                    borderWidth: 1,
                                    borderColor: COLORS.border,
                                    marginBottom: 16,
                                }}
                            >
                                <Image
                                    source={logo}
                                    resizeMode="contain"
                                    style={{
                                        width: 76,
                                        height: 68,
                                    }}
                                />
                            </View>

                            <Text
                                style={{
                                    color: COLORS.gold,
                                    fontSize: 10,
                                    fontWeight: "900",
                                    letterSpacing: 3,
                                    marginBottom: 8,
                                }}
                            >
                                DESI GRILL
                            </Text>

                            <Text
                                style={{
                                    color: COLORS.cream,
                                    fontSize: 30,
                                    lineHeight: 36,
                                    fontWeight: "900",
                                    textAlign: "center",
                                }}
                            >
                                Welcome{" "}
                                <Text style={{ color: COLORS.gold }}>Back</Text>
                            </Text>

                            <Text
                                style={{
                                    marginTop: 8,
                                    color: COLORS.muted,
                                    fontSize: 13,
                                    lineHeight: 20,
                                    textAlign: "center",
                                }}
                            >
                                Sign in and get straight to the good stuff.
                            </Text>
                        </View>

                        {/* Sign-in Card */}
                        <View
                            style={{
                                borderRadius: 22,
                                borderWidth: 1,
                                borderColor: COLORS.border,
                                backgroundColor: COLORS.surface,
                                paddingHorizontal: 20,
                                paddingVertical: 22,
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
                                Sign in to your account
                            </Text>

                            <Text
                                style={{
                                    color: COLORS.muted,
                                    fontSize: 11,
                                    lineHeight: 18,
                                    marginBottom: 25,
                                }}
                            >
                                Enter your details to continue to your account.
                            </Text>

                            {/* Email */}
                            <View style={{ marginBottom: 20 }}>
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
                                        onSubmitEditing={() =>
                                            passwordInput.current?.focus()
                                        }
                                        blurOnSubmit={false}
                                        selectionColor={COLORS.gold}
                                    />
                                </View>
                            </View>

                            {/* Password */}
                            <View style={{ marginBottom: 25 }}>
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
                                        ref={passwordInput}
                                        style={{
                                            flex: 1,
                                            height: "100%",
                                            marginLeft: 11,
                                            color: COLORS.cream,
                                            fontSize: 13,
                                        }}
                                        placeholder="Enter your password"
                                        placeholderTextColor={COLORS.placeholder}
                                        secureTextEntry={!showPassword}
                                        autoCapitalize="none"
                                        autoComplete="current-password"
                                        textContentType="password"
                                        returnKeyType="go"
                                        value={formData.password}
                                        onChangeText={(value) =>
                                            handleChange("password", value)
                                        }
                                        onSubmitEditing={handleSignin}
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
                            </View>

                            {/* Sign-in Button */}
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
                                onPress={handleSignin}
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
                                            Sign In
                                        </Text>
                                        <Ionicons
                                            name="arrow-forward"
                                            size={17}
                                            color={COLORS.gold}
                                        />
                                    </>
                                )}
                            </TouchableOpacity>

                            {/* Sign-up Link */}
                            <View
                                style={{
                                    flexDirection: "row",
                                    flexWrap: "wrap",
                                    justifyContent: "center",
                                    marginTop: 25,
                                }}
                            >
                                <Text
                                    style={{
                                        color: COLORS.muted,
                                        fontSize: 12,
                                    }}
                                >
                                    Don’t have an account?{" "}
                                </Text>

                                <Link
                                    href={{
                                        pathname: "/signup",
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
                                            Sign Up
                                        </Text>
                                    </TouchableOpacity>
                                </Link>
                            </View>
                        </View>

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
                                    letterSpacing: 0.4,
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

export default Signin;
