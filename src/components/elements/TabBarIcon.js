import FontAwesome from "react-native-vector-icons/FontAwesome5";

export default function TabBarIcon(props) {
  return (
    <FontAwesome
      name={props.name}
      size={26}
      style={{ marginBottom: -3 }}
      color={props.focused ? "#feb401" : "#CDCCCE"}
    />
  );
}
