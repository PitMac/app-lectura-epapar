import { StyleSheet, Dimensions } from "react-native";

const { height } = Dimensions.get("window");
const MODAL_HEIGHT = height / 3;

const styles = StyleSheet.create({
  aboutContainerView: {},
  modalSmallContainerView: {
    width: "100%",
    height: MODAL_HEIGHT / 3,
    justifyContent: "center",
  },
  modalViewContainer: {
    height: MODAL_HEIGHT,
    width: "100%",
    backgroundColor: "#D3D3D3",
    borderRadius: 5,
  },
  modalTitleText: {
    color: "black",
    marginBottom: 4,
    fontSize: 16,
    fontWeight: "bold",
  },
  modalSeparatorLine: {
    width: "100%",
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#000000",
    position: "absolute",
    bottom: 0,
  },
  modalCancelButtonText: {
    color: "red",
    fontSize: 20,
  },
});

export default styles;
