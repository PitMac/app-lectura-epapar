import { View } from "react-native";
import { Button, Text } from "../components/elements";
import { FontAwesome } from "@expo/vector-icons";
import {
  HomeScreen,
  ListReadingsScreen,
  SynchronizationScreen,
} from "../screens";
import { Avatar } from "react-native-paper";
import { removeStoragePropFromObject } from "../utils";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

const closeSesion = async (navigation) => {
  await removeStoragePropFromObject("configuration", "usuario");
  navigation.navigate("Welcome");
};

const MainTabNavigator = () => (
  <Tab.Navigator
    initialRouteName="Home"
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: "white",
      tabBarInactiveTintColor: "grey",
      tabBarStyle: { backgroundColor: "#24647d" },
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeStackScreen}
      options={{
        tabBarLabel: "Inicio",
        tabBarIcon: ({ color }) => (
          <FontAwesome name={"clipboard"} size={25} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Readings"
      component={ReadingsStackScreen}
      options={{
        tabBarLabel: "Lecturas",
        tabBarIcon: ({ color }) => (
          <FontAwesome name={"th-list"} size={26} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Synchronization"
      component={SynchronizationStackScreen}
      options={{
        tabBarLabel: "Sincronización",
        tabBarIcon: ({ color }) => (
          <FontAwesome name={"database"} size={26} color={color} />
        ),
      }}
    />
  </Tab.Navigator>
);

export default MainTabNavigator;

const HomeStackScreen = ({ navigation }) => (
  <HomeStack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: "#24647d",
      },
      headerTintColor: "#fff",
      headerLeft: () => (
        <View style={{ paddingRight: 10 }}>
          <Avatar.Image
            source={require("../../assets/images/default_profile.png")}
            size={30}
          />
        </View>
      ),
      headerTitleStyle: {
        fontWeight: "bold",
      },
    }}
  >
    <HomeStack.Screen
      name="Home"
      component={HomeScreen}
      options={{
        title: "Tomar Lecturas",
        headerRight: () => (
          <Button
            onPress={() => closeSesion(navigation)}
            color="#24647d"
            children={
              <Text
                style={{
                  fontWeight: "bold",
                  color: "red",
                  paddingHorizontal: 10,
                  fontSize: 14,
                }}
              >
                Salir
              </Text>
            }
          />
        ),
      }}
    />
  </HomeStack.Navigator>
);

const ReadingsStackScreen = ({ navigation }) => (
  <HomeStack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: "#24647d",
      },
      headerTintColor: "#fff",
      headerLeft: () => (
        <View style={{ paddingRight: 10 }}>
          <Avatar.Image
            source={require("../../assets/images/default_profile.png")}
            size={30}
          />
        </View>
      ),
      headerTitleStyle: {
        fontWeight: "bold",
      },
    }}
  >
    <HomeStack.Screen
      name="Readings"
      component={ListReadingsScreen}
      options={{
        title: "Lecturas Realizadas",
        headerRight: () => (
          <Button
            onPress={() => closeSesion(navigation)}
            color="#24647d"
            children={
              <Text
                style={{
                  fontWeight: "bold",
                  color: "red",
                  paddingHorizontal: 10,
                  fontSize: 14,
                }}
              >
                Salir
              </Text>
            }
          />
        ),
      }}
    />
  </HomeStack.Navigator>
);

const SynchronizationStackScreen = ({ navigation }) => (
  <HomeStack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: "#24647d",
      },
      headerTintColor: "#fff",
      headerLeft: () => (
        <View style={{ paddingRight: 10 }}>
          <Avatar.Image
            source={require("../../assets/images/default_profile.png")}
            size={30}
          />
        </View>
      ),
      headerTitleStyle: {
        fontWeight: "bold",
      },
    }}
  >
    <HomeStack.Screen
      name="Synchronization"
      component={SynchronizationScreen}
      options={{
        title: "Sincronización de Datos",
        headerRight: () => (
          <Button
            onPress={() => closeSesion(navigation)}
            color="#24647d"
            children={
              <Text
                style={{
                  fontWeight: "bold",
                  color: "red",
                  paddingHorizontal: 10,
                  fontSize: 14,
                }}
              >
                Salir
              </Text>
            }
          />
        ),
      }}
    />
  </HomeStack.Navigator>
);
