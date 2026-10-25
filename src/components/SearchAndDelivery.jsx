
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    surfaceLight: "#302421",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    red: "#8B1E24",
    border: "#49332A",
    green: "#68C779",
};

const SearchAndDelivery = ({ onSearch }) => {
    const [search, setSearch] = useState("");

    const handleSearch = (text) => {
        setSearch(text);

        if (typeof onSearch === "function") {
            onSearch(text);
        }
    };

    const submitSearch = () => {
        if (typeof onSearch === "function") {
            onSearch(search.trim());
        }
    };

    return (
        <View
            style={{
                backgroundColor: COLORS.background,
                paddingHorizontal: 20,
                paddingTop: 10,
                paddingBottom: 12,
            }}
        >
            {/* Delivery location */}
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => console.log("Delivery location selected")}
                accessibilityRole="button"
                accessibilityLabel="Delivery location: Rawalpindi, Islamabad, Pakistan"
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 16,
                }}
            >
                <View
                    style={{
                        width: 42,
                        height: 42,
                        borderRadius: 13,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: COLORS.surface,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                        marginRight: 11,
                    }}
                >
                    <Ionicons
                        name="location"
                        size={20}
                        color={COLORS.gold}
                    />
                </View>

                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                        style={{
                            color: COLORS.muted,
                            fontSize: 9,
                            fontWeight: "800",
                            letterSpacing: 1.5,
                        }}
                    >
                        YOUR DELIVERY LOCATION
                    </Text>

                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            marginTop: 5,
                        }}
                    >
                        <Text
                            numberOfLines={1}
                            style={{
                                flexShrink: 1,
                                color: COLORS.cream,
                                fontSize: 12,
                                fontWeight: "800",
                            }}
                        >
                            Rawalpindi, Islamabad, Pakistan
                        </Text>

                        <Ionicons
                            name="chevron-down"
                            size={15}
                            color={COLORS.gold}
                            style={{ marginLeft: 4 }}
                        />
                    </View>
                </View>

                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        backgroundColor: COLORS.surface,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                        borderRadius: 20,
                        paddingHorizontal: 9,
                        paddingVertical: 6,
                        marginLeft: 7,
                    }}
                >
                    <View
                        style={{
                            width: 6,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: COLORS.green,
                            marginRight: 6,
                        }}
                    />

                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 9,
                            fontWeight: "800",
                            letterSpacing: 0.3,
                        }}
                    >
                        DELIVERY
                    </Text>
                </View>
            </TouchableOpacity>

            {/* Search bar */}
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    minHeight: 52,
                    paddingLeft: 14,
                    paddingRight: 5,
                    borderRadius: 13,
                    backgroundColor: COLORS.surface,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                }}
            >
                <Ionicons
                    name="search-outline"
                    size={20}
                    color={COLORS.gold}
                />

                <TextInput
                    style={{
                        flex: 1,
                        minWidth: 0,
                        height: 48,
                        paddingHorizontal: 10,
                        paddingVertical: 0,
                        color: COLORS.cream,
                        fontSize: 12,
                        fontWeight: "500",
                    }}
                    placeholder="Search your favourite food..."
                    placeholderTextColor={COLORS.muted}
                    value={search}
                    onChangeText={handleSearch}
                    onSubmitEditing={submitSearch}
                    returnKeyType="search"
                    accessibilityLabel="Search food and restaurants"
                    selectionColor={COLORS.gold}
                    underlineColorAndroid="transparent"
                />

                {search.length > 0 && (
                    <TouchableOpacity
                        onPress={() => handleSearch("")}
                        activeOpacity={0.7}
                        style={{ padding: 7 }}
                        accessibilityRole="button"
                        accessibilityLabel="Clear search"
                    >
                        <Ionicons
                            name="close-circle"
                            size={18}
                            color={COLORS.muted}
                        />
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    onPress={submitSearch}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Search menu"
                    style={{
                        minHeight: 39,
                        paddingHorizontal: 13,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 9,
                        backgroundColor: COLORS.red,
                        borderWidth: 1,
                        borderColor: COLORS.gold,
                    }}
                >
                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 10,
                            fontWeight: "900",
                            letterSpacing: 0.5,
                        }}
                    >
                        SEARCH
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default SearchAndDelivery;
