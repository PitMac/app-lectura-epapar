import { useState, useEffect } from "react";
import {
  View,
  Image,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
} from "react-native";
import { getToken, storeToken, Database } from "../utils";
import { TABLES_CONTROL } from "../utils/Constants";

const { width } = Dimensions.get("window");
const logoIcon = require("../../assets/images/Logo.png");
const sqlite_service = new Database();

export default function AuthLoadingScreen(props) {
  const { navigation } = props;
  const [logoAnime, setLogoAnime] = useState(new Animated.Value(0));
  const [logoText, setLogoText] = useState(new Animated.Value(0));
  const [isloadingSpinner, setIsloadingSpinner] = useState(false);

  useEffect(async () => {
    Animated.parallel([
      Animated.spring(logoAnime, {
        toValue: 1,
        tension: 10,
        friction: 2,
        duration: 1000,
      }).start(),

      Animated.timing(logoText, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsloadingSpinner(true);

      setTimeout(() => {
        setIsloadingSpinner(false);
        bootstrapAsync();
      }, 1500);
    });
  }, [props]);

  const bootstrapAsync = async () => {
    const configuration = await getToken("configuration");
    if (!configuration) {
      const massiveTables = await sqlite_service.createMassiveTable(
        TABLES_CONTROL,
        []
      );
      if (massiveTables) {
        await storeToken({ databaseinitialization: true }, "configuration");
      }
    }
    if (configuration && "licensed" in configuration) {
      objectInformationJwt = configuration.usuario;
      if (objectInformationJwt === undefined) {
        navigation.navigate("Welcome");
      } else {
        navigation.navigate("Home");
      }
    } else {
      navigation.navigate("Welcome");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <Animated.View
          style={{
            opacity: logoAnime,
            top: logoAnime.interpolate({
              inputRange: [0, 1],
              outputRange: [80, 0],
            }),
          }}
        >
          <Image
            style={{ alignSelf: "center", width: width * 0.8 }}
            source={logoIcon}
            resizeMode="contain"
          />

          {isloadingSpinner ? (
            <ActivityIndicator
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                alignItems: "center",
                justifyContent: "center",
              }}
              size="large"
              color="#24647d"
            />
          ) : null}
        </Animated.View>
        <Animated.View style={{ opacity: logoText }}>
          <Text style={styles.logoText}> POWERED BY: SISTEMAS CONTROL</Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  logoText: {
    color: "#24647d",
    fontFamily: "OpenSans-Regular",
    fontSize: 20,
    marginTop: 29.1,
    fontWeight: "bold",
  },
});
