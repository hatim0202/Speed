import React, { useState } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  StatusBar, 
  SafeAreaView 
} from "react-native";
import * as Network from "expo-network";

export default function App() {
  const [networkType, setNetworkType] = useState("Tap to check");
  const [speed, setSpeed] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkNetwork = async () => {
    const state = await Network.getNetworkStateAsync();
    setNetworkType(state.type);
  };

  const testSpeed = async () => {
    setLoading(true);
    setSpeed(null); 
    try {
      const start = Date.now();
      const response = await fetch("https://proof.ovh.net/files/10Mb.dat");
      await response.blob();
      const end = Date.now();
      const duration = (end - start) / 1000;
      setSpeed(((10 * 8) / duration).toFixed(2));
    } catch (error) {
      console.log("Speed test failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
    
      <View style={styles.header}>
        <Text style={styles.brand}>Data<Text style={styles.brandAccent}>Speed</Text></Text>
      </View>

      
      <View style={styles.centerStage}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00E5FF" />
            <Text style={styles.loadingText}>Measuring...</Text>
          </View>
        ) : (
          <View style={styles.resultWrapper}>
            <Text style={styles.networkLabel}>{networkType.replace('_', ' ')}</Text>
            {speed && (
              <View style={styles.speedCircle}>
                <Text style={styles.speedValue}>{speed}</Text>
                <Text style={styles.speedUnit}>Mbps</Text>
              </View>
            )}
          </View>
        )}
      </View>

    
      <View style={styles.footer}>
        <TouchableOpacity style={styles.secondaryButton} onPress={checkNetwork}>
          <Text style={styles.secondaryButtonText}>Check Network</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={testSpeed}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>Test Speed</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F1115", 
  },
  header: {
    paddingHorizontal: 30,
    paddingTop: 40,
  },
  brand: {
    fontSize: 24,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  brandAccent: {
    color: "#00E5FF", 
  },
  centerStage: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    alignItems: "center",
  },
  loadingText: {
    color: "#00E5FF",
    marginTop: 15,
    fontSize: 16,
    letterSpacing: 2,
    fontWeight: "300",
  },
  resultWrapper: {
    alignItems: "center",
  },
  networkLabel: {
    color: "#71767C",
    fontSize: 14,
    textTransform: "uppercase",
    letterSpacing: 3,
    marginBottom: 20,
  },
  speedCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    borderColor: "#1E2228",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#161A1F",
    // Outer Glow
    shadowColor: "#00E5FF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 25,
    elevation: 10,
  },
  speedValue: {
    fontSize: 58,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  speedUnit: {
    fontSize: 16,
    color: "#00E5FF",
    fontWeight: "600",
    marginTop: -5,
  },
  footer: {
    flexDirection: "row",
    padding: 30,
    justifyContent: "space-between",
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#00E5FF",
    paddingVertical: 18,
    paddingHorizontal: 35,
    borderRadius: 20,
    shadowColor: "#00E5FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  primaryButtonText: {
    color: "#0F1115",
    fontWeight: "bold",
    fontSize: 16,
  },
  secondaryButton: {
    paddingVertical: 18,
  },
  secondaryButtonText: {
    color: "#71767C",
    fontWeight: "600",
    fontSize: 16,
  },
});