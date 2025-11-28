import { StyleSheet, View, Modal } from "react-native";
import { Text } from "../elements/Text";

import { AnimatedCircularProgress } from "react-native-circular-progress";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

const LoaderProgressCircle = (props) => {
  const { loading, percentageProgressCircle, ...attributes } = props;

  return (
    <Modal
      transparent={true}
      animationType={"none"}
      visible={loading}
      onRequestClose
    >
      <View style={styles.modalBackground}>
        <View style={styles.activityIndicatorWrapper}>
          <AnimatedCircularProgress
            size={300} // 🔁 equivalente a radius 150 (doble)
            width={8}
            fill={percentageProgressCircle}
            tintColor="#091e63"
            backgroundColor="#999"
            rotation={0} // opcional: hace que empiece desde arriba
          >
            {(fill) => (
              <View style={{ alignItems: "center" }}>
                <Text style={{ fontSize: hp("6%") }}>
                  {Math.round(fill) + "%"}
                </Text>
                <Text style={{ fontWeight: "bold", fontSize: 18 }}>
                  Descargando Información
                </Text>
              </View>
            )}
          </AnimatedCircularProgress>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    alignItems: "center",
    flexDirection: "column",
    justifyContent: "space-around",
    backgroundColor: "#00000040",
  },
  activityIndicatorWrapper: {
    backgroundColor: "#FFFFFF",
    height: 100,
    width: 100,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-around",
  },
});

export default LoaderProgressCircle;
