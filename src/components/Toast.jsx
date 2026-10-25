
import { useEffect } from "react";
import {
    Modal,
    Platform,
    Text,
    TouchableOpacity,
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
    danger: "#FF7777",
    success: "#78D6A0",
};

const Toast = ({
    visible,
    type = "success",
    message,
    onHide,
    onConfirm,
}) => {
    useEffect(() => {
        if (!visible || type === "confirm") {
            return;
        }

        const timer = setTimeout(() => {
            onHide?.();
        }, 3000);

        return () => clearTimeout(timer);
    }, [visible, type, onHide]);

    if (!visible) {
        return null;
    }

    const isConfirm = type === "confirm";
    const isError = type === "error";
    const accentColor = isConfirm
        ? COLORS.gold
        : isError
          ? COLORS.danger
          : COLORS.success;

    const title = isConfirm
        ? "Please Confirm"
        : isError
          ? "Something Went Wrong"
          : "Success";

    const symbol = isConfirm ? "?" : isError ? "!" : "✓";

    const handleCancel = () => {
        onHide?.();
    };

    const handleConfirm = () => {
        onConfirm?.();
    };

    const content = (
        <View
            style={{
                width: "100%",
                maxWidth: 420,
                alignSelf: "center",
                backgroundColor: COLORS.surface,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: COLORS.border,
                padding: 20,
                ...(Platform.OS === "web"
                    ? {
                          boxShadow: "0px 12px 32px rgba(0,0,0,0.4)",
                      }
                    : {
                          elevation: 12,
                      }),
            }}
        >
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    marginBottom: 18,
                }}
            >
                <View
                    style={{
                        width: 42,
                        height: 42,
                        borderRadius: 13,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: `${accentColor}18`,
                        borderWidth: 1,
                        borderColor: `${accentColor}66`,
                        marginRight: 12,
                    }}
                >
                    <Text
                        style={{
                            color: accentColor,
                            fontSize: 23,
                            fontWeight: "900",
                        }}
                    >
                        {symbol}
                    </Text>
                </View>

                <View style={{ flex: 1, paddingTop: 2 }}>
                    <Text
                        style={{
                            color: COLORS.cream,
                            fontSize: 16,
                            fontWeight: "900",
                            marginBottom: 6,
                        }}
                    >
                        {title}
                    </Text>

                    <Text
                        style={{
                            color: COLORS.muted,
                            fontSize: 13,
                            lineHeight: 20,
                        }}
                    >
                        {message || ""}
                    </Text>
                </View>
            </View>

            {isConfirm ? (
                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "flex-end",
                        gap: 10,
                    }}
                >
                    <TouchableOpacity
                        onPress={handleCancel}
                        activeOpacity={0.8}
                        style={{
                            minWidth: 92,
                            alignItems: "center",
                            justifyContent: "center",
                            paddingVertical: 11,
                            paddingHorizontal: 16,
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                            backgroundColor: COLORS.background,
                        }}
                    >
                        <Text
                            style={{
                                color: COLORS.cream,
                                fontSize: 12,
                                fontWeight: "800",
                            }}
                        >
                            Cancel
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleConfirm}
                        activeOpacity={0.8}
                        style={{
                            minWidth: 100,
                            alignItems: "center",
                            justifyContent: "center",
                            paddingVertical: 11,
                            paddingHorizontal: 16,
                            borderRadius: 10,
                            backgroundColor: COLORS.red,
                            borderWidth: 1,
                            borderColor: COLORS.red,
                        }}
                    >
                        <Text
                            style={{
                                color: COLORS.cream,
                                fontSize: 12,
                                fontWeight: "900",
                            }}
                        >
                            Confirm
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <TouchableOpacity
                    onPress={onHide}
                    activeOpacity={0.8}
                    style={{
                        alignSelf: "flex-end",
                        paddingVertical: 9,
                        paddingHorizontal: 17,
                        borderRadius: 9,
                        backgroundColor: COLORS.background,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                    }}
                >
                    <Text
                        style={{
                            color: COLORS.gold,
                            fontSize: 12,
                            fontWeight: "800",
                        }}
                    >
                        Dismiss
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );

    if (isConfirm) {
        return (
            <Modal
                transparent
                visible={visible}
                animationType="fade"
                onRequestClose={handleCancel}
                statusBarTranslucent
            >
                <View
                    style={{
                        flex: 1,
                        backgroundColor: "rgba(0,0,0,0.72)",
                        justifyContent: "center",
                        paddingHorizontal: 20,
                    }}
                >
                    {content}
                </View>
            </Modal>
        );
    }

    return (
        <View
            pointerEvents="box-none"
            style={{
                position: "absolute",
                top: 18,
                left: 16,
                right: 16,
                zIndex: 10000,
                elevation: 30,
            }}
        >
            {content}
        </View>
    );
};

export default Toast;
