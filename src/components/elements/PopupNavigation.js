import { Component } from "react";
import {
  Platform,
  ActionSheetIOS,
  UIManager,
  findNodeHandle,
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";
import { removeStoragePropFromObject } from "../../utils";

export default class PopupNavigation extends Component {
  constructor(props) {
    super(props);
    this.state = { open: false };
  }

  handleClick = (index) => {
    let options = this.props.options;
    const actions = this.props.actions;
    options.map((value, idx) => {
      if (index === idx) {
        const actionSelected = actions[idx];
        if (actionSelected !== null) {
          switch (actionSelected) {
            case "perfil":
              this.perfil();
              break;
            /* case 'configuration':
                            this.configuration();
                            break; */
            case "exit":
              this.exit();
              break;
            default:
              console.log(
                "Lo sentimos, estamos fuera de " + actionSelected + "."
              );
          }
        }
      }
    });
  };

  perfil = () => {
    const { navigate } = this.props;
    navigate("Profile");
  };

  configuration = () => {
    const { navigate, state } = this.props;
    const { propscountevents } = state.params;
    navigate("Configuration", { propscountevents });
  };

  exit = async () => {
    const { navigate } = this.props;
    await removeStoragePropFromObject("configuration", "usuario");
    navigate("Auth");
  };

  handlePress = () => {
    let options = this.props.options;
    if (Platform.OS === "ios") {
      let destructiveIndex = -1;
      if (
        Number.isInteger(this.props.destructiveIndex) &&
        this.props.destructiveIndex >= 0
      ) {
        destructiveIndex = this.props.destructiveIndex;
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options: options,
            destructiveButtonIndex: destructiveIndex,
            cancelButtonIndex: options.length - 1,
          },
          (buttonIndex) => {
            this.handleClick(buttonIndex);
          }
        );
      }
    } else if (Platform.OS === "android") {
      UIManager.showPopupMenu(
        findNodeHandle(this.refs.menu),
        options,
        () => console.log("Something went wrong with the popup menu"),
        (e, i) => {
          this.handleClick(i);
        }
      );
    }
  };

  render() {
    let options = this.state.open ? (
      <View style={styles.popup}>
        {this.props.options.map((option, index) => {
          return (
            <View key={option}>
              <TouchableOpacity
                style={{ padding: 10 }}
                onPress={() => this.handleClick(index)}
              >
                <Text style={{ textAlign: "center" }}>{option}</Text>
              </TouchableOpacity>
              {index < this.props.options.length - 1 && (
                <View
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: "lightgray",
                  }}
                />
              )}
            </View>
          );
        })}
      </View>
    ) : null;

    let component = this.props.button ? (
      <Image source={this.props.button} style={this.props.buttonStyle} />
    ) : (
      this.props.customButton
    );

    return (
      <TouchableOpacity
        ref={"menu"}
        onPress={this.handlePress}
        hitSlop={{ top: 20, bottom: 20, left: 30, right: 30 }}
      >
        {component}
      </TouchableOpacity>
    );
  }
}

const styles = StyleSheet.create({
  popup: {
    position: "absolute",
    bottom: "100%",
    right: "50%",
    flex: 1,
    elevation: 3,
    shadowColor: "black",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    borderRadius: 5,
    backgroundColor: "blue",
  },
});
