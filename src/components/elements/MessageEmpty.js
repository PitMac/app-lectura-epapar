import React from "react";
import { View, Text, Image } from "react-native";
const emptyIcon = require("../../../assets/images/folder_empty.png");

export const MessageEmpty = (props) => (
  <View
    style={{
      justifyContent: "center",
      paddingHorizontal: 10,
      marginTop: 10,
    }}
  >
    <Text style={{ textAlign: "center" }}>
      {props.message ? (
        <Text style={{ color: "#001f3f" }}>{props.message}</Text>
      ) : (
        <Text style={{ color: "#001f3f" }}>
          Estimado usuario no se han encontrado datos, deslice hacia abajo para
          actualizar !
        </Text>
      )}
    </Text>
    <Image
      style={{
        alignSelf: "center",
        height: 100,
        width: 140,
        borderWidth: 1,
      }}
      source={emptyIcon}
      resizeMode="stretch"
    />
  </View>
);
