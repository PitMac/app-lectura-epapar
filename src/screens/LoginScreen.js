import { useState, useEffect } from "react";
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
import {
  instance,
  storeToken,
  getToken,
  Database,
  mergeStorage,
} from "../utils";

const { width } = Dimensions.get("window");
const sqlite_service = new Database();

export default function LoginScreen(props) {
  const { navigation } = props;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [periodo, setPeriodo] = useState("");
  const [isloading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [network, setNetwork] = useState("");
  const hasErrors = (key) => (errors.includes(key) ? styles.hasErrors : null);

  useEffect(() => {
    const init = async () => {
      try {
        const configuration = await getToken("configuration");

        if (configuration && "licensed" in configuration) {
          if (configuration.network === "offline") {
            const activo = await sqlite_service.selectQuery(
              "select nperiodo from ctrl_activo where codigo = '01'"
            );

            const period = activo?.[0]?.nperiodo ?? "";
            if (!period) {
              Alert.alert(
                "Error",
                "No se ha establecido la conexión con el servidor, contacte al administrador !",
                [{ text: "OK" }]
              );
            } else {
              setPeriodo(period);
              setNetwork(configuration.network);
            }
          }
        } else {
          Alert.alert(
            "Información",
            "Se recomienda obtener la licencia para poder iniciar sesión !",
            [{ text: "OK" }]
          );
        }
      } catch (err) {
        console.error("Error en init:", err);
      }
    };

    init();

    return undefined;
  }, []);

  const handleLogin = () => {
    const errors = [];
    if (username === "") {
      errors.push("username");
    }
    if (password === "") {
      errors.push("password");
    }

    if (errors.length > 0) {
      setErrors(errors);
    } else {
      setIsLoading(true);
      const data = {
        user: username,
        password: password,
        period: periodo,
      };
      if (network === "offline") {
        sqlite_service
          .selectQuery(
            "SELECT usuario from ctrl_usuario WHERE periodo = ? AND UPPER(usuario) = ? AND clave = ? AND autorizado = ?",
            [`${periodo}`, `${username.toUpperCase()}`, `${password}`, "S"]
          )
          .then((res) => {
            if (res.length > 0) {
              storeToken(periodo, "periodo");
              mergeStorage({ usuario: { usuario: username } }, "configuration");
              setIsLoading(false);
              navigation.navigate("Home");
            } else {
              setIsLoading(false);
              Alert.alert(
                "Información",
                "Las credenciales ingresadas no son correctas !",
                [{ text: "OK" }]
              );
            }
          })
          .catch((error) => {
            setIsLoading(false);
            Alert.alert(
              "Alerta",
              "Error al consultar en la base de datos local, contacte al administrador !",
              [{ text: "OK" }]
            );
          });
      } else {
        login(data)
          .then((res) => {
            if (res !== undefined && res !== "") {
              storeToken(periodo, "periodo");
              mergeStorage({ encodetoken: res }, "configuration");
              setIsLoading(false);
              navigation.navigate("App");
            } else {
              Alert.alert(
                "Información",
                "Datos de inicio de sesión no son válidos, por favor digite nuevamente !",
                [{ text: "OK" }]
              );
              setIsLoading(false);
            }
          })
          .catch((error) => {
            setIsLoading(false);
            Alert.alert(
              "Error",
              "No se ha establecido la conexión con el servidor, contacte al administrador !",
              [{ text: "OK" }]
            );
          });
      }
    }
  };

  const login = (data) => {
    const LOGIN_ENDPOINT = `/auth/authentication`;
    return instance
      .post(LOGIN_ENDPOINT, data)
      .then((res) => {
        if (res.data.response === true) {
          return res.data.result;
        } else {
          return "";
        }
      })
      .catch((error) => {
        if (error.response) {
          console.log("Error de respuesta:");
          console.log("Status:", error.response.status);
          console.log("Headers:", error.response.headers);
          console.log("Data:", error.response.data);
        } else if (error.request) {
          console.log("Error de solicitud (no hubo respuesta):");
          console.log(error.request);
        } else {
          console.log("Error de configuración o ejecución:");
          console.log(error.message);
        }

        console.log("Config completa del request:");
        console.log(error.config);
      });
  };

  return (
    <ImageBackground
      source={require("../../assets/images/login.png")}
      style={{ width: "100%", height: "100%" }}
    >
      <Block style={{ backgroundColor: "#0000050" }}>
        <Image
          style={styles.logoImg}
          source={require("../../assets/images/Logo.png")}
        />
        <Loader loading={isloading} />

        <Block padding={[0, theme.sizes.base * 2]}>
          <KeyboardAvoidingView
            keyboardVerticalOffset={-200}
            behavior={"padding"}
          >
            <Input
              defaultValue={username}
              onChangeText={(text) => setUsername(text)}
              style={[styles.input, hasErrors("username")]}
              placeholder="Nombre de usuario"
              placeholderTextColor="#ffffff99"
              error={hasErrors("username")}
              messageError={
                username.length > 4
                  ? null
                  : hasErrors("username")
                  ? () => (
                      <MessageError rule="Debes ingresar un usuario valido" />
                    )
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
              placeholder="Contraseña"
              placeholderTextColor="#ffffff99"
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
              onPress={handleLogin}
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
                  Iniciar Sesión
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
    width: width * 0.7,
    marginBottom: 80,
    marginTop: -30,
    alignSelf: "center",
    resizeMode: "contain",
  },
  input: {
    backgroundColor: "#24647d60",
    borderRadius: 10,
    paddingHorizontal: 40,
    color: "#000000",
    fontWeight: "bold",
  },
  iconLeftPosition: {
    color: "#ffffff80",
    position: "absolute",
    alignItems: "flex-end",
    top: 7 * 2,
    paddingHorizontal: 10,
  },
  hasErrors: {
    borderColor: "red",
    borderWidth: 1,
  },
  picker: {
    fontSize: 14,
    borderWidth: 1,
  },
});
