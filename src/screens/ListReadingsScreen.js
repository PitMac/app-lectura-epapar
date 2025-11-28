import { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Modal,
  Alert,
  ToastAndroid,
  Vibration,
  Image,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { Database } from "../utils";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { Text, PdfEmpty, Loader } from "../components/elements";
import { List, IconButton } from "react-native-paper";

const sqlite_service = new Database();

export default function ListReadingsScreen(props) {
  const [information, setInformation] = useState([]);
  const [isloading, setIsLoading] = useState(false);
  const [ismodalVisible, setIsModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRefreshData, setIsRefreshData] = useState(false);
  const [selectedInformation, setSelectedInformation] = useState({});
  const [errorLoadImage, setErrorLoadImage] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      props.navigation.setParams({
        headerTitle: "Lecturas Hechas",
      });

      await searchLecturas();
    };

    initialize();
  }, [isRefreshData]);

  const showToast = (message) => {
    ToastAndroid.show(message, ToastAndroid.SHORT, ToastAndroid.BOTTOM);
  };

  const handleRefresh = () => {
    //setPage(1);
    setIsRefreshing(true);
    setIsRefreshData(!isRefreshData);
    //searchLecturas();
  };

  const renderSeparator = () => {
    return <View style={styles.separator} />;
  };

  const renderFooter = () => {
    if (!isloading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator animating size="large" />
      </View>
    );
  };

  const keyExtractor = (item, index) => index.toString();

  const searchLecturas = () => {
    setIsLoading(true);
    sqlite_service
      .selectQuery(
        "SELECT E.medidor,E.ruta,E.detalleFoto,E.lectura,(SELECT T.tramo from car_tramo T WHERE T.codigo = M.tramo AND T.periodo = M.periodo) as tramo,(SELECT C.nombre from car_cliente C WHERE C.codigo = M.codigo AND C.periodo = M.periodo) as nombre_cliente from evidencia E JOIN car_medidor M where E.sincronizado = ? AND E.medidor = M.numero ORDER  BY E.id",
        [`1`]
      )
      .then((res) => {
        if (res.length > 0) {
          Vibration.vibrate();
          showToast("Datos Encontrados !.");
          setInformation(res);
          setIsLoading(false);
          setIsRefreshing(false);
        } else {
          setInformation([]);
          setIsLoading(false);
          setIsRefreshing(false);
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
  };

  const removeData = async (n_medidor) => {
    Alert.alert(
      "INFORMACIÓN",
      "Estimado usuario, ¿ Desea eliminar este registro ?",
      [
        { text: "CANCELAR" },
        {
          text: "ELIMINAR",
          onPress: async () => {
            const deleteInfo = await sqlite_service.executeQuery(
              `DELETE FROM evidencia WHERE medidor=?`,
              [`${n_medidor}`]
            );
            if (deleteInfo) {
              Alert.alert(
                "CONFIRMACIÓN",
                "La evidencia se ha eliminado satisfactoriamente",
                [
                  {
                    text: "OK",
                    onPress: () => {
                      setIsRefreshData(!isRefreshData);
                    },
                  },
                ]
              );
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    return (
      <List.Item
        onPress={() => {
          setSelectedInformation(item);
          setIsModalVisible(true);
        }}
        title={() => (
          <View>
            <Text
              style={{ color: "#24647d", fontWeight: "bold", fontSize: 12 }}
            >
              {item.nombre_cliente}
            </Text>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{ fontWeight: "bold", color: "#24647d", fontSize: 14 }}
              >
                NºMedidor:
              </Text>
              <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                {item.medidor}
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{ fontWeight: "bold", color: "#24647d", fontSize: 14 }}
              >
                Tramo:
              </Text>
              <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                {item.tramo}
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{ fontWeight: "bold", color: "#24647d", fontSize: 14 }}
              >
                Lectura Realizada:
              </Text>
              <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                {item.lectura.toFixed(2)}
              </Text>
            </View>
          </View>
        )}
        left={() => (
          <View
            style={{
              backgroundColor: "#24647d",
              borderRadius: 50,
              justifyContent: "center",
              alignItems: "center",
              marginLeft: 10,
              width: 45,
              height: 45,
            }}
          >
            <FontAwesome name="paste" size={20} color="#fff" />
          </View>
        )}
        right={() => (
          <IconButton
            icon="close"
            iconColor="red"
            size={24}
            onPress={() => removeData(item.medidor)}
          />
        )}
        style={{
          backgroundColor: "#FFFFFF70",
          borderBottomWidth: 0,
          marginVertical: 4,
          borderRadius: 10,
        }}
      />
    );
  };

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
          onPress={() => {
            setIsModalVisible(false);
            setErrorLoadImage(false);
            setSelectedInformation({});
          }}
        >
          <FontAwesome name={"close"} color={"grey"} size={40} />
        </TouchableOpacity>

        {errorLoadImage && (
          <PdfEmpty message="Ha ocurrido un problema al cargar la imagen, verifique no se haya eliminado de su dispositivo" />
        )}
        {!errorLoadImage && (
          <View style={{ paddingTop: 15 }}>
            <Text
              style={{
                textAlign: "center",
                fontWeight: "bold",
                fontSize: 20,
                paddingBottom: 10,
                color: "#24647d",
              }}
            >
              Evidencia Registrada
            </Text>
            <Image
              onError={() => setErrorLoadImage(true)}
              source={{ uri: selectedInformation.ruta }}
              style={{
                width: wp("90%"),
                height: hp("50%"),
                marginHorizontal: 10,
                borderWidth: 7,
                borderColor: "#24647d",
                borderRadius: 15,
              }}
            />
          </View>
        )}
        <View style={{ paddingTop: 20, paddingHorizontal: 10 }}>
          <Text
            style={{
              textAlign: "center",
              fontWeight: "bold",
              fontSize: 20,
              paddingBottom: 10,
              color: "#24647d",
            }}
          >
            Observación Registrada
          </Text>
          <Text
            style={{
              textAlign: "left",
              fontWeight: "bold",
              fontSize: 15,
              paddingBottom: 10,
            }}
          >
            {selectedInformation.detalleFoto}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ImageBackground
      source={require("../../assets/images/homeScreen.png")}
      style={{ width: "100%", height: "100%" }}
    >
      <Loader loading={isloading} />
      <FlatList
        keyExtractor={keyExtractor}
        data={information}
        renderItem={renderItem}
        ItemSeparatorComponent={renderSeparator}
        ListEmptyComponent={
          <PdfEmpty message="Estimado usuario no se han encontrado datos, deslice hacia abajo para actualizar !" />
        }
        ListFooterComponent={renderFooter()}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
      <Modal visible={ismodalVisible}>{renderModalContent()}</Modal>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  separator: {
    height: 2,
    width: "100%",
    backgroundColor: "#CED0CE",
  },
  contentModal: {
    flex: 1,
    backgroundColor: "white",
    padding: 10,
    paddingTop: "10%",
    borderRadius: 4,
    borderColor: "rgba(0, 0, 0, 0.1)",
  },
});
