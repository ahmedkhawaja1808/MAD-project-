
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Category from "../../components/Category";
import HeroSlider from "../../components/HeroSlider";
import Navbar from "../../components/Navbar";
import ProductList from "../../components/ProductCard";
import SearchAndDelivery from "../../components/SearchAndDelivery";

const COLORS = {
  background: "#171313",
  surface: "#241C1A",
  gold: "#D4A853",
  cream: "#FFF8ED",
  muted: "#9B8E84",
  border: "#49332A",
  red: "#8B1E24",
};

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const sectionTitle = searchQuery.trim()
    ? "Search Results"
    : selectedCategory === "All"
      ? "Our Signature Menu"
      : selectedCategory;

  return (
    <SafeAreaView
      className="flex-1"
      edges={["top"]}
      style={{ backgroundColor: COLORS.background }}
    >
      <StatusBar
        style="light"
        backgroundColor={COLORS.background}
        translucent={false}
      />

      {/* NAVIGATION HEADER */}
      <View
        className="relative z-50"
        style={{ backgroundColor: COLORS.background }}
      >
        <Navbar />
      </View>

      {/* MAIN SCROLLABLE CONTENT */}
      <ScrollView
        className="flex-1"
        style={{ backgroundColor: COLORS.background }}
        contentContainerStyle={{
          paddingBottom: 36,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* SEARCH AND DELIVERY */}
        <View className="pt-3 pb-2">
          <SearchAndDelivery onSearch={setSearchQuery} />
        </View>

        {/* HERO SLIDER */}
        <View className="pt-3 pb-5">
          <HeroSlider />
        </View>

        {/* CATEGORY HEADER */}
        <View className="px-5 pt-2 pb-3">
          <View className="flex-row items-center justify-between">
            <View>
              <Text
                className="text-xl font-bold"
                style={{ color: COLORS.cream }}
              >
                Explore Categories
              </Text>

              <Text
                className="mt-1 text-xs"
                style={{ color: COLORS.muted }}
              >
                Find something delicious
              </Text>
            </View>

            <View
              className="h-1 w-8 rounded-full"
              style={{ backgroundColor: COLORS.gold }}
            />
          </View>
        </View>

        {/* FOOD CATEGORIES */}
        <View
          className="pb-5"
          style={{
            borderBottomWidth: 1,
            borderBottomColor: COLORS.border,
          }}
        >
          <Category
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </View>

        {/* MENU SECTION */}
        <View className="pt-5">
          <View className="mb-4 flex-row items-center justify-between px-5">
            <View className="flex-1">
              <Text
                className="text-xl font-bold"
                style={{ color: COLORS.cream }}
              >
                {searchQuery.trim()
                  ? "Search Results"
                  : selectedCategory === "All"
                    ? "Made with Love"
                    : selectedCategory}
              </Text>

              <Text
                className="mt-1 text-xs"
                style={{ color: COLORS.muted }}
              >
                {searchQuery.trim()
                  ? `Showing results for "${searchQuery.trim()}"`
                  : "Freshly prepared, full of flavor"}
              </Text>
            </View>

            <View
              className="rounded-full px-3 py-2"
              style={{ backgroundColor: COLORS.surface }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: COLORS.gold }}
              >
                DesiGrill
              </Text>
            </View>
          </View>

          {/* PRODUCTS FROM EXISTING API/COMPONENT */}
          <ProductList
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            title={sectionTitle}
          />
        </View>

        {/* BOTTOM BRAND MESSAGE */}
        <View className="items-center px-6 pt-10 pb-6">
          <View
            className="mb-5 h-px w-full"
            style={{ backgroundColor: COLORS.border }}
          />

          <Text
            className="text-sm font-bold tracking-widest"
            style={{ color: COLORS.gold }}
          >
            DESIGRILL
          </Text>

          <Text
            className="mt-2 text-center text-xs"
            style={{ color: COLORS.muted }}
          >
            Bringing authentic desi flavors to your table.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Index;
