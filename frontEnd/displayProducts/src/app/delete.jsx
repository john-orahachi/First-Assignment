import { Text, Pressable, View, StyleSheet, TextInput, ScrollView } from "react-native";
import { ThemedText }  from "@/components/themed-text";
import { useState } from "react";
import { Link } from "expo-router";
export default function Delete() {
  const API_BASE_URL = "";
  const [id, setId] = useState('');
  let [resp, setResp] = useState('');
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <ThemedText type="title" style={styles.header}>Enter Product ID</ThemedText>
      <TextInput 
        style={styles.product}
        placeholder="Enter ID"
        value={id}
        onChangeText={setId}
      ></TextInput>
      <Pressable onPress={async () =>{
        try{
          

          const response = await fetch(`${API_BASE_URL}/api/delete`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
          });
              
              const data = response.status === 204 ? {} : await response.json();
              
              if (!response.ok) {
                throw new Error(data.message || `Delete failed (${response.status})`);
              }
              
              setResp(data.message || "Product deleted successfully.");
      }
      catch(error){
          console.error(error);
         setResp(error instanceof Error ? error.message : String(error));
        }
    }}
      style={styles.btn}
      >
        <Text style={styles.btnText}>Delete Product</Text>

      </Pressable>
      <Text style={{color: '#000', textAlign: 'center', marginTop: 10, fontWeight: 800, fontSize: 20,}}>{resp}</Text>
      <View style={styles.moreActionView}>
        <ThemedText type="title" style={styles.header}>More Actions</ThemedText>
        <Link href={'/'} style={styles.moreActionLinks}>
          <Text style={styles.moreActionText}>Add a product</Text>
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
