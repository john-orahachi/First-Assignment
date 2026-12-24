import { useCallback, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ThemedText }  from "@/components/themed-text";
import { Link, useFocusEffect } from "expo-router";
const API_BASE_URL = "";

export default function AllProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/allProducts`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || data?.error || `Request failed (${response.status})`
        );
      }

      const productList = Array.isArray(data) ? data : data?.products;

      if (!Array.isArray(productList)) {
        throw new Error("The server response did not contain a products list.");
      }

      setProducts(productList);
    } catch (error) {
      console.error(error);
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setError("");
      void loadProducts();
    }, [loadProducts])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.heading}>All Products</Text>

      {loading && (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="large" color="#060057" />
          <Text style={styles.statusText}>Loading products...</Text>
        </View>
      )}

      {!loading && !!error && (
        <View style={styles.statusContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={() => {
            setError("");
            setLoading(true);
            void loadProducts();
            }}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && products.length === 0 && (
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>No products found.</Text>
        </View>
      )}

      {!loading &&
        !error &&
        products.map((product, index) => {
          const imageUri =
            product.imageUrl || product.image || product.photoUrl;

          return (
            <View
              key={String(product.id ?? index)}
              style={styles.productCard}
            >
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={styles.productImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderText}>No image available</Text>
                </View>
              )}

              <Text style={styles.name}>
                {product.name || "Unnamed product"}
              </Text>
              <Text style={styles.version}>
                Version: {product.version || "Not specified"}
              </Text>

              {product.id != null && (
                <Text style={styles.id}>ID: {String(product.id)}</Text>
              )}
            </View>
          );
        })}

<View style={styles.moreActionView}>
        <ThemedText type="title" style={styles.header}>More Actions</ThemedText>
        <Link href={'/'} style={styles.moreActionLinks}>
          <Text style={styles.moreActionText}>Add a product</Text>
        </Link>
        <Link href={'update'} style={styles.moreActionLinks}>
        <Text style={styles.moreActionText}>Update a product</Text>
      </Link>
      <Link href={'delete'} style={styles.moreActionLinks}>
        <Text style={styles.moreActionText}>Delete a product</Text>
      </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgba(228, 143, 17, 0.79)",
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  heading: {
    marginBottom: 20,
    color: "#1f2937",
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  productCard: {
    marginBottom: 18,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#fed7aa",
    backgroundColor: "#fff7ed",
  },
  productImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
  },
  imagePlaceholder: {
    width: "100%",
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
  },
  placeholderText: {
    color: "#6b7280",
    fontSize: 15,
  },
  name: {
    marginTop: 14,
    color: "#111827",
    fontSize: 20,
    fontWeight: "700",
  },
  version: {
    marginTop: 6,
    color: "#374151",
    fontSize: 16,
  },
  id: {
    marginTop: 6,
    color: "#6b7280",
    fontSize: 14,
  },
  statusContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  statusText: {
    marginTop: 10,
    color: "#1f2937",
    fontSize: 16,
    textAlign: "center",
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 16,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#2563eb",
  },
  header: {
    color: "#1f2937",
    fontSize: 28,
    lineHeight: 36,
    textAlign: "center",
    marginBottom: 24,
  },
  retryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  moreActionView: {
    marginTop: 24,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#fff7ed",
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  
  moreActionLinks: {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    textAlign: 'center'
  },
  
  moreActionText: {
    color: "#2563eb",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});