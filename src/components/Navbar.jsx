
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { usePathname, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    Image,
    Platform,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from "react-native";

import logo from "../../assets/logo.png";
import { useAuth } from "../context/AuthContext";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    surfaceLight: "#302421",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
    danger: "#FF7777",
};

const Navbar = ({ onBookTablePress, onCartPress }) => {
    const router = useRouter();
    const pathname = usePathname();
    const { user, isAuthenticated, updateUser, logout } = useAuth();
    const { width } = useWindowDimensions();

    const [isOpen, setIsOpen] = useState(false);
    const [imageError, setImageError] = useState(false);

    const isAdmin = ["admin", "manager"].includes(
        String(user?.role || "").trim().toLowerCase()
    );

    const isAdminDashboard = pathname === "/admin/dashboard";
    const isDesktop = width >= 768;

    const profileImage =
        typeof user?.profileImage === "string"
            ? user.profileImage
            : user?.profileImage?.url ||
              user?.profileImage?.secure_url ||
              "";

    const refreshProfile = useCallback(async () => {
        try {
            const token = await AsyncStorage.getItem("token");
            const profileUrl = process.env.EXPO_PUBLIC_MY_PROFILE_URL;

            if (!token || !profileUrl) {
                return;
            }

            const response = await axios.get(profileUrl, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                withCredentials: true,
            });

            if (response.data?.user) {
                updateUser(response.data.user);
            }
        } catch (error) {
            console.log(
                "Navbar profile refresh failed:",
                error.response?.data?.message || error.message
            );
        }
    }, [updateUser]);

    useEffect(() => {
        if (isAuthenticated) {
            refreshProfile();
        }
    }, [isAuthenticated, refreshProfile]);

    useEffect(() => {
        setImageError(false);
    }, [profileImage]);

    const handleLogout = async () => {
        setIsOpen(false);

        try {
            const token = await AsyncStorage.getItem("token");
            const logoutUrl = process.env.EXPO_PUBLIC_LOGOUT_URL;

            if (token && logoutUrl) {
                await axios.get(logoutUrl, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    withCredentials: true,
                });
            }
        } catch (error) {
            console.log(
                "Backend logout failed:",
                error.response?.data?.message || error.message
            );
        } finally {
            await logout();
            router.replace("/");
        }
    };

    const handleNavigation = (route) => {
        setIsOpen(false);
        router.push(route);
    };

    const menuItemStyle = {
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    };

    const menuTextStyle = {
        fontSize: 13,
        fontWeight: "700",
        color: COLORS.cream,
    };

    return (
        <View
            style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingHorizontal: isDesktop ? 22 : 16,
                paddingVertical: 12,
                backgroundColor: COLORS.background,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.border,
                zIndex: 999,
                position: "relative",
                ...(Platform.OS === "web"
                    ? { boxShadow: "none" }
                    : {}),
            }}
        >
            {/* Brand */}
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Desi Grill home"
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    flexShrink: 1,
                }}
                onPress={() => handleNavigation("/")}
                activeOpacity={0.8}
            >
                <View
                    style={{
                        width: 43,
                        height: 43,
                        borderRadius: 13,
                        borderWidth: 1.5,
                        borderColor: COLORS.gold,
                        backgroundColor: COLORS.surface,
                        padding: 2,
                        marginRight: 10,
                        overflow: "hidden",
                    }}
                >
                    <Image
                        source={logo}
                        style={{
                            width: "100%",
                            height: "100%",
                            borderRadius: 10,
                        }}
                        resizeMode="cover"
                    />
                </View>

                <View style={{ flexShrink: 1 }}>
                    <Text
                        numberOfLines={1}
                        style={{
                            fontSize: isDesktop ? 22 : 18,
                            fontWeight: "900",
                            color: COLORS.cream,
                            letterSpacing: -0.5,
                        }}
                    >
                        Desi
                        <Text style={{ color: COLORS.gold }}> Grill</Text>
                    </Text>

                    <Text
                        numberOfLines={1}
                        style={{
                            marginTop: 2,
                            color: COLORS.muted,
                            fontSize: 8,
                            fontWeight: "800",
                            letterSpacing: 1.6,
                        }}
                    >
                        AUTHENTIC FLAVOUR
                    </Text>
                </View>
            </TouchableOpacity>

            {/* Right-side actions */}
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: isDesktop ? 10 : 6,
                }}
            >
                {onBookTablePress && (
                    <TouchableOpacity
                        onPress={onBookTablePress}
                        accessibilityRole="button"
                        activeOpacity={0.8}
                        style={{
                            minHeight: 38,
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: COLORS.surface,
                            paddingVertical: 9,
                            paddingHorizontal: isDesktop ? 13 : 9,
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                        }}
                    >
                        <Text
                            style={{
                                color: COLORS.gold,
                                fontWeight: "800",
                                fontSize: 11,
                            }}
                        >
                            {isDesktop ? "Book Table" : "Book"}
                        </Text>
                    </TouchableOpacity>
                )}

                {onCartPress && (
                    <TouchableOpacity
                        onPress={onCartPress}
                        accessibilityRole="button"
                        accessibilityLabel="Open cart"
                        activeOpacity={0.8}
                        style={{
                            minHeight: 38,
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: COLORS.red,
                            paddingVertical: 9,
                            paddingHorizontal: isDesktop ? 14 : 10,
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: COLORS.red,
                        }}
                    >
                        <Text
                            style={{
                                color: COLORS.cream,
                                fontWeight: "800",
                                fontSize: 11,
                            }}
                        >
                            Cart
                        </Text>
                    </TouchableOpacity>
                )}

                {/* Profile and account menu */}
                <View
                    style={{
                        position: "relative",
                        zIndex: 1000,
                        marginLeft: 2,
                    }}
                >
                    <TouchableOpacity
                        onPress={() => setIsOpen((previous) => !previous)}
                        accessibilityRole="button"
                        accessibilityLabel="Open account menu"
                        accessibilityState={{ expanded: isOpen }}
                        activeOpacity={0.8}
                        style={{
                            borderRadius: 999,
                            borderWidth: 1.5,
                            borderColor: isOpen
                                ? COLORS.cream
                                : COLORS.gold,
                            padding: 2,
                            backgroundColor: COLORS.surface,
                        }}
                    >
                        <View
                            style={{
                                height: 34,
                                width: 34,
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: 999,
                                backgroundColor: COLORS.surfaceLight,
                                overflow: "hidden",
                            }}
                        >
                            {isAuthenticated &&
                            profileImage &&
                            !imageError ? (
                                <Image
                                    key={profileImage}
                                    source={{ uri: profileImage }}
                                    style={{
                                        height: "100%",
                                        width: "100%",
                                        borderRadius: 999,
                                    }}
                                    resizeMode="cover"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                <Image
                                    source={logo}
                                    style={{
                                        height: "100%",
                                        width: "100%",
                                        borderRadius: 999,
                                    }}
                                    resizeMode="cover"
                                />
                            )}
                        </View>
                    </TouchableOpacity>

                    {isOpen && (
                        <View
                            style={{
                                position: "absolute",
                                right: 0,
                                top: 48,
                                width: 230,
                                borderRadius: 15,
                                borderWidth: 1,
                                borderColor: COLORS.gold,
                                backgroundColor: COLORS.surface,
                                paddingVertical: 6,
                                zIndex: 9999,
                                elevation: 20,
                                overflow: "hidden",
                                ...(isDesktop
                                    ? {}
                                    : { maxWidth: width - 32 }),
                                ...(Platform.OS === "web"
                                    ? {
                                          boxShadow:
                                              "0px 12px 28px rgba(0,0,0,0.45)",
                                      }
                                    : {}),
                            }}
                        >
                            <View
                                style={{
                                    paddingHorizontal: 16,
                                    paddingVertical: 14,
                                    backgroundColor: COLORS.surfaceLight,
                                    borderBottomWidth: 1,
                                    borderBottomColor: COLORS.border,
                                }}
                            >
                                <Text
                                    numberOfLines={1}
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 9,
                                        fontWeight: "900",
                                        letterSpacing: 1.4,
                                    }}
                                >
                                    DESI GRILL ACCOUNT
                                </Text>

                                <Text
                                    numberOfLines={1}
                                    style={{
                                        color: COLORS.cream,
                                        fontSize: 12,
                                        fontWeight: "700",
                                        marginTop: 5,
                                    }}
                                >
                                    {isAuthenticated
                                        ? user?.name || user?.fullName || "My Account"
                                        : "Welcome"}
                                </Text>
                            </View>

                            {isAuthenticated ? (
                                <>
                                    <TouchableOpacity
                                        style={menuItemStyle}
                                        onPress={() =>
                                            handleNavigation("/account")
                                        }
                                    >
                                        <Text style={menuTextStyle}>
                                            My Account
                                        </Text>
                                    </TouchableOpacity>

                                    {isAdmin && !isAdminDashboard && (
                                        <TouchableOpacity
                                            style={menuItemStyle}
                                            onPress={() =>
                                                handleNavigation(
                                                    "/admin/dashboard"
                                                )
                                            }
                                        >
                                            <Text
                                                style={{
                                                    ...menuTextStyle,
                                                    color: COLORS.gold,
                                                }}
                                            >
                                                Admin Dashboard
                                            </Text>
                                        </TouchableOpacity>
                                    )}

                                    {isAdmin && isAdminDashboard && (
                                        <TouchableOpacity
                                            style={menuItemStyle}
                                            onPress={() =>
                                                handleNavigation("/")
                                            }
                                        >
                                            <Text style={menuTextStyle}>
                                                Home
                                            </Text>
                                        </TouchableOpacity>
                                    )}

                                    <TouchableOpacity
                                        style={{
                                            ...menuItemStyle,
                                            borderBottomWidth: 0,
                                        }}
                                        onPress={handleLogout}
                                    >
                                        <Text
                                            style={{
                                                ...menuTextStyle,
                                                color: COLORS.danger,
                                            }}
                                        >
                                            Logout
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <>
                                    <TouchableOpacity
                                        style={menuItemStyle}
                                        onPress={() =>
                                            handleNavigation("/signin")
                                        }
                                    >
                                        <Text style={menuTextStyle}>
                                            Sign In
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={{
                                            ...menuItemStyle,
                                            borderBottomWidth: 0,
                                        }}
                                        onPress={() =>
                                            handleNavigation("/signup")
                                        }
                                    >
                                        <Text
                                            style={{
                                                ...menuTextStyle,
                                                color: COLORS.gold,
                                            }}
                                        >
                                            Create Account
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
};

export default Navbar;
