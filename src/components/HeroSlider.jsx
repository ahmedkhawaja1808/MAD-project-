
import { useEffect, useRef, useState } from "react";
import {
  ImageBackground,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import burgerImage from "../../assets/burger.jpg";
import pizzaImage from "../../assets/pizza.jpg";
import sweetImage from "../../assets/sweet.jpg";
import tableImage from "../../assets/table.jpg";

const COLORS = {
    background: "#171313",
    red: "#8B1E24",
    gold: "#D4A853",
    cream: "#FFF8ED",
    muted: "#E0D2C3",
    inactive: "#49332A",
};

const slides = [
    {
        id: "1",
        eyebrow: "STRAIGHT FROM THE GRILL",
        title: "Flavour That\nHits Different.",
        description: "Smoky, spicy and freshly prepared for your cravings.",
        image: burgerImage,
        tag: "SIGNATURE BITES",
    },
    {
        id: "2",
        eyebrow: "MADE FRESH, SERVED HOT",
        title: "Your Cravings.\nOur Passion.",
        description: "Discover delicious favourites packed with flavour.",
        image: pizzaImage,
        tag: "FRESH & FLAVOURFUL",
    },
    {
        id: "3",
        eyebrow: "A LITTLE SOMETHING SWEET",
        title: "Save Room\nFor Dessert.",
        description: "Finish your meal with a little extra happiness.",
        image: sweetImage,
        tag: "SWEET MOMENTS",
    },
    {
        id: "4",
        eyebrow: "YOUR TABLE IS WAITING",
        title: "Good Food.\nGreat Company.",
        description: "Reserve your table and make your next meal special.",
        image: tableImage,
        tag: "BOOK YOUR TABLE",
    },
];

const HeroSlider = () => {
    const { width } = useWindowDimensions();
    const [activeIndex, setActiveIndex] = useState(0);
    const scrollRef = useRef(null);

    const slideWidth = Math.max(width - 28, 0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveIndex((currentIndex) => {
                const nextIndex = (currentIndex + 1) % slides.length;

                scrollRef.current?.scrollTo({
                    x: nextIndex * slideWidth,
                    animated: true,
                });

                return nextIndex;
            });
        }, 4000);

        return () => clearInterval(timer);
    }, [slideWidth]);

    const handleScroll = (event) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / (slideWidth || 1));

        if (index >= 0 && index < slides.length) {
            setActiveIndex(index);
        }
    };

    return (
        <View
            style={{
                width: "100%",
                backgroundColor: COLORS.background,
                paddingHorizontal: 14,
            }}
        >
            <View
                style={{
                    overflow: "hidden",
                    borderRadius: 20,
                    backgroundColor: COLORS.background,
                    borderWidth: 1,
                    borderColor: COLORS.inactive,
                }}
            >
                <ScrollView
                    ref={scrollRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={handleScroll}
                    scrollEventThrottle={16}
                >
                    {slides.map((slide, index) => (
                        <ImageBackground
                            key={slide.id}
                            source={slide.image}
                            resizeMode="cover"
                            style={{
                                width: slideWidth,
                                height: 255,
                                justifyContent: "flex-end",
                                backgroundColor: COLORS.background,
                            }}
                        >
                            {/* Dark overlay for readable text */}
                            <View
                                pointerEvents="none"
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    right: 0,
                                    bottom: 0,
                                    left: 0,
                                    backgroundColor: "rgba(15, 8, 6, 0.60)",
                                }}
                            />

                            {/* Bottom gradient-like shade */}
                            <View
                                pointerEvents="none"
                                style={{
                                    position: "absolute",
                                    right: 0,
                                    bottom: 0,
                                    left: 0,
                                    height: 150,
                                    backgroundColor: "rgba(15, 8, 6, 0.30)",
                                }}
                            />

                            <View style={{ padding: 20 }}>
                                <View
                                    style={{
                                        alignSelf: "flex-start",
                                        backgroundColor: "rgba(23, 19, 19, 0.82)",
                                        borderWidth: 1,
                                        borderColor: COLORS.gold,
                                        borderRadius: 5,
                                        paddingHorizontal: 9,
                                        paddingVertical: 5,
                                        marginBottom: 12,
                                    }}
                                >
                                    <Text
                                        style={{
                                            color: COLORS.gold,
                                            fontSize: 9,
                                            fontWeight: "900",
                                            letterSpacing: 1.7,
                                        }}
                                    >
                                        {slide.eyebrow}
                                    </Text>
                                </View>

                                <View
                                    style={{
                                        width: 42,
                                        height: 4,
                                        borderRadius: 3,
                                        backgroundColor: COLORS.red,
                                        marginBottom: 10,
                                    }}
                                />

                                <Text
                                    style={{
                                        color: COLORS.cream,
                                        fontSize: 29,
                                        fontWeight: "900",
                                        lineHeight: 35,
                                        letterSpacing: -0.5,
                                    }}
                                >
                                    {slide.title}
                                </Text>

                                <Text
                                    style={{
                                        marginTop: 8,
                                        maxWidth: 290,
                                        color: COLORS.muted,
                                        fontSize: 12,
                                        lineHeight: 18,
                                    }}
                                >
                                    {slide.description}
                                </Text>

                                <View
                                    style={{
                                        alignSelf: "flex-start",
                                        marginTop: 14,
                                        backgroundColor: COLORS.red,
                                        borderRadius: 6,
                                        paddingHorizontal: 11,
                                        paddingVertical: 7,
                                    }}
                                >
                                    <Text
                                        style={{
                                            color: COLORS.cream,
                                            fontSize: 9,
                                            fontWeight: "900",
                                            letterSpacing: 1.1,
                                        }}
                                    >
                                        {slide.tag}
                                    </Text>
                                </View>
                            </View>

                            <View
                                style={{
                                    position: "absolute",
                                    top: 16,
                                    right: 16,
                                    width: 34,
                                    height: 34,
                                    borderRadius: 17,
                                    borderWidth: 1,
                                    borderColor: "rgba(212, 168, 83, 0.7)",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: "rgba(23, 19, 19, 0.65)",
                                }}
                            >
                                <Text
                                    style={{
                                        color: COLORS.gold,
                                        fontSize: 11,
                                        fontWeight: "800",
                                    }}
                                >
                                    {`0${index + 1}`}
                                </Text>
                            </View>
                        </ImageBackground>
                    ))}
                </ScrollView>
            </View>

            {/* Slide indicators */}
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                    paddingTop: 12,
                    paddingBottom: 2,
                    backgroundColor: COLORS.background,
                }}
            >
                {slides.map((slide, index) => (
                    <View
                        key={slide.id}
                        style={{
                            width: index === activeIndex ? 25 : 7,
                            height: 7,
                            borderRadius: 5,
                            backgroundColor:
                                index === activeIndex
                                    ? COLORS.gold
                                    : COLORS.inactive,
                        }}
                    />
                ))}
            </View>
        </View>
    );
};

export default HeroSlider;
