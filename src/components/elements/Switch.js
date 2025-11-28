import React from "react";
import { Switch, Platform } from "react-native";
const GRAY_COLOR = "rgba(168, 182, 200, 0.30)";

export default class SwitchInput extends React.PureComponent {
  render() {
    const { value, ...props } = this.props;
    let thumbColor = null;

    if (Platform.OS === "android") {
      thumbColor = GRAY_COLOR;
      if (props.value) thumbColor = "#2BDA8E";
    }

    return (
      <Switch
        //thumbColor={isEnabled ? "#f5dd4b" : "#f4f3f4"}
        ios_backgroundColor={GRAY_COLOR}
        /*trackColor={{
          false: '#128C7E',
          true: "green"
        }}*/
        trackColor={{ false: "#767577", true: "#81b0ff" }}
        value={value}
        {...props}
      />
    );
  }
}
