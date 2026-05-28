import React, { useState } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  StatusBar, 
  SafeAreaView,
  Share,
  Alert
} from "react-native";
import * as Network from "expo-network";

export default function App() {
  const [networkType, setNetworkType] = useState("Tap to check");
  const [speed, setSpeed] = useState(null);
  const [ping, setPing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [accentColor, setAccentColor] = useState("#00E5FF");

  const THEMES = [
    { name: "Cyan", color: "#00E5FF" },
    { name: "Pink", color: "#FF4081" },
    { name: "Green", color: "#00E676" },
    { name: "Gold", color: "#FFD600" },
  ];

  const checkNetwork = async () => {
    setSpeed(null);
    setPing(null);
    setNetworkInfo(null);
    const state = await Network.getNetworkStateAsync();
    setNetworkType(state.type);
    fetchNetworkInfo();
  };

  const fetchNetworkInfo = async () => {
    try {
      const response = await fetch("https://ipapi.co/json/");
      const data = await response.json();
      setNetworkInfo({
        ip: data.ip,
        isp: data.org,
        location: `${data.city}, ${data.country_name}`,
      });
    } catch (error) {
      console.log("Failed to fetch network info:", error);
    }
  };

  const measurePing = async () => {
    setLoading(true);
    setSpeed(null);
    setPing(null);
    setNetworkInfo(null);
    try {
      let totalPing = 0;
      const samples = 3;
      for (let i = 0; i < samples; i++) {
        const start = Date.now();
        // Using a tiny file to avoid high data usage and potential timeouts
        await fetch("https://proof.ovh.net/files/100kb.dat", { method: 'GET', mode: 'no-cors' });
        const end = Date.now();
        totalPing += (end - start);
      }
      setPing(Math.round(totalPing / samples));
    } catch (error) {
      console.log("Ping test failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const testSpeed = async () => {
    setLoading(true);
    setSpeed(null); 
    setPing(null);
    setNetworkInfo(null);
    setProgress(0);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const startTime = Date.now();
      let loadedBytes = 0;
      
      xhr.open("GET", "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3?" + startTime, true);
      xhr.responseType = "blob";

      xhr.onprogress = (event) => {
        loadedBytes = event.loaded;
        if (event.lengthComputable) {
          const percentComplete = (event.loaded / event.total);
          setProgress(percentComplete);
        }
      };

      xhr.onload = () => {
        const endTime = Date.now();
        const duration = (endTime - startTime) / 1000;
        
        // Calculate speed in Mbps based on actual downloaded bytes
        const sizeInMb = loadedBytes / (1024 * 1024);
        const calculatedSpeed = ((sizeInMb * 8) / duration).toFixed(2);
        
        setSpeed(calculatedSpeed);
        setLoading(false);
        resolve();
      };

      xhr.onerror = (error) => {
        console.log("Speed test failed:", error);
        setLoading(false);
        reject(error);
      };

      xhr.send();
    });
  };

  const handleShare = async () => {
    const message = speed 
      ? `My Internet Speed is ${speed} Mbps on ${networkType.replace('_', ' ')}! Checked with DataSpeedApp.`
      : `My Network Latency is ${ping} ms on ${networkType.replace('_', ' ')}! Checked with DataSpeedApp.`;
    
    try {
      const result = await Share.share({
        message,
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
    
      <View style={styles.header}>
        <Text style={styles.brand}>Data<Text style={[styles.brandAccent, { color: accentColor }]}>Speed</Text></Text>
        <View style={styles.themePicker}>
          {THEMES.map((theme) => (
            <TouchableOpacity 
              key={theme.name}
              style={[
                styles.themeDot, 
                { backgroundColor: theme.color },
                accentColor === theme.color && styles.themeDotActive
              ]}
              onPress={() => setAccentColor(theme.color)}
            />
          ))}
        </View>
      </View>

      
      <View style={styles.centerStage}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <View style={styles.progressCircleContainer}>
              <ActivityIndicator style={{ transform: [{ scale: 2.5 }] }} size="large" color={accentColor} />
              <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
            </View>
            <Text style={[styles.loadingText, { color: accentColor }]}>DOWNLOADING TEST DATA</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: accentColor, shadowColor: accentColor }]} />
            </View>
          </View>
        ) : (
          <View style={styles.resultWrapper}>
            <Text style={styles.networkLabel}>{networkType.replace('_', ' ')}</Text>
            
            {networkInfo && (
              <View style={styles.infoCard}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>IP ADDRESS</Text>
                  <Text style={styles.infoValue}>{networkInfo.ip}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>PROVIDER</Text>
                  <Text style={styles.infoValue} numberOfLines={1}>{networkInfo.isp}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>LOCATION</Text>
                  <Text style={styles.infoValue}>{networkInfo.location}</Text>
                </View>
              </View>
            )}

            <View style={styles.resultsRow}>
              {speed && (
                <View style={styles.speedCircle}>
                  <Text style={styles.speedValue}>{speed}</Text>
                  <Text style={[styles.speedUnit, { color: accentColor }]}>Mbps</Text>
                </View>
              )}
              {ping && (
                <View style={[styles.speedCircle, styles.pingCircle]}>
                  <Text style={styles.speedValue}>{ping}</Text>
                  <Text style={[styles.speedUnit, { color: accentColor }]}>ms Ping</Text>
                </View>
              )}
            </View>
            {(speed || ping) && (
              <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                <Text style={[styles.shareButtonText, { color: accentColor }]}>Share Results</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

    
      <View style={styles.footer}>
        <TouchableOpacity style={styles.secondaryButton} onPress={checkNetwork}>
          <Text style={styles.secondaryButtonText}>Check Network</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={measurePing}
          disabled={loading}
        >
          <Text style={styles.secondaryButtonText}>Test Ping</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.primaryButton, { backgroundColor: accentColor, shadowColor: accentColor }]} 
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 24,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  brandAccent: {
    // color: "#00E5FF",  // Dynamic
  },
  themePicker: {
    flexDirection: "row",
    gap: 8,
  },
  themeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  themeDotActive: {
    borderColor: "#FFFFFF",
    transform: [{ scale: 1.2 }],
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
    marginTop: 20,
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "600",
    opacity: 0.8,
  },
  progressCircleContainer: {
    width: 100,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  progressText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
    position: "absolute",
  },
  progressBarBg: {
    width: 200,
    height: 4,
    backgroundColor: "#1E2228",
    borderRadius: 2,
    marginTop: 20,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#00E5FF",
    shadowColor: "#00E5FF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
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
    paddingHorizontal: 15,
    paddingVertical: 20,
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
  },
  pingCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderColor: "#1E2228",
    shadowColor: "#FF4081",
  },
  infoCard: {
    width: "85%",
    backgroundColor: "rgba(30, 34, 40, 0.5)",
    borderRadius: 20,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
  },
  infoItem: {
    marginBottom: 12,
  },
  infoLabel: {
    color: "#71767C",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  infoValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  primaryButton: {
    backgroundColor: "#00E5FF",
    paddingVertical: 15,
    paddingHorizontal: 20,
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
    fontSize: 14,
  },
  secondaryButton: {
    paddingVertical: 15,
    paddingHorizontal: 5,
  },
  secondaryButtonText: {
    color: "#71767C",
    fontWeight: "600",
    fontSize: 14,
  },
  shareButton: {
    marginTop: 30,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1E2228",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  shareButtonText: {
    color: "#00E5FF",
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: 1,
  },
});