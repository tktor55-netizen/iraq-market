import { MaterialIcons } from "@/lib/icon";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { PRODUCTS, type Product, useStore } from "@/lib/store";
import { formatPrice } from "@/lib/region";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

const COLORS = {
  ink: "#123F35",
  muted: "#6D8078",
  cream: "#F7F3E8",
  card: "#FFFFFF",
  line: "#E5DDCC",
  coral: "#EA580C",
  sand: "#EFE7D5",
  green: "#4F9A78",
};

function parseJsonList(value: string | null | undefined) {
  try {
    const parsed = JSON.parse(value ?? "[]");
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.map(String)
      : ["موحد"];
  } catch {
    return ["موحد"];
  }
}

export default function HomeScreen() {
  const router = useRouter();
  const { addToCart, cartCount } = useStore();
  const { language, translateProduct } = useI18n();
  const ui =
    language === "ar"
      ? {
          eyebrow: "اختيارات يومية",
          greeting: "أهلًا بك",
          title: "أناقة تشبهك.",
          subtitle: "قطع مختارة بعناية ليومك، بأسلوب هادئ وواضح.",
          search: "ابحث عن قطعة أو تصنيف",
          heroKicker: "مجموعة الصيف 2026",
          heroTitle: "خفّة تليق\nبأيامك.",
          heroDescription: "ألوان طبيعية وقصّات مريحة للوقت الذي تحبه.",
          discover: "اكتشف الجديد",
          fromFour: "من 04",
          weekly: "مختارات هذا الأسبوع",
          weeklySubtitle: "قطع نحبها ونظن أنك ستحبها أيضًا",
          viewAll: "عرض الكل",
          noMatch: "لم نجد هذه القطعة",
          tryAnother: "جرّب كلمة أخرى أو اختر تصنيفًا مختلفًا.",
          size: "المقاس",
          color: "اللون",
          add: "أضف إلى السلة",
          added: "أضيفت القطعة إلى السلة",
          badge: "جديد",
        }
      : {
          eyebrow: "Daily picks",
          greeting: "Hello",
          title: "Style that feels like you.",
          subtitle: "Thoughtfully selected pieces for your everyday rhythm.",
          search: "Search for a piece or category",
          heroKicker: "Summer collection 2026",
          heroTitle: "Lightness for\nyour days.",
          heroDescription:
            "Natural colors and relaxed cuts for the time you love.",
          discover: "Discover new",
          fromFour: "of 04",
          weekly: "This week's picks",
          weeklySubtitle: "Pieces we love and think you will too",
          viewAll: "View all",
          noMatch: "We couldn't find that piece",
          tryAnother: "Try another word or choose a different category.",
          size: "Size",
          color: "Color",
          add: "Add to cart",
          added: "Added to cart",
          badge: "New",
        };
  const catalog = trpc.catalog.list.useQuery();
  const categories =
    language === "ar"
      ? ["الكل", "جديد", "الأكثر مبيعًا", "قمصان", "فساتين", "إكسسوارات"]
      : ["All", "New", "Best sellers", "Shirts", "Dresses", "Accessories"];
  const money = (value: number) => formatPrice(value, language);
  const products = useMemo<Product[]>(() => {
    if (!catalog.data?.length)
      return PRODUCTS.map((product) => ({
        ...product,
        ...translateProduct(product),
        badge: product.badge ? ui.badge : undefined,
      }));
    return catalog.data.map((record) => ({
      id: String(record.id),
      merchantId: record.merchantId,
      name: language === "en" ? record.nameEn || record.nameAr : record.nameAr,
      category: record.category,
      price: record.priceIqd,
      image: record.imageUrl || PRODUCTS[0].image,
      description:
        language === "en"
          ? record.descriptionEn || record.descriptionAr || ""
          : record.descriptionAr || "",
      colors: parseJsonList(record.colors),
      sizes: parseJsonList(record.sizes),
    }));
  }, [catalog.data, language, translateProduct, ui.badge]);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [addedMessage, setAddedMessage] = useState("");

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery =
        !normalizedQuery ||
        `${product.name} ${product.category}`
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesCategory =
        activeCategory === categories[0] ||
        (activeCategory === categories[1] &&
          product.badge === (language === "ar" ? "جديد" : "New")) ||
        product.category === activeCategory;
      return matchesQuery && matchesCategory;
    });
  }, [activeCategory, categories, language, products, query]);

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize(product.sizes[0]);
    setSelectedColor(product.colors[0]);
  };

  const addSelectedProduct = () => {
    if (!selectedProduct) return;
    addToCart(selectedProduct, selectedSize, selectedColor);
    setAddedMessage(ui.added);
    setTimeout(() => setAddedMessage(""), 2200);
  };

  return (
    <ScreenContainer
      safeAreaClassName="bg-[#F7F3E8]"
      containerClassName="bg-[#F7F3E8]"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>س</Text>
            </View>
            <View>
              <Text style={styles.eyebrow}>{ui.eyebrow}</Text>
              <Text style={styles.brandName}>سوق العراق</Text>
            </View>
          </View>
          <Pressable
            style={styles.cartButton}
            onPress={() => router.push("/(tabs)/cart")}
            accessibilityLabel="السلة"
          >
            <MaterialIcons name="shopping-bag" size={24} color={COLORS.ink} />
            {cartCount > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>{ui.greeting}</Text>
          <Text style={styles.title}>{ui.title}</Text>
          <Text style={styles.subtitle}>{ui.subtitle}</Text>
        </View>

        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={22} color={COLORS.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={ui.search}
            placeholderTextColor="#A99A83"
            style={styles.searchInput}
            textAlign="right"
          />
          <MaterialIcons name="tune" size={20} color={COLORS.coral} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {categories.map((category) => {
            const active = category === activeCategory;
            return (
              <Pressable
                key={category}
                onPress={() => setActiveCategory(category)}
                style={[
                  styles.categoryChip,
                  active && styles.categoryChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.heroCard}>
          <View style={styles.heroShapeOne} />
          <View style={styles.heroShapeTwo} />
          <View style={styles.heroContent}>
            <Text style={styles.heroKicker}>{ui.heroKicker}</Text>
            <Text style={styles.heroTitle}>{ui.heroTitle}</Text>
            <Text style={styles.heroDescription}>{ui.heroDescription}</Text>
            <Pressable
              style={styles.heroButton}
              onPress={() => setActiveCategory(categories[1])}
            >
              <Text style={styles.heroButtonText}>{ui.discover}</Text>
              <MaterialIcons name="arrow-back" size={18} color={COLORS.ink} />
            </Pressable>
          </View>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>01</Text>
            <Text style={styles.heroBadgeCaption}>{ui.fromFour}</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Pressable onPress={() => setActiveCategory(categories[0])}>
            <Text style={styles.linkText}>{ui.viewAll}</Text>
          </Pressable>
          <View>
            <Text style={styles.sectionTitle}>{ui.weekly}</Text>
            <Text style={styles.sectionSubtitle}>{ui.weeklySubtitle}</Text>
          </View>
        </View>

        {filteredProducts.length === 0 ? (
          <View style={styles.emptySearch}>
            <MaterialIcons name="search-off" size={38} color={COLORS.muted} />
            <Text style={styles.emptyTitle}>{ui.noMatch}</Text>
            <Text style={styles.emptyText}>{ui.tryAnother}</Text>
          </View>
        ) : (
          <View style={styles.productGrid}>
            {filteredProducts.map((product) => (
              <Pressable
                key={product.id}
                style={styles.productCard}
                onPress={() => openProduct(product)}
              >
                <View style={styles.productImageWrap}>
                  <Image
                    source={{ uri: product.image }}
                    style={styles.productImage}
                  />
                  {product.badge ? (
                    <View style={styles.productBadge}>
                      <Text style={styles.productBadgeText}>
                        {product.badge}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.favoriteButton}>
                    <MaterialIcons
                      name="favorite-border"
                      size={18}
                      color={COLORS.ink}
                    />
                  </View>
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productCategory}>{product.category}</Text>
                  <Text style={styles.productName} numberOfLines={1}>
                    {product.name}
                  </Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.productPrice}>
                      {money(product.price)}
                    </Text>
                    <Pressable
                      onPress={() => addToCart(product)}
                      style={styles.quickAdd}
                      accessibilityLabel={`${ui.add} ${product.name}`}
                    >
                      <MaterialIcons name="add" size={19} color="#FFFFFF" />
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {addedMessage ? (
        <View style={styles.toast}>
          <MaterialIcons name="check-circle" size={19} color="#FFFFFF" />
          <Text style={styles.toastText}>{addedMessage}</Text>
        </View>
      ) : null}

      <Modal
        visible={Boolean(selectedProduct)}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedProduct(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {selectedProduct ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalImageWrap}>
                  <Image
                    source={{ uri: selectedProduct.image }}
                    style={styles.modalImage}
                  />
                  <Pressable
                    style={styles.closeButton}
                    onPress={() => setSelectedProduct(null)}
                  >
                    <MaterialIcons name="close" size={22} color={COLORS.ink} />
                  </Pressable>
                </View>
                <View style={styles.modalContent}>
                  <Text style={styles.modalCategory}>
                    {selectedProduct.category}
                  </Text>
                  <Text style={styles.modalTitle}>{selectedProduct.name}</Text>
                  <Text style={styles.modalPrice}>
                    {money(selectedProduct.price)}
                  </Text>
                  <Text style={styles.modalDescription}>
                    {selectedProduct.description}
                  </Text>
                  <Text style={styles.optionLabel}>{ui.size}</Text>
                  <View style={styles.optionsRow}>
                    {selectedProduct.sizes.map((size) => (
                      <Pressable
                        key={size}
                        onPress={() => setSelectedSize(size)}
                        style={[
                          styles.option,
                          selectedSize === size && styles.optionActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            selectedSize === size && styles.optionTextActive,
                          ]}
                        >
                          {size}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <Text style={styles.optionLabel}>{ui.color}</Text>
                  <View style={styles.optionsRow}>
                    {selectedProduct.colors.map((color) => (
                      <Pressable
                        key={color}
                        onPress={() => setSelectedColor(color)}
                        style={[
                          styles.option,
                          selectedColor === color && styles.optionActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            selectedColor === color && styles.optionTextActive,
                          ]}
                        >
                          {color}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <Pressable
                    style={styles.addToCartButton}
                    onPress={addSelectedProduct}
                  >
                    <Text style={styles.addToCartText}>{ui.add}</Text>
                    <MaterialIcons
                      name="shopping-bag"
                      size={20}
                      color="#FFFFFF"
                    />
                  </Pressable>
                </View>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 20, paddingBottom: 36 },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
  },
  brandRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  logoMark: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: COLORS.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  logoMarkText: { color: "#FFFFFF", fontSize: 24, fontWeight: "800" },
  eyebrow: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "right",
    marginBottom: 1,
  },
  brandName: {
    color: COLORS.ink,
    fontSize: 20,
    fontWeight: "800",
    textAlign: "right",
  },
  cartButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    top: -3,
    right: -3,
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: COLORS.coral,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  greetingBlock: { marginTop: 28, alignItems: "flex-end" },
  greeting: {
    color: COLORS.coral,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "right",
  },
  title: {
    color: COLORS.ink,
    fontSize: 34,
    fontWeight: "900",
    marginTop: 3,
    textAlign: "right",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 23,
    marginTop: 7,
    textAlign: "right",
  },
  searchBox: {
    height: 54,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    marginTop: 22,
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
  },
  searchInput: { flex: 1, color: COLORS.ink, fontSize: 14, paddingVertical: 0 },
  categoryRow: { gap: 8, paddingVertical: 18, flexDirection: "row-reverse" },
  categoryChip: {
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 9,
    backgroundColor: "#FFFFFF",
  },
  categoryChipActive: { backgroundColor: COLORS.ink },
  categoryText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  categoryTextActive: { color: "#FFFFFF" },
  heroCard: {
    minHeight: 220,
    borderRadius: 28,
    backgroundColor: COLORS.ink,
    overflow: "hidden",
    position: "relative",
    marginBottom: 28,
  },
  heroContent: { padding: 24, zIndex: 2, alignItems: "flex-end" },
  heroKicker: {
    color: "#CFC6E8",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 31,
    lineHeight: 36,
    fontWeight: "900",
    marginTop: 8,
    textAlign: "right",
  },
  heroDescription: {
    color: "#E5DDCC",
    fontSize: 12,
    lineHeight: 19,
    width: "68%",
    marginTop: 8,
    textAlign: "right",
  },
  heroButton: {
    backgroundColor: "#F7F3E8",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    alignSelf: "flex-end",
  },
  heroButtonText: { color: COLORS.ink, fontSize: 12, fontWeight: "800" },
  heroShapeOne: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 100,
    backgroundColor: "#4A3988",
    top: -90,
    left: -45,
  },
  heroShapeTwo: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 100,
    backgroundColor: "#C99A3D",
    bottom: -75,
    right: -30,
    opacity: 0.8,
  },
  heroBadge: {
    position: "absolute",
    bottom: 19,
    left: 22,
    alignItems: "flex-start",
  },
  heroBadgeText: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
  heroBadgeCaption: { color: "#BFB3DE", fontSize: 10, marginTop: 1 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 15,
  },
  sectionTitle: {
    color: COLORS.ink,
    fontSize: 20,
    fontWeight: "900",
    textAlign: "right",
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
    textAlign: "right",
  },
  linkText: {
    color: COLORS.coral,
    fontSize: 12,
    fontWeight: "800",
    paddingBottom: 3,
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 18,
  },
  productCard: {
    width: "48.2%",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    overflow: "hidden",
  },
  productImageWrap: {
    height: 184,
    backgroundColor: COLORS.sand,
    position: "relative",
  },
  productImage: { width: "100%", height: "100%" },
  productBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: COLORS.coral,
  },
  productBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  favoriteButton: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.88)",
  },
  productInfo: { padding: 12 },
  productCategory: {
    color: COLORS.coral,
    fontSize: 10,
    fontWeight: "700",
    textAlign: "right",
  },
  productName: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 5,
    textAlign: "right",
  },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  productPrice: { color: COLORS.ink, fontSize: 12, fontWeight: "900" },
  quickAdd: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  emptySearch: {
    alignItems: "center",
    paddingVertical: 48,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
  },
  emptyTitle: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 10,
  },
  emptyText: { color: COLORS.muted, fontSize: 12, marginTop: 5 },
  toast: {
    position: "absolute",
    bottom: 28,
    left: 20,
    right: 20,
    backgroundColor: COLORS.ink,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  toastText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(16,42,67,0.42)",
  },
  modalCard: {
    maxHeight: "92%",
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
  },
  modalImageWrap: {
    height: 300,
    backgroundColor: COLORS.sand,
    position: "relative",
  },
  modalImage: { width: "100%", height: "100%" },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalContent: { padding: 22, paddingBottom: 36 },
  modalCategory: {
    color: COLORS.coral,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "right",
  },
  modalTitle: {
    color: COLORS.ink,
    fontSize: 25,
    fontWeight: "900",
    marginTop: 5,
    textAlign: "right",
  },
  modalPrice: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: "900",
    marginTop: 7,
    textAlign: "right",
  },
  modalDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 13,
    textAlign: "right",
  },
  optionLabel: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 20,
    marginBottom: 9,
    textAlign: "right",
  },
  optionsRow: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  option: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: "#FFFFFF",
  },
  optionActive: { borderColor: COLORS.ink, backgroundColor: COLORS.ink },
  optionText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  optionTextActive: { color: "#FFFFFF" },
  addToCartButton: {
    backgroundColor: COLORS.coral,
    borderRadius: 16,
    marginTop: 24,
    paddingVertical: 15,
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },
  addToCartText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
});
