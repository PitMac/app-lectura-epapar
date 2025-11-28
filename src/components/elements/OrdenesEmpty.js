import { View, Text, Image } from "react-native";
const emptyIcon = require("../../../assets/images/ordenes_empty.png");

export const OrdenesEmpty = (props) => (
  <View
    style={{
      justifyContent: "center",
      paddingHorizontal: 10,
      marginTop: 10,
    }}
  >
    <Image
      style={{
        alignSelf: "center",
        height: 280,
        width: 280,
        borderWidth: 1,
      }}
      source={emptyIcon}
      resizeMode="stretch"
    />
    <View style={{ marginTop: 100, marginBottom: 50 }}>
      <Text style={{ textAlign: "center" }}>
        {props.message ? (
          <Text style={{ color: "#24647d" }}>{props.message}</Text>
        ) : (
          <Text style={{ color: "#24647d", fontSize: 20, fontWeight: "bold" }}>
            Estimado usuario, digite el número del medidor para visualizar la
            información.
          </Text>
        )}
      </Text>
    </View>
  </View>
);
