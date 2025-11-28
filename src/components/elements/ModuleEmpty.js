import { View, Text, Image } from "react-native";
const emptyIcon = require("../../../assets/images/modules_empty.png");

export const ModuleEmpty = (props) => (
  <View
    style={{
      justifyContent: "center",
      paddingHorizontal: 10,
      marginTop: 20,
    }}
  >
    <Image
      style={{
        alignSelf: "center",
        height: 350,
        width: 350,
        borderWidth: 1,
      }}
      source={emptyIcon}
      resizeMode="stretch"
    />
    <View style={{ marginTop: 100, marginBottom: 50 }}>
      <Text style={{ textAlign: "center" }}>
        {props.message ? (
          <Text style={{ color: "#001f3f" }}>{props.message}</Text>
        ) : (
          <Text style={{ color: "#000000", fontSize: 20, fontWeight: "bold" }}>
            Estimado usuario no se le han habilitado permisos para navegar en la
            app
          </Text>
        )}
      </Text>
    </View>
  </View>
);
