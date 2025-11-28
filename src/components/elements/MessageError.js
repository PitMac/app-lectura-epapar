import { View, Text } from "react-native";

export const MessageError = (props) => (
  <View style={{ height: 20, width: undefined }}>
    {props.rule ? (
      <Text style={{ color: "red" }}>{props.rule}</Text>
    ) : (
      <Text>N/A</Text>
    )}
  </View>
);
