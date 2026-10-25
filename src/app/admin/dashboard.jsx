
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "../../components/Navbar";

const COLORS = {
    background: "#171313",
    surface: "#241C1A",
    input: "#302421",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#C4B9AE",
    border: "#49332A",
};

const managementSections = [
    {
        title: "Users",
        description: "View and manage registered users.",
        icon: "people-outline",
        route: "/admin/user",
    },
    {
        title: "Menus",
        description: "Create, update, delete, and view food items.",
        icon: "restaurant-outline",
        route: "/admin/menu",
    },
    {
        title: "Tables",
        description: "Manage restaurant tables and their availability.",
        icon: "grid-outline",
        route: "/admin/table",
    },
    {
        title: "Reservations",
        description: "View and manage customer table reservations.",
        icon: "calendar-outline",
        route: "/admin/reservation",
    },
    {
        title: "Orders",
        description: "View orders and manage their status.",
        icon: "receipt-outline",
        route: "/admin/order",
    },
];

const AdminDashboard = () => {
    const router = useRouter();

    const handleNavigation = (section) => {
        console.log("Navigating to:", section.route);
        router.navigate(section.route);
    };

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={["top", "left", "right"]}
        >
            <StatusBar
                style="light"
                backgroundColor={COLORS.background}
            />

            <View style={styles.container}>
                <Navbar />

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.content}>
                        {/* Dashboard Header */}
                        <View style={styles.header}>
                            <View style={styles.headerTop}>
                                <View style={styles.headerText}>
                                    <Text style={styles.eyebrow}>
                                        DESI GRILL • ADMINISTRATION
                                    </Text>

                                    <Text style={styles.headerTitle}>
                                        Manager{"\n"}
                                        <Text style={styles.titleAccent}>
                                            Dashboard
                                        </Text>
                                    </Text>

                                    <Text style={styles.headerDescription}>
                                        Manage your restaurant, food menu,
                                        customers, orders, and reservations
                                        from one place.
                                    </Text>
                                </View>

                                <View style={styles.dashboardIcon}>
                                    <Ionicons
                                        name="grid-outline"
                                        size={29}
                                        color={COLORS.gold}
                                    />
                                </View>
                            </View>

                            <View style={styles.headerDivider} />

                            <View style={styles.statusRow}>
                                <View style={styles.statusDot} />
                                <Text style={styles.statusText}>
                                    RESTAURANT MANAGEMENT
                                </Text>
                            </View>
                        </View>

                        {/* Management Heading */}
                        <View style={styles.sectionHeader}>
                            <View>
                                <Text style={styles.sectionTitle}>
                                    Management
                                </Text>
                                <Text style={styles.sectionSubtitle}>
                                    Choose a section to get started
                                </Text>
                            </View>

                            <View style={styles.counterBadge}>
                                <Text style={styles.counterNumber}>
                                    {managementSections.length}
                                </Text>
                                <Text style={styles.counterLabel}>
                                    SECTIONS
                                </Text>
                            </View>
                        </View>

                        {/* Management Cards */}
                        <View style={styles.cardsList}>
                            {managementSections.map((section, index) => (
                                <TouchableOpacity
                                    key={section.title}
                                    style={styles.managementCard}
                                    onPress={() => handleNavigation(section)}
                                    activeOpacity={0.75}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Manage ${section.title}`}
                                >
                                    <View style={styles.cardIndex}>
                                        <Text style={styles.cardIndexText}>
                                            {String(index + 1).padStart(2, "0")}
                                        </Text>
                                    </View>

                                    <View style={styles.cardIcon}>
                                        <Ionicons
                                            name={section.icon}
                                            size={25}
                                            color={COLORS.gold}
                                        />
                                    </View>

                                    <View style={styles.cardContent}>
                                        <Text style={styles.cardTitle}>
                                            {section.title}
                                        </Text>

                                        <Text style={styles.cardDescription}>
                                            {section.description}
                                        </Text>
                                    </View>

                                    <View style={styles.arrowContainer}>
                                        <Ionicons
                                            name="chevron-forward"
                                            size={17}
                                            color={COLORS.cream}
                                        />
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Footer Brand Card */}
                        <View style={styles.brandCard}>
                            <View style={styles.brandIcon}>
                                <Ionicons
                                    name="flame-outline"
                                    size={23}
                                    color={COLORS.gold}
                                />
                            </View>

                            <View style={styles.brandTextContainer}>
                                <Text style={styles.brandTitle}>
                                    Desi Grill
                                </Text>
                                <Text style={styles.brandDescription}>
                                    Good food. Great moments.
                                </Text>
                            </View>

                            <Ionicons
                                name="shield-checkmark-outline"
                                size={21}
                                color={COLORS.gold}
                            />
                        </View>

                        <Text style={styles.footerText}>
                            DESI GRILL ADMIN PANEL
                        </Text>
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollView: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 30,
    },
    content: {
        width: "100%",
        maxWidth: 650,
        alignSelf: "center",
        paddingHorizontal: 19,
        paddingTop: 23,
    },
    header: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 23,
        paddingBottom: 17,
        marginBottom: 28,
        overflow: "hidden",
    },
    headerTop: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
    },
    headerText: {
        flex: 1,
        paddingRight: 10,
    },
    eyebrow: {
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 1.8,
        marginBottom: 13,
    },
    headerTitle: {
        color: COLORS.cream,
        fontSize: 31,
        fontWeight: "900",
        letterSpacing: -0.7,
        lineHeight: 36,
    },
    titleAccent: {
        color: COLORS.gold,
    },
    headerDescription: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 20,
        marginTop: 12,
        maxWidth: 360,
    },
    dashboardIcon: {
        width: 53,
        height: 53,
        borderRadius: 17,
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
    },
    headerDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginTop: 21,
        marginBottom: 14,
    },
    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: COLORS.gold,
    },
    statusText: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1.3,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 17,
    },
    sectionTitle: {
        color: COLORS.cream,
        fontSize: 21,
        fontWeight: "900",
        letterSpacing: -0.3,
    },
    sectionSubtitle: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 5,
    },
    counterBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 13,
        paddingHorizontal: 11,
        paddingVertical: 9,
    },
    counterNumber: {
        color: COLORS.gold,
        fontSize: 18,
        fontWeight: "900",
    },
    counterLabel: {
        color: COLORS.muted,
        fontSize: 8,
        fontWeight: "900",
        letterSpacing: 0.6,
    },
    cardsList: {
        gap: 12,
    },
    managementCard: {
        minHeight: 100,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 19,
        paddingVertical: 15,
        paddingHorizontal: 12,
    },
    cardIndex: {
        width: 23,
        alignItems: "center",
        marginRight: 7,
    },
    cardIndexText: {
        color: "#8D7767",
        fontSize: 9,
        fontWeight: "900",
    },
    cardIcon: {
        width: 51,
        height: 51,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 13,
    },
    cardContent: {
        flex: 1,
        paddingRight: 7,
    },
    cardTitle: {
        color: COLORS.cream,
        fontSize: 15,
        fontWeight: "900",
        marginBottom: 5,
    },
    cardDescription: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 17,
    },
    arrowContainer: {
        width: 30,
        height: 30,
        borderRadius: 10,
        backgroundColor: COLORS.red,
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 4,
    },
    brandCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 18,
        padding: 15,
        marginTop: 24,
    },
    brandIcon: {
        width: 43,
        height: 43,
        borderRadius: 14,
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    brandTextContainer: {
        flex: 1,
    },
    brandTitle: {
        color: COLORS.cream,
        fontSize: 13,
        fontWeight: "900",
    },
    brandDescription: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 4,
    },
    footerText: {
        color: "#82746A",
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 1.8,
        textAlign: "center",
        marginTop: 22,
    },
});

export default AdminDashboard;
