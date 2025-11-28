import { View, Text, Image } from "react-native";
const emptyIcon = require("../../../assets/images/pdf_empty.png");

export const PdfEmpty = (props) => (
  <View
    style={{
      justifyContent: "center",
      paddingHorizontal: 10,
      marginTop: 20,
    }}
  >
    <Text style={{ textAlign: "center", fontSize: 18, fontWeight: "bold" }}>
      {props.message ? (
        <Text style={{ color: "grey" }}>{props.message}</Text>
      ) : (
        <Text style={{ color: "grey" }}>
          Estimado usuario por el momento no existe ninguna Evidencia.
        </Text>
      )}
    </Text>
    <Image
      style={{
        alignSelf: "center",
        height: 300,
        width: 300,
        borderWidth: 1,
      }}
      source={emptyIcon}
      resizeMode="stretch"
    />
  </View>
);
