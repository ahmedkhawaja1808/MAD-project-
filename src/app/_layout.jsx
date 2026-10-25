
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import "../global.css";

const RootLayout = () => {
    return (
        <AuthProvider>
            <CartProvider>
                <StatusBar
                    style="light"
                    backgroundColor="#171313"
                    translucent={false}
                    hidden={false}
                />

                <Stack
                    screenOptions={{
                        headerShown: false,
                        contentStyle: {
                            backgroundColor: "#171313",
                        },
                        animation: "none",
                    }}
                />
            </CartProvider>
        </AuthProvider>
    );
};

export default RootLayout;
