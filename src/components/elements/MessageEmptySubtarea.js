import React from "react";
import { View, Text, Image } from "react-native";
const emptyIcon = require("../../../assets/images/subtarea_empty.png");

export const MessageEmptySubtarea = (props) => (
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
          Estimado usuario debe seleccionar una tarea/producto para poder
          visualizar la información
        </Text>
      )}
    </Text>
    <Image
      style={{
        alignSelf: "center",
        height: 250,
        width: 250,
        borderWidth: 1,
      }}
      source={emptyIcon}
      resizeMode="stretch"
    />
  </View>
);
