
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
};

const Category = ({ selectedCategory, onSelectCategory }) => {
    const [categories, setCategories] = useState(["All"]);
    const [loading, setLoading] = useState(true);

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);

            const menuUrl =
                process.env.EXPO_PUBLIC_MENU_URL ||
                process.env.EXPO_PUBLIC_GET_MENU_URL;

            if (!menuUrl) {
                setCategories(["All"]);
                return;
            }

            const response = await axios.get(menuUrl);
            const responseData = response.data;

            let menuItems = [];

            if (Array.isArray(responseData)) {
                menuItems = responseData;
            } else if (Array.isArray(responseData?.data)) {
                menuItems = responseData.data;
            } else if (Array.isArray(responseData?.menu)) {
                menuItems = responseData.menu;
            } else if (Array.isArray(responseData?.items)) {
                menuItems = responseData.items;
            } else if (responseData && typeof responseData === "object") {
                const arrayValue = Object.values(responseData).find(
                    (value) => Array.isArray(value)
                );

                if (arrayValue) {
                    menuItems = arrayValue;
                }
            }

            const uniqueCategories = [
                ...new Set(
                    menuItems
                        .map((item) => item?.category)
                        .filter(
                            (category) =>
                                typeof category === "string" &&
                                category.trim().length > 0
                        )
                        .map((category) => category.trim())
                ),
            ];

            setCategories(["All", ...uniqueCategories]);
        } catch (error) {
            console.error("Error fetching categories:", error);
            setCategories(["All"]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    if (loading) {
        return (
            <View
                style={{
                    minHeight: 72,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: COLORS.background,
                }}
            >
                <ActivityIndicator size="small" color={COLORS.gold} />
                <Text
                    style={{
                        color: COLORS.muted,
                        fontSize: 11,
                        marginTop: 7,
                    }}
                >
                    Preparing the menu...
                </Text>
            </View>
        );
    }

    if (categories.length <= 1) {
        return null;
    }

    return (
        <View
            style={{
                backgroundColor: COLORS.background,
                paddingTop: 2,
                paddingBottom: 4,
            }}
        >
            <View
                style={{
                    paddingHorizontal: 20,
                    marginBottom: 13,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
            >
                <View>
                    <Text
                        style={{
                            color: COLORS.gold,
                            fontSize: 10,
                            fontWeight: "900",
                            letterSpacing: 2,
                        }}
                    >
                        MADE FOR YOUR CRAVINGS
                    </Text>

                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 19,
                            fontWeight: "900",
                            marginTop: 5,
                        }}
                    >
                        Explore Menu
                    </Text>
                </View>

                <View
                    style={{
                        width: 35,
                        height: 3,
                        backgroundColor: COLORS.red,
                        borderRadius: 3,
                    }}
                />
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    alignItems: "center",
                    gap: 9,
                }}
                keyboardShouldPersistTaps="handled"
            >
                {categories.map((category) => {
                    const isSelected = selectedCategory === category;

                    return (
                        <Pressable
                            key={category}
                            onPress={() => onSelectCategory(category)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isSelected }}
                            style={({ pressed }) => ({
                                paddingHorizontal: 17,
                                paddingVertical: 11,
                                borderRadius: 8,
                                borderWidth: 1,
                                borderColor: isSelected
                                    ? COLORS.gold
                                    : COLORS.border,
                                backgroundColor: isSelected
                                    ? COLORS.red
                                    : COLORS.surface,
                                opacity: pressed ? 0.78 : 1,
                            })}
                        >
                            <Text
                                style={{
                                    color: isSelected
                                        ? COLORS.cream
                                        : COLORS.muted,
                                    fontSize: 12,
                                    fontWeight: isSelected ? "800" : "600",
                                    letterSpacing: 0.2,
                                }}
                            >
                                {category}
                            </Text>
                        </Pressable>
                    );
                })}
            </ScrollView>
        </View>
    );
};

export default Category;
