import { useState } from "react";
import {
  ImageBackground,
  StyleSheet,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import {
  Block,
  Button,
  Input,
  Text,
  MessageError,
  Loader,
} from "../components/elements";
import { theme } from "../styles";
import { mergeStorage, Database } from "../utils";
import axios from "axios";

const { width } = Dimensions.get("window");
const sqlite_service = new Database();

export default function LicensedScreen(props) {
  const { navigation } = props;
  const [licensed, setLicensed] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const hasErrors = (key) => (errors.includes(key) ? styles.hasErrors : null);

  const handleLicensed = () => {
    const errors = [];
    if (licensed === "") {
      errors.push("licensed");
    }
    if (password === "") {
      errors.push("password");
    }

    if (errors.length > 0) {
      setErrors(errors);
    } else {
      setIsLoading(true);
      const licensedData = {
        cliente: licensed,
        clave: password,
        referencia: "EPAPARLECTURA",
      };

      licensedAuth(licensedData)
        .then(async (res) => {
          if (res.data.length) {
            const url = res.data[0].clave;
            const decodeUrl = url.replace(/\*/g, "/");
            mergeStorage(
              { licensed: { route: decodeUrl }, network: "offline" },
              "configuration"
            );
            await fillUpDatabase(decodeUrl)
              .then(async (information) => {
                for (const prop of Object.keys(information)) {
                  if (!information[prop]?.length) continue;
                  try {
                    await sqlite_service.clearTable(prop);
                    await sqlite_service.insertQueryByArrayOfObject(
                      prop,
                      information[prop]
                    );
                  } catch (error) {
                    Alert.alert(
                      "SQLite ERROR",
                      `Tabla: ${prop}\n\nError: ${error.message}\n\nStack:\n${error.stack}`,
                      [{ text: "OK" }]
                    );
                    throw error;
                  }
                }
              })
              .catch((error) => {
                Alert.alert("Error", "Ocurrio un error al obtener los datos!", [
                  { text: "OK" },
                ]);
              });
            setIsLoading(false);
            Alert.alert(
              "Confirmación",
              "Su licencia se validó de manera sastifactoria !",
              [
                {
                  text: "OK",
                  onPress: () => {
                    navigation.navigate("Welcome");
                  },
                },
              ]
            );
          } else {
            Alert.alert(
              "Información",
              "Datos de licencia no son validos, por favor digite nuevamente !",
              [{ text: "OK" }]
            );
            setIsLoading(false);
          }
        })
        .catch((error) => {
          setIsLoading(false);
          Alert.alert(
            "Error",
            "Upps, ha ocurrido un error, por favor contacte con el administrador, o verifique su conexión a internet !",
            [{ text: "OK" }]
          );
        });
    }
  };

  const fillUpDatabase = (urlEncoded) => {
    const DOWNLOAD_DATA = `${urlEncoded}sync/data/download`;
    return axios
      .get(DOWNLOAD_DATA)
      .then((res) => {
        if (res.data.statusCode === 200) {
          return res.data.data;
        } else {
          return [];
        }
      })
      .catch((error) => {});
  };

  const licensedAuth = (data) => {
    const SERVER_URL = "https://sistemascontrol.ec";
    const formData = new URLSearchParams();
    formData.append("clave", data.clave);
    formData.append("cliente", data.cliente);
    formData.append("referencia", "EPAPARLECTURA ");
    const LICENSED_ENDPOINT = `${SERVER_URL}/Restaurante/Controller/BuscarLicencia.php`;
    const config = {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
    };

    return axios
      .post(LICENSED_ENDPOINT, formData.toString(), config)
      .then((res) => {
        let licensed = [];
        if (res.data) {
          licensed = res.data;
        }

        return licensed;
      })
      .catch((error) => {});
  };

  return (
    <ImageBackground
      source={require("../../assets/images/licencia.png")}
      style={{ width: "100%", height: "100%" }}
    >
      <Block>
        <Loader loading={isLoading} />
        <Image
          animation={"bounceIn"}
          duration={1200}
          delay={200}
          style={styles.logoImg}
          //source={require('../assets/images/Logo.png')}
        />
        <Block padding={[0, theme.sizes.base * 2]}>
          <KeyboardAvoidingView
            keyboardVerticalOffset={-300}
            behavior={"padding"}
          >
            <Input
              defaultValue={licensed}
              onChangeText={(text) => setLicensed(text)}
              style={[styles.input, hasErrors("licensed")]}
              placeholder="Ingrese su Ruc"
              placeholderTextColor="grey"
              error={hasErrors("licensed")}
              messageError={
                licensed.length > 4
                  ? null
                  : hasErrors("licensed")
                  ? () => <MessageError rule="Debes ingresar un RUC valido" />
                  : null
              }
              leftIcon="person"
              leftStyle={styles.iconLeftPosition}
            />
            <Input
              secure
              error={hasErrors("password")}
              style={[styles.input, hasErrors("password")]}
              defaultValue={password}
              onChangeText={(text) => setPassword(text)}
              placeholder="Ingrese su contraseña"
              placeholderTextColor="grey"
              messageError={
                password.length > 4
                  ? null
                  : hasErrors("password")
                  ? () => (
                      <MessageError rule="Debes ingresar una contrasena valida" />
                    )
                  : null
              }
              leftIcon="key"
              leftStyle={styles.iconLeftPosition}
            />
            <Button
              onPress={handleLicensed}
              style={{ borderRadius: 10 }}
              gradient
              startColor="#24647d"
              endColor="#24647d"
              children={
                <Text
                  center
                  bold
                  white
                  style={{ fontSize: 20, color: "#ffffff" }}
                >
                  Obtener Licencia
                </Text>
              }
            />
          </KeyboardAvoidingView>
        </Block>
      </Block>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  logoImg: {
    flex: 1,
    height: null,
    width: width * 0.8,
    alignSelf: "center",
    resizeMode: "contain",
  },
  input: {
    backgroundColor: "white",
    borderRadius: 5,
    borderWidth: 1,
    paddingHorizontal: 40,
    fontWeight: "bold",
    color: "#000000",
  },
  iconLeftPosition: {
    position: "absolute",
    alignItems: "flex-end",
    top: 16 * 1,
    paddingHorizontal: 10,
  },
  hasErrors: {
    borderColor: "red",
    borderWidth: 1,
  },
});
