// components/AddRouterModal.js
import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD } from "../../../Application_Configuration_Modules/common_constants";
import { elementProps } from "../../../helper/elementid";

const PASS_SHOW = require("../settingsAssets/password_view.png");
const PASS_HIDE = require("../settingsAssets/password_hide.png");

const AddRouterModal = ({ visible, onCancel, onSubmit, routerSSID }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);

  const [routerName, setRouterName] = useState(routerSSID);
  const [routerPassword, setRouterPassword] = useState("");
  const [routerNameError, setRouterNameError] = useState("");
  const [routerPasswordError, setRouterPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setRouterName(routerSSID);
  }, []);

  const handleSave = () => {
    let hasError = false;
    if (!routerName.trim()) {
      setRouterNameError("Router name is required");
      hasError = true;
    }
    if (!routerPassword.trim()) {
      setRouterPasswordError("Password is required");
      hasError = true;
    }
    if (hasError) return;

    onSubmit({ routerName, routerPassword });
    resetFields();
  };

  const resetFields = () => {
    setRouterName("");
    setRouterPassword("");
    setRouterNameError("");
    setRouterPasswordError("");
    setShowPassword(false);
  };

  const handleClose = () => {
    resetFields();
    onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      {...elementProps("AddRouterModal_Modal")}
    >
      <View style={styles.overlay} {...elementProps("AddRouterModal_Overlay")}>
        <View
          {...elementProps("AddRouterModal_Container")}
          style={[
            styles.container,
            { backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
          ]}
        >
          <Text
            {...elementProps("AddRouterModal_Title")}
            style={[
              styles.title,
              { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
            ]}
          >
            Modify Router
          </Text>

          <View
            style={[
              styles.inputRow,
              { backgroundColor: app_theme?.mode == "dark" ? "#08100C" : "#F2F2F2" },
            ]}
            {...elementProps("AddRouterModal_RouterNameRow")}
          >
            <TextInput
              {...elementProps("AddRouterModal_RouterNameInput")}
              style={[styles.textInput]}
              value={routerName}
              onChangeText={(text) => {
                setRouterName(text);
                setRouterNameError("");
              }}
              placeholder="Enter Router Name"
              placeholderTextColor="#797979"
              maxLength={32}
            />
          </View>
          {!!routerNameError && (
            <Text {...elementProps("AddRouterModal_RouterNameError")} style={styles.error}>
              {routerNameError}
            </Text>
          )}

          <View
            style={[
              styles.inputRow,
              { backgroundColor: app_theme?.mode == "dark" ? "#08100C" : "#F2F2F2" },
            ]}
            {...elementProps("AddRouterModal_RouterPasswordRow")}
          >
            <TextInput
              {...elementProps("AddRouterModal_RouterPasswordInput")}
              style={[
                styles.textInput,
                { color: app_theme?.mode == "dark" ? "#fff" : "#000" },
              ]}
              value={routerPassword}
              onChangeText={(text) => {
                setRouterPassword(text);
                setRouterPasswordError("");
              }}
              placeholder="Enter Password"
              placeholderTextColor="#797979"
              maxLength={32}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              {...elementProps("AddRouterModal_TogglePasswordButton")}
              onPress={() => setShowPassword((v) => !v)}
            >
              <Image
                {...elementProps("AddRouterModal_TogglePasswordIcon")}
                source={showPassword ? PASS_SHOW : PASS_HIDE}
                style={styles.icon}
              />
            </TouchableOpacity>
          </View>
          {!!routerPasswordError && <Text style={styles.error}>{routerPasswordError}</Text>}

          <Text
            {...elementProps("AddRouterModal_RouterPasswordError")}
            style={[styles.note, { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#797979" }]}
          >
            Note: Our device supports only 2.4GHz routers. Please connect to a 2.4GHz router
            and try again.
          </Text>

          <View style={styles.buttonGroup} {...elementProps("AddRouterModal_ButtonGroup")}>
            <TouchableOpacity
              {...elementProps("AddRouterModal_SubmitButton")}
              style={[styles.button, styles.submitButton]}
              onPress={handleSave}
            >
              <Text
                {...elementProps("AddRouterModal_SubmitText")}
                style={[
                  styles.submitText,
                  { color: app_theme?.mode == "dark" ? "#323232" : "#F2F2F2" },
                ]}
              >
                Submit
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              {...elementProps("AddRouterModal_CancelButton")}
              style={styles.button}
              onPress={handleClose}
            >
              <Text {...elementProps("AddRouterModal_CancelText")} style={styles.cancelText}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    borderRadius: 16,
    padding: 24,
    width: "85%",
  },
  title: {
    fontSize: 20,
    marginBottom: 16,
    color: "#323232",
    fontFamily: FONT_FAMILY_BOLD,
    textAlign: "center",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 5,
    marginTop: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Lato",
  },
  icon: {
    width: 24,
    height: 24,
    // resizeMode: 'contain',
  },
  error: {
    color: "red",
    fontSize: 14,
    fontFamily: "Lato",
    marginBottom: 8,
  },
  note: {
    fontSize: 14,
    color: "#797979",
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 20,
    fontFamily: "Lato",
  },
  buttonGroup: {
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  submitButton: {
    backgroundColor: "#cbaf87",
  },
  submitText: {
    fontSize: 16,
    fontFamily: "Lato",
    fontWeight: "500",
  },
  cancelText: {
    color: "#797979",
    fontSize: 16,
    fontFamily: "Lato",
    fontWeight: "500",
  },
});

export default React.memo(AddRouterModal);
