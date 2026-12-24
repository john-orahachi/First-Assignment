import { Platform, Image, Text, Pressable, View, StyleSheet, TextInput, ScrollView } from "react-native";
import { ThemedText }  from "@/components/themed-text";
import { useState } from "react";
import { Link } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";
export default function Index() {
  const [name, setName] = useState("");
  const [version, setVersion] = useState('');
  const [id, setId] = useState('');
  let [resp, setResp] = useState('');
  const API_BASE_URL = "";
  const [photoAsset, setPhotoAsset] = useState(null);

async function chooseProductPhoto() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
  });

  if (!result.canceled && result.assets.length > 0) {
    setPhotoAsset(result.assets[0]);
  }
}
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <ThemedText type="title" style={styles.header}>Enter Product Details</ThemedText>
      <TextInput 
        onChangeText={setName}
        style={styles.product} 
        placeholder="Enter Bible name"
        value={name}></TextInput>
      <TextInput 
        style={styles.product} 
        placeholder="Enter Version"
        value={version}
        onChangeText={setVersion}></TextInput>
      <TextInput 
        style={styles.product}
        placeholder="Enter ID"
        value={id}
        onChangeText={setId}
      ></TextInput>
      <Pressable
  onPress={chooseProductPhoto}
  style={styles.photoButton}
>
  <Text style={styles.photoButtonText}>
    {photoAsset ? "Choose a different photo" : "Choose product photo"}
  </Text>
</Pressable>

{photoAsset ? (
  <Image
    source={{ uri: photoAsset.uri }}
    style={styles.productPhoto}
    resizeMode="cover"
  />
) : (
  <View style={styles.photoPlaceholder}>
    <Text style={styles.photoPlaceholderText}>No photo selected</Text>
  </View>
)}
      <Pressable onPress={async () =>{
        
        if(!name || !String(name).trim() || !version || !String(version).trim() || !id || !String(id).trim() ){
          setResp("Name or Version or Id cannot be empty");
          return;
        }
        if(!id || !String(id).trim()){
          setResp("Id CANNOT be empty");
          return;
        }
    
        try{  
          const formData = new FormData();
          formData.append('name', String(name).trim());
          formData.append('version', String(version).trim());
          formData.append('id', String(id).trim());
          if (photoAsset) {
            const allowedMimeTypes = [
              'image/jpeg', 'image/png', 'image/webp', 'image/gif'
            ];
            const fileName = photoAsset.fileName || 'product-image';
          
            if (Platform.OS === "web") {
              const imageResponse = await fetch(photoAsset.uri);
          
              if (!imageResponse.ok) {
                throw new Error("Could not read the selected image.");
              }
          
              const imageBlob = await imageResponse.blob();
              const mimeType = photoAsset.mimeType || imageBlob.type;

              if(!allowedMimeTypes.includes(mimeType)){
                throw new Error("The selected photo must be JPEG, PNG, WebP, or GIF.");
              }

              formData.append("image", imageBlob, fileName);
            } else {
              const mimeType = photoAsset.mimeType;

              if(!mimeType || !allowedMimeTypes.includes(mimeType)){
                throw new Error("Could not determine a supported image type for this photo.")
              }
              formData.append("image", new File(photoAsset.uri));
            }
          }
          const response = await expoFetch(`${API_BASE_URL}/api/add`,{
            method: 'POST', 
            body: formData,
        });
        
        const data = await response.json();
        if(!response.ok){
          throw new Error(data.message || data.error || 'Server not available, try again shortly');
        }
               
        setResp(data.message || data.error || 'Server not available');
      }
      catch(error){
          console.error(error);
         setResp(error instanceof Error ? error.message : String(error));
        }
    }}
      style={styles.btn}
      >
        <Text style={styles.btnText}>Submit Product</Text>

      </Pressable>
      <Text style={{color: '#000', textAlign: 'center', marginTop: 10, fontWeight: 800, fontSize: 20,}}>{resp}</Text>
      <View style={styles.moreActionView}>
        <ThemedText type="title" style={styles.header}>More Actions</ThemedText>
        <Link href={'delete'} style={styles.moreActionLinks}>
          <Text style={styles.moreActionText}>Delete a product</Text>
        </Link>
        <Link href={'update'} style={styles.moreActionLinks}>
        <Text style={styles.moreActionText}>Update a product</Text>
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
    lineHeight: 36,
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
