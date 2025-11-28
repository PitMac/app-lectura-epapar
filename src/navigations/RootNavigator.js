import React, { useState, useEffect } from "react";
import {
  Text,
  Animated,
  StyleSheet,
  Dimensions,
  View,
  Image,
  ActivityIndicator,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import {
  LoginScreen,
  LicensedScreen,
  AuthLoadingScreen,
  WelcomeScreen,
} from "../screens";
import { AuthContext } from "../components/Context";
import MainTabNavigator from "./MainTabNavigator";
import { Provider as PaperProvider } from "react-native-paper";
import { getToken } from "../utils";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
const { width } = Dimensions.get("window");
const Stack = createNativeStackNavigator();
const logoIcon = require("../../assets/images/Logo.png");

export default function RootNavigator(props) {
  const [logoAnime, setLogoAnime] = useState(new Animated.Value(0));
  const [logoText, setLogoText] = useState(new Animated.Value(0));
  const [isloadingSpinner, setIsloadingSpinner] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [initialRouteName, setInitialRouteName] = useState("Home");

  useEffect(() => {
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
  }, []);

  const bootstrapAsync = async () => {
    const configuration = await getToken("configuration");

    if (configuration && "licensed" in configuration) {
      let objectInformationJwt = configuration?.usuario;

      if (objectInformationJwt === undefined) {
        setInitialRouteName("Welcome");
        setIsLogin(true);
      } else {
        setInitialRouteName("Home");
        setIsLogin(true);
      }
    } else {
      setInitialRouteName("Welcome");
      setIsLogin(true);
    }
  };

  const authContext = React.useMemo(
    (props) => ({
      logout: () => {
        setInitialRouteName("Welcome");
      },
    }),
    []
  );

  return (
    <PaperProvider>
      <NavigationContainer>
        <AuthContext.Provider value={authContext}>
          {!isLogin && (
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
                  <Text style={styles.logoText}>
                    {" "}
                    POWERED BY: SISTEMAS CONTROL
                  </Text>
                </Animated.View>
              </View>
            </SafeAreaView>
          )}
          {isLogin && (
            <Stack.Navigator initialRouteName={initialRouteName}>
              <Stack.Screen
                name="Home"
                component={MainTabNavigator}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Auth"
                component={AuthLoadingScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Welcome"
                component={WelcomeScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Licensed"
                component={LicensedScreen}
                options={{ headerShown: false }}
              />
            </Stack.Navigator>
          )}
        </AuthContext.Provider>
      </NavigationContainer>
    </PaperProvider>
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
