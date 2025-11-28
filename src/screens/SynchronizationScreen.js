import { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Platform,
  Alert,
  ScrollView,
  ToastAndroid,
  Vibration,
  Dimensions,
} from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { Button, Text, Switch, Loader } from "../components/elements";
import { instance, Database, getToken } from "../utils";
import { Ionicons } from "@expo/vector-icons";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import { round } from "lodash";
import { SafeAreaView } from "react-native-safe-area-context";
import * as FileSystem from "expo-file-system/legacy";
import axios from "axios";

const sqlite_service = new Database();
const { height } = Dimensions.get("window");

export default function SyncDataScreen(props) {
  const [switchValue, setSwitchValue] = useState(false);
  const [isloading, setIsLoading] = useState(false);
  const [percentageProgressCircle, setPercentageProgressCircle] = useState(0);
  const [totalData, setTotalData] = useState(0);
  const [ruta, setRuta] = useState("");
  const [usuario, setUsuario] = useState("");

  useEffect(() => {
    const initialize = async () => {
      props.navigation.setParams({
        headerTitle: "Sincronización",
        headerStyle: {
          backgroundColor: "#24647d",
        },
        barStyle: "light-content",
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontWeight: "bold",
          textAlign: "center",
        },
      });

      const ruta = await getToken("configuration");
      setUsuario(ruta.usuario.usuario);
      setRuta(ruta.licensed.route);
    };

    initialize();
  }, []);

  const showToast = (message) => {
    ToastAndroid.show(message, ToastAndroid.SHORT, ToastAndroid.BOTTOM);
  };

  const popupSyncInformation = () => {
    const messageInf = switchValue
      ? "¿Está seguro de que desea descargar/actualizar la información?"
      : "¿Esta seguro de que desea subir la información?";
    const messageButton = switchValue ? "Descargar/Actualizar" : "Subir";
    Alert.alert(
      "Confirmación",
      messageInf,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: messageButton,
          onPress: () => handleSyncInformation(switchValue ? false : true),
        },
      ],
      { cancelable: false }
    );
  };

  const updateStatusInformation = async (evidencia) => {
    await Promise.all(
      evidencia.map(async (item, index) => {
        await sqlite_service.executeQuery(
          `DELETE FROM evidencia WHERE id = ?`,
          [`${item.id}`]
        );
      })
    );
  };

  const handleSyncInformation = async (upload) => {
    let uploadFinish = false;
    setIsLoading(true);
    let datocount = totalData;
    const evidencia = await sqlite_service.selectQuery(
      `SELECT * FROM evidencia WHERE sincronizado = 1 LIMIT 1`
    );
    if (!uploadFinish) {
      const totalLecturas = await sqlite_service.selectQuery(
        `SELECT * FROM evidencia WHERE sincronizado = 1`
      );
      setTotalData(totalLecturas.length);
      datocount = totalLecturas.length;
    }
    if (upload) {
      uploadFinish = true;
      if (evidencia.length > 0) {
        const registro = evidencia.length;

        try {
          const formData = new FormData();

          for (const ev of evidencia) {
            const fileUri =
              Platform.OS === "android"
                ? ev.ruta.startsWith("file://")
                  ? ev.ruta
                  : "file://" + ev.ruta
                : ev.ruta;
            console.log(ev.type_imagen);

            const fotoObj = {
              uri: fileUri,
              name: `${ev.name_imagen}*${ev.medidor}*${ev.fechacreacion.substr(
                0,
                10
              )}*${usuario}`,
              type: "image/jpeg",
            };

            formData.append("fotos[]", fotoObj);

            console.log("📦 Agregando a FormData:", fotoObj);
          }

          formData.append("lecturas", JSON.stringify(evidencia));
          console.log(
            "📦 Agregando lecturas a FormData:",
            JSON.stringify(evidencia)
          );

          console.log("🚀 Enviando FormData a:", `${ruta}sync/data/upload`);

          const response = await fetch(`${ruta}sync/data/upload`, {
            method: "POST",
            body: formData,
          });

          const texto = await response.text();
          console.log("RESPUESTA CRUDA:", texto);

          const resultado = JSON.parse(texto);

          if (resultado.statusCode === 200) {
            let progress = Math.round((registro * 100) / datocount);
            setPercentageProgressCircle((prev) => prev + progress);
            await updateStatusInformation(evidencia);
            handleSyncInformation(true);
          } else if (resultado.statusCode === 500) {
            Alert.alert(
              "INFORMACIÓN",
              `Error al sincronizar: ${resultado.error.description}`,
              [{ text: "OK" }]
            );
          } else {
            Alert.alert(
              "INFORMACIÓN",
              "Error al sincronizar, intente nuevamente",
              [{ text: "OK" }]
            );
          }
        } catch (error) {
          Alert.alert(
            "Error",
            "Error de red: " + (error?.message || "Problema de conexión"),
            [{ text: "OK" }]
          );
        } finally {
          setIsLoading(false);
          setPercentageProgressCircle(0);
        }
      }
    } else {
      if (evidencia.length === 0) {
        datocount = 0;
        setIsLoading(true);
        await sqlite_service.executeQuery(`DELETE FROM car_cliente`);
        await sqlite_service.executeQuery(`DELETE FROM car_categoria `);
        await sqlite_service.executeQuery(`DELETE FROM car_sector `);
        await sqlite_service.executeQuery(`DELETE FROM car_tramo`);
        await sqlite_service.executeQuery(`DELETE FROM car_medidor `);
        fillUpDatabase(ruta)
          .then(async (information) => {
            for (const prop in information) {
              datocount++;
              if (
                !information.hasOwnProperty(prop) ||
                information[prop].length == 0
              )
                continue;
              await sqlite_service
                .insertQueryByArrayOfObject(prop, information[prop])
                .then((response) => {
                  setPercentageProgressCircle(
                    round((datocount / 5) * 50, 0) + 50
                  );
                  setIsLoading(false);
                  Vibration.vibrate();
                  showToast("Datos Actualizados !.");
                })
                .catch((error) => {
                  setIsLoading(false);
                  Alert.alert(
                    "Alerta",
                    `ha ocurrido un problema al insertar los nuevos datos!: ${error.message}`,
                    [{ text: "OK" }]
                  );
                });
            }
            setIsLoading(false);
          })
          .catch((error) => {
            console.log("ERRORRRR", error);
            setIsLoading(false);
            Alert.alert(
              "Alerta",
              "Ocurrio un error al obtener los datos de la BD, por favor verifique su conexión a internet!",
              [{ text: "OK" }]
            );
          });
      } else {
        setIsLoading(false);
        Alert.alert(
          "Informacion",
          "Estimado usuario por favor sincronice sus datos antes de actualizar la información !",
          ["OK"]
        );
      }
    }
  };

  const fillUpDatabase = (ruta) => {
    const DOWNLOAD_DATA = `sync/data/update`;
    return instance
      .get(DOWNLOAD_DATA)
      .then((res) => {
        if (res.data.statusCode === 200) {
          return res.data.data;
        } else {
          return [];
        }
      })
      .catch((error) => {
        console.log("❌ ERROR AXIOS:");
        console.log("Message:", error.message);
        console.log("Config:", error.config);
        console.log("Request:", error.request);
        console.log(
          "Response:",
          error.response
            ? {
                status: error.response.status,
                headers: error.response.headers,
                data: error.response.data,
              }
            : null
        );
        setIsLoading(false);
      });
  };

  const iconSync = switchValue ? "cloud-download-sharp" : "cloud-upload-sharp";
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <Loader loading={isloading} />
      <ScrollView style={{ paddingHorizontal: wp("2.5%") }}>
        <View
          style={{
            marginTop: hp("1.1%"),
            backgroundColor: "#FFFFFF",
            borderRadius: 10,
            borderWidth: 1,
            borderColor: "#fff",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons
              size={hp("10%")}
              style={{ fontWeight: "bold" }}
              type="ionicon"
              name={"help-circle-outline"}
              color="#24647d"
            />
            <View style={{ alignSelf: "center", flex: 1 }}>
              <Text style={{ color: "#24647d" }} bold>
                ¿Necesitas ayuda?
              </Text>
              <Text bold>
                La opción Sincronizar Lecturas podrás sincronizar todas tus
                lecturas realizadas.
              </Text>
              <Text bold>
                La opción Actualizar Información descargará los datos del
                sistema para así poder tener actualizada la información en tu
                celular.
              </Text>
            </View>
          </View>
        </View>
        <View
          style={{
            marginTop: hp("2%"),
            borderRadius: 4,
            borderColor: "#009cc0",
            paddingHorizontal: wp("2.5%"),
            borderWidth: 1,
            marginBottom: hp("2%"),
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: hp("2%"),
              paddingHorizontal: wp("2.5%"),
            }}
          >
            <Text black bold h4>
              {switchValue ? "Actualizar Información" : "Sincronizar Datos"}
            </Text>
            <Switch
              value={switchValue}
              onValueChange={(switchValue) => {
                setSwitchValue(switchValue);
                setPercentageProgressCircle(0);
              }}
            />
          </View>
          <View style={styles.activityIndicatorWrapper}>
            <AnimatedCircularProgress
              size={150 * 2} // reemplaza radius=150 => size = 300
              width={8} // reemplaza borderWidth
              fill={percentageProgressCircle} // reemplaza percent
              tintColor="#24647d"
              backgroundColor="#999"
              rotation={0}
              lineCap="round"
            >
              {(fill) => (
                <View style={{ alignItems: "center" }}>
                  <Text style={{ fontSize: height * 0.06 }}>
                    {Math.round(fill)}%
                  </Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                  >
                    {switchValue
                      ? "Progreso de la descarga"
                      : "Progreso de la subida"}
                  </Text>
                </View>
              )}
            </AnimatedCircularProgress>
          </View>
          <Button
            onPress={popupSyncInformation}
            style={{ marginTop: hp("1%") }}
            color={switchValue ? "#157a44" : "#24647d"}
            children={
              <View style={{ flexDirection: "row", justifyContent: "center" }}>
                <Text bold white style={{ marginRight: wp("1.5%") }}>
                  {switchValue ? "Descargar Información" : "Subir Información"}
                </Text>
                <Ionicons
                  size={25}
                  style={{ alignSelf: "center" }}
                  type="ionicon"
                  name={iconSync}
                  color="white"
                />
              </View>
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  activityIndicatorWrapper: {
    alignItems: "center",
    marginTop: hp("2%"),
    marginBottom: hp("2%"),
  },
});
