import React, { Component, useState } from "react";
import { StyleSheet, TextInput, Platform } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import Text from "./Text";
import Button from "./Button";
import Block from "./Block";
import { theme } from "../../styles";

export default function Input(props) {
  const {
    label,
    rightLabel,
    rightStyle,
    leftIcon,
    leftStyle,
    email,
    phone,
    number,
    secure,
    error,
    style,
    multiline,
    messageError,
  } = props;

  const [toggleSecure, setToggleSecure] = useState(false);

  const renderLabel = () => {
    return label ? (
      <Text bold black={!error} accent={error}>
        {label}
      </Text>
    ) : null;
  };

  const renderTogle = () => {
    if (!secure) return null;
    return (
      <Button
        style={styles.toggle}
        color="transparent"
        onPress={() => setToggleSecure(!toggleSecure)}
      >
        {rightLabel ? (
          rightLabel
        ) : (
          <Ionicons
            style={rightStyle || null}
            color={theme.colors.black}
            size={theme.sizes.font * 1.35}
            name={!toggleSecure ? `eye` : `eye-off`}
          />
        )}
      </Button>
    );
  };

  const renderIconLeft = () => {
    if (!leftIcon) return null;

    return (
      <Ionicons
        style={leftStyle}
        color={theme.colors.black}
        size={theme.sizes.font * 1.35}
        name={leftIcon}
      />
    );
  };
  const isSecure = toggleSecure ? false : secure;

  const inputStyles = [
    styles.input,
    error ? { borderColor: theme.colors.accent } : null,
    style,
  ];

  const inputType = email
    ? "email-address"
    : number
    ? "numeric"
    : phone
    ? "phone-pad"
    : "default";

  return (
    <Block flex={false} margin={[theme.sizes.base, 0]}>
      {renderLabel()}
      <TextInput
        style={inputStyles}
        secureTextEntry={isSecure}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect={false}
        multiline={multiline ? true : false}
        keyboardType={inputType}
        {...props}
      />
      {renderIconLeft()}
      {renderTogle()}
      {messageError ? messageError() : null}
    </Block>
  );
}

const styles = StyleSheet.create({
  input: {
    borderColor: theme.colors.black,
    borderRadius: theme.sizes.radius,
    fontSize: theme.sizes.font,
    fontWeight: "500",
    color: theme.colors.black,
    height: theme.sizes.base * 3,
  },
  toggle: {
    position: "absolute",
    alignItems: "center",
    top: theme.sizes.base + -22,
    right: 12,
  },
});
