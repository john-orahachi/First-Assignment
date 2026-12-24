import { useState } from "react";
import {
  Image, Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";
import { Link } from "expo-router";
import { ThemedText }  from "@/components/themed-text";
import * as ImagePicker from "expo-image-picker";

export default function Update() {
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [resp, setResp] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const API_BASE_URL = "";
  async function chooseProductPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setSelectedPhoto(result.assets[0]);
    }
  }

  async function handleUpdate() {
    
    try {
      const trimmedId = id.trim();
      const trimmedName = name.trim();
      const trimmedVersion = version.trim();

    if (!trimmedId) {
      setResp("Enter the ID of the product to update.");
      return;
    }

    if (!selectedPhoto && !trimmedName && !trimmedVersion) {
      setResp("Choose a photo or enter a name or version to update.");
      return;
    }

    const formData = new FormData();
    formData.append("id", trimmedId);
    formData.append("name", trimmedName);
    formData.append("version", trimmedVersion);

      if (selectedPhoto) {
        const mimeType = selectedPhoto.mimeType || "image/jpeg";
        const fileName =
          selectedPhoto.fileName ||
          (mimeType === "image/png" ? "product-image.png" : "product-image.jpg");

        if (Platform.OS === "web") {
          const imageResponse = await fetch(selectedPhoto.uri);
          if (!imageResponse.ok) {
            throw new Error("Could not read the selected image.");
          }

          const imageBlob = await imageResponse.blob();
          formData.append("image", imageBlob, fileName);
        } else {
          const imageFile = new File(selectedPhoto.uri)
          formData.append("image", imageFile);
        }
      }

      const response = await expoFetch(`${API_BASE_URL}/api/update`, {
        method: "PUT",
        body: formData,
      });

      const data = response.status === 204 ? {} : await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || `Update failed (${response.status})`
        );
      }

      setResp(data.message || "Product updated successfully.");
    } catch (error) {
      console.error(error);
      setResp(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.header}>Update Product</Text>

      <TextInput
        style={styles.product}
        placeholder="Enter product ID"
        value={id}
        onChangeText={setId}
      />
      <TextInput
        style={styles.product}
        placeholder="Enter new product name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.product}
        placeholder="Enter new version"
        value={version}
        onChangeText={setVersion}
      />

      <Pressable onPress={chooseProductPhoto} style={styles.photoButton}>
        <Text style={styles.photoButtonText}>
          {selectedPhoto ? "Choose a different photo" : "Choose product photo"}
        </Text>
      </Pressable>

      {selectedPhoto ? (
        <Image
          source={{ uri: selectedPhoto.uri }}
          style={styles.productPhoto}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Text style={styles.photoPlaceholderText}>No new photo selected</Text>
        </View>
      )}

      <Pressable style={styles.btn} onPress={handleUpdate}>
        <Text style={styles.btnText}>Update Product</Text>
      </Pressable>

      {!!resp && <Text style={styles.response}>{resp}</Text>}

      <View style={styles.moreActionView}>
              <ThemedText type="title" style={styles.header}>More Actions</ThemedText>
              <Link href={'/'} style={styles.moreActionLinks}>
                <Text style={styles.moreActionText}>Add a product</Text>
              </Link>
              <Link href={'delete'} style={styles.moreActionLinks}>
              <Text style={styles.moreActionText}>Delete a product</Text>
            </Link>
            <Link href={'allProducts'} style={styles.moreActionLinks}>
              <Text style={styles.moreActionText}>See All Products</Text>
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
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  header: {
    color: "#1f2937",
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 24,
  },
  product: {
    height: 52,
    paddingHorizontal: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    color: "#111827",
    fontSize: 16,
  },
  photoButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#2563eb",
    borderRadius: 10,
    backgroundColor: "#ffffff",
  },
  photoButtonText: {
    color: "#2563eb",
    fontSize: 16,
    fontWeight: "600",
  },
  productPhoto: {
    width: "100%",
    height: 220,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: "#ffffff",
  },
  photoPlaceholder: {
    width: "100%",
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    backgroundColor: "#ffffff",
  },
  photoPlaceholderText: {
    color: "#6b7280",
    fontSize: 15,
  },
  btn: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    paddingVertical: 15,
    borderRadius: 10,
    backgroundColor: "#2563eb",
  },
  btnText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  response: {
    color: "#111827",
    textAlign: "center",
    marginTop: 12,
    fontSize: 16,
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