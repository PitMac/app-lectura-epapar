import React, { useEffect } from "react";
import { Image, StyleSheet, ImageBackground } from "react-native";
import { Block, Button, Text } from "../components/elements";
import { theme } from "../styles";
import { getToken, storeToken, Database } from "../utils";
import { TABLES_CONTROL } from "../utils/Constants";
import { AuthContext } from "../components/Context";
const sqlite_service = new Database();

const logoImage = require("../../assets/images/Logo.png");

export default function Welcome(props) {
  const { navigation } = props;
  const { logout } = React.useContext(AuthContext);
  useEffect(() => {
    const init = async () => {
      await logout();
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
    };

    init();
  }, []);

  return (
    <ImageBackground
      source={require("../../assets/images/fondo.jpg")}
      style={{ width: "100%", height: "100%" }}
    >
      <Block style={{ backgroundColor: "#00000030" }}>
        <Image
          animation={"bounceIn"}
          duration={1200}
          delay={200}
          resizeMode="cover"
          style={styles.logoImg}
          source={logoImage}
        />
        <Block
          style={{ marginTop: "40%" }}
          middle
          flex={0.5}
          margin={[10, theme.sizes.padding * 2]}
        >
          <Button
            onPress={() => navigation.navigate("Login")}
            style={{ borderRadius: 12 }}
            gradient
            startColor="#24647d"
            endColor="#24647d"
            children={
              <Text center bold white style={{ fontSize: 20 }}>
                Inicio de Sesion
              </Text>
            }
          />
          <Button
            onPress={() => navigation.navigate("Licensed")}
            style={{ borderRadius: 12 }}
            gradient
            startColor="#ed9800"
            endColor="#ed9800"
            children={
              <Text center bold white style={{ fontSize: 20 }}>
                Obtener Licencia
              </Text>
            }
          />
        </Block>
      </Block>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  stepsContainer: {
    position: "absolute",
    bottom: theme.sizes.base * 3,
    right: 0,
    left: 0,
  },
  steps: {
    width: 5,
    height: 5,
    borderRadius: 5,
    marginHorizontal: 2.5,
  },
});
