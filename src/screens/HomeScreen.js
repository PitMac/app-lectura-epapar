import { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  PermissionsAndroid,
  Modal,
  Alert,
  ScrollView,
  ToastAndroid,
  Vibration,
  Image,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { getToken, Database } from "../utils";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import {
  Button,
  Input,
  Text,
  PdfEmpty,
  Loader,
  OrdenesEmpty,
} from "../components/elements";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";

const sqlite_service = new Database();

export default function HomeScreen(props) {
  const [information, setInformation] = useState({});
  const [objImage, setObjImage] = useState({});
  const [numeroMedidor, setNumeroMedidor] = useState("");
  const [lecturaActual, setLecturaActual] = useState("");
  const [periodo, setPeriodo] = useState("");
  const [isFindData, setIsFindData] = useState(false);
  const [isloading, setIsLoading] = useState(false);
  const [ismodalVisible, setIsModalVisible] = useState(false);
  const [height, setHeight] = useState(0);
  const [observacion, setObservacion] = useState("");
  const [usuario, setUsuario] = useState("");

  useEffect(() => {
    const initialize = async () => {
      const periodo = await getToken("periodo");
      setPeriodo(periodo);

      const user = await getToken("configuration");
      setUsuario(user.usuario.usuario);

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert(
          "Permisos Denegados!",
          "Estimado usuario, necesita otorgar permisos de almacenamiento a la App para poder subir las imágenes"
        );
      }
    };

    initialize();
  }, []);

  const showToast = (message) => {
    ToastAndroid.show(message, ToastAndroid.LONG, ToastAndroid.BOTTOM);
  };

  const shootPhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso denegado", "La app necesita acceso a la cámara.", [
          { text: "OK" },
        ]);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
        allowsEditing: true,
        saveToPhotos: true,
      });

      if (result.canceled) {
        Alert.alert("Cancelado", "Has cancelado la captura de la imagen.", [
          { text: "OK" },
        ]);
        return;
      }

      const source = result.assets[0];

      const manipResult = await ImageManipulator.manipulateAsync(
        source.uri,
        [],
        { compress: 1, format: ImageManipulator.SaveFormat.JPEG }
      );
      console.log(manipResult);
      const filename = (source.fileName || `IMG_${Date.now()}.jpg`).replace(
        /\.(jpeg|jpg)$/i,
        ".jpg"
      );
      const objImageFinal = {
        ...manipResult,
        fileName: filename,
        type: "image/jpeg",
      };

      console.log("Imagen final:", objImageFinal);

      setObjImage(objImageFinal);
    } catch (error) {
      console.error("Error al tomar la foto:", error);
      Alert.alert(
        "Error",
        "Ocurrió un error inesperado con la cámara de tu dispositivo.",
        [{ text: "OK" }]
      );
    }
  };
  console.log(objImage);

  const renderModalContent = () => {
    return (
      <View style={styles.contentModal}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={{
            marginTop: -25,
            flexDirection: "row-reverse",
            marginBottom: 20,
            paddingHorizontal: 20,
          }}
          onPress={() => setIsModalVisible(false)}
        >
          <FontAwesome name={"close"} color={"grey"} size={40} />
        </TouchableOpacity>

        {objImage.fileName === undefined && <PdfEmpty />}
        <ScrollView>
          {objImage.fileName !== undefined && (
            <View style={{ paddingTop: 15 }}>
              <Text
                style={{
                  textAlign: "center",
                  fontWeight: "bold",
                  fontSize: 20,
                  paddingBottom: 10,
                }}
              >
                Evidencia Registrada
              </Text>
              <Image
                source={{ uri: objImage.uri }}
                style={{
                  width: wp("90%"),
                  height: hp("45%"),
                  marginHorizontal: 10,
                  borderWidth: 7,
                  borderColor: "#24647d",
                  borderRadius: 15,
                }}
              />
              <View style={{ paddingHorizontal: 10 }}>
                <Input
                  label="Observación"
                  colorLabel={false}
                  defaultValue={observacion}
                  onChangeText={(text) => setObservacion(text)}
                  style={[
                    styles.inputObservacion,
                    { height: Math.min(120, Math.max(20, height)) },
                  ]}
                  placeholder="Ingrese su observación"
                  leftStyle={styles.iconLeftPosition}
                  multiline
                  numberOfLines={4}
                  onContentSizeChange={(event) =>
                    setHeight(event.nativeEvent.contentSize.height)
                  }
                />
              </View>
            </View>
          )}
        </ScrollView>
        <View
          style={{
            paddingHorizontal: wp("2%"),
            paddingBottom: hp("1%"),
            flexDirection: "row",
            justifyContent: "space-around",
          }}
        >
          <Button
            onPress={() => shootPhoto()}
            style={{ marginTop: hp("1%"), flex: 1 }}
            color="#24647d"
            children={
              <View
                style={{
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                }}
              >
                <Text
                  bold
                  white
                  style={{ fontSize: 20, marginRight: wp("1.5%") }}
                >
                  Nueva Evidencia
                </Text>
                <FontAwesome
                  size={28}
                  style={{ alignSelf: "center" }}
                  name={`camera`}
                  color="white"
                />
              </View>
            }
          />
        </View>
      </View>
    );
  };

  const searchInformation = () => {
    setIsLoading(true);
    if (numeroMedidor != "") {
      sqlite_service
        .selectQuery(
          "SELECT CM.numero,CM.ubicacion,CM.lectura_anterior,CM.activo,CLI.nombre as nombre_cliente,CLI.ruc as ruc_cliente,CLI.direccion1 as direccion_cliente,CLI.telefono1 as telefono_cliente, (SELECT CC.categoria FROM car_categoria CC WHERE  CC.codigo = CM.categoria and CC.periodo = CM.periodo) as nombre_categoria, (SELECT CS.sector FROM car_sector CS WHERE  CS.codigo = CM.sector and CS.periodo = CM.periodo) as nombre_sector, (SELECT CT.tramo FROM car_tramo CT WHERE CT.codigo = CM.tramo and CT.periodo = CM.periodo) as nombre_tramo FROM car_medidor CM JOIN car_cliente CLI WHERE CM.numero = ? AND CM.codigo = CLI.codigo AND CM.periodo = ? AND CM.periodo = CLI.periodo",
          [`${numeroMedidor}`, `${periodo}`]
        )
        .then((res) => {
          if (res.length > 0) {
            Vibration.vibrate();
            showToast("Datos Encontrados !.");
            setInformation(res[0]);
            setIsLoading(false);
            setIsFindData(true);
          } else {
            setIsLoading(false);
            setIsFindData(false);
            Alert.alert(
              "Información",
              "No se ha encontrado medidor, compruebe que el numero ingresado sea el correcto !",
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
      setIsLoading(false);
      Alert.alert(
        "Información",
        "Estimado usuario, por favor ingrese un número de medidor para poder realizar la búsqueda !",
        [{ text: "OK" }]
      );
    }
  };

  const saveData = async () => {
    let id_max;
    setIsLoading(true);
    if (lecturaActual !== "") {
      if (lecturaActual >= information.lectura_anterior) {
        if (objImage.fileName !== undefined) {
          try {
            const id = await sqlite_service.selectQuery(
              `select MAX(id) as id from evidencia`
            );
            const id_max = id && id[0].id ? id[0].id + 1 : 1;

            const stat = await FileSystem.getInfoAsync(objImage.uri);

            const verificacion = await sqlite_service.selectQuery(
              `select * from evidencia where medidor = ?`,
              [`${information.numero}`]
            );

            if (verificacion.length > 0) {
              setIsLoading(false);
              Alert.alert(
                "Información",
                "Estimado usuario, ya existe un registro insertado con este número de medidor, por favor elimine el registro anterior e intente nuevamente !",
                [{ text: "OK" }]
              );
              return;
            }

            const uriImage = stat.uri.startsWith("file://")
              ? stat.uri
              : `file://${stat.uri}`;

            const response = await sqlite_service.executeQuery(
              `INSERT INTO evidencia(
        id, medidor, lectura, detalleFoto, file_size, type_imagen, 
        name_imagen, ruta, usuariocreacion, fechacreacion, sincronizado
      ) VALUES (?,?,?,?,?,?,?,?,?,DATETIME(),1)`,
              [
                `${id_max}`,
                `${information.numero}`,
                `${lecturaActual}`,
                `${observacion}`,
                `${objImage.fileSize}`,
                `${objImage.type}`,
                `${objImage.fileName}`,
                `${uriImage}`,
                `${usuario}`,
              ]
            );

            if (response.changes > 0) {
              Alert.alert(
                "Confirmación",
                "El registro se ha guardado satisfactoriamente"
              );
              setObservacion("");
              setIsFindData(false);
              setLecturaActual("");
              setNumeroMedidor("");
              setObjImage({});
              setInformation({});
            } else {
              Alert.alert(
                "Información",
                "No se pudo registrar la evidencia, por favor contacte con el administrador !",
                [{ text: "OK" }]
              );
            }
          } catch (err) {
            console.log(err);

            setIsLoading(false);
            Alert.alert(
              "Error",
              "No se pudo insertar el registro, intente nuevamente. Si el problema persiste, por favor contacte con el administrador !",
              [{ text: "OK" }]
            );
          } finally {
            setIsLoading(false);
          }
        } else {
          setIsLoading(false);
          Alert.alert(
            "Información",
            "Estimado usuario, por favor ingrese la evidencia fotográfica !",
            [{ text: "OK" }]
          );
        }
      } else {
        setIsLoading(false);
        Alert.alert(
          "Información",
          "Estimado usuario, la lectura ingresada debe ser mayor o igual a la anterior, verifique !",
          [{ text: "OK" }]
        );
      }
    } else {
      setIsLoading(false);
      Alert.alert(
        "Información",
        "Estimado usuario, por favor ingrese el valor de la nueva lectura !",
        [{ text: "OK" }]
      );
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/homeScreen.png")}
      style={{ width: "100%", height: "100%" }}
    >
      <View style={styles.container}>
        <Loader loading={isloading} />
        <View style={styles.rowInputButton}>
          <Input
            defaultValue={numeroMedidor}
            onChangeText={(text) => {
              setNumeroMedidor(text);
            }}
            style={styles.input}
            placeholder="Ingrese el número del medidor"
            placeholderTextColor="#00000080"
            leftIcon="document-text"
            leftStyle={styles.iconLeftPosition}
          />
          <Button
            onPress={searchInformation}
            style={{ borderRadius: 10, width: wp("15%"), alignItems: "center" }}
            gradient
            startColor="#24647d"
            endColor="#24647d"
            children={
              <FontAwesome name={"search"} size={30} color={"#ffffff"} />
            }
          />
        </View>
        {!isFindData && <OrdenesEmpty />}
        {isFindData && (
          <View style={{ height: hp("30%") }}>
            <Text
              style={{ textAlign: "center", fontWeight: "bold", fontSize: 18 }}
            >
              Información a Ingresar
            </Text>
            <View style={styles.rowInputButton}>
              <Input
                defaultValue={lecturaActual}
                onChangeText={(text) => {
                  setLecturaActual(text);
                }}
                style={styles.input}
                placeholder="Ingrese la Lectura Actual"
                placeholderTextColor="#00000080"
                leftIcon="document-text"
                leftStyle={styles.iconLeftPosition}
                number
              />
              <Button
                //multiplePhotosPicker.bind(this)
                onPress={() => setIsModalVisible(true)}
                style={{
                  borderRadius: 10,
                  width: wp("15%"),
                  alignItems: "center",
                }}
                gradient
                startColor={
                  objImage.fileName !== undefined ? "#ed9800" : "#24647d"
                }
                endColor={
                  objImage.fileName !== undefined ? "#ed9800" : "#24647d"
                }
                children={
                  <FontAwesome
                    name={"file-photo-o"}
                    size={30}
                    color={"#ffffff"}
                  />
                }
              />
            </View>

            <View>
              <View style={{ paddingHorizontal: 10 }}>
                <Text
                  style={{
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: 18,
                    color: "#24647d",
                  }}
                >
                  Lectura Anterior:
                </Text>
                <Text
                  style={{
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: 20,
                  }}
                >
                  {information.lectura_anterior.toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={{ paddingHorizontal: 10, paddingTop: 5 }}>
              <Button
                onPress={saveData}
                style={{
                  borderRadius: 10,
                  width: wp("95%"),
                  alignItems: "center",
                }}
                gradient
                startColor="#24647d"
                endColor="#24647d"
                children={
                  <View style={{ flexDirection: "row" }}>
                    <FontAwesome name={"save"} size={25} color={"#ffffff"} />
                    <Text
                      style={{
                        paddingHorizontal: 10,
                        color: "#ffffff",
                        fontWeight: "bold",
                      }}
                    >
                      GUARDAR INFORMACIÓN
                    </Text>
                  </View>
                }
              />
            </View>
          </View>
        )}
        {isFindData && (
          <ScrollView style={{ height: hp("45%") }}>
            <Text
              style={{ textAlign: "center", fontWeight: "bold", fontSize: 18 }}
            >
              Información General
            </Text>
            <Text
              style={{
                textAlign: "left",
                fontWeight: "bold",
                fontSize: 16,
                paddingHorizontal: 10,
              }}
            >
              Datos del Cliente:
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Identificación:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.ruc_cliente}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Nombres:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.nombre_cliente}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Dirección:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.direccion_cliente}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Telefono:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.telefono_cliente}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Activo:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.activo === "S" ? "ACTIVO" : "NO ACTIVO"}
              </Text>
            </View>
            <Text
              style={{
                textAlign: "left",
                fontWeight: "bold",
                fontSize: 16,
                paddingHorizontal: 10,
                paddingTop: 15,
              }}
            >
              Datos del Medidor:
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                NºMedidor:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.numero}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Sector:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.nombre_sector}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Tramo:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.nombre_tramo}
              </Text>
            </View>
            <View style={{ paddingHorizontal: 10 }}>
              <Text
                style={{
                  textAlign: "left",
                  fontWeight: "bold",
                  fontSize: 16,
                  color: "#24647d",
                }}
              >
                Categoría:
              </Text>
              <Text
                style={{ textAlign: "left", fontWeight: "bold", fontSize: 14 }}
              >
                {information.nombre_categoria}
              </Text>
            </View>
          </ScrollView>
        )}

        <Modal visible={ismodalVisible}>{renderModalContent()}</Modal>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
  },
  contentModal: {
    flex: 1,
    backgroundColor: "white",
    padding: 10,
    paddingTop: "10%",
    borderRadius: 4,
    borderColor: "rgba(0, 0, 0, 0.1)",
  },
  input: {
    backgroundColor: "#24647d60",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#009cc0",
    paddingHorizontal: 40,
    color: "#000000",
    fontWeight: "bold",
    width: wp("75%"),
  },
  inputObservacion: {
    //backgroundColor: '#24647d60',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#009cc0",
    paddingHorizontal: 10,
    color: "#000000",
    fontWeight: "bold",
    width: wp("90%"),
  },
  iconLeftPosition: {
    color: "#00000080",
    position: "absolute",
    alignItems: "flex-end",
    top: 7 * 2,
    paddingHorizontal: 10,
  },
  rowInputButton: {
    alignItems: "center",
    width: wp("100%"),
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
});
