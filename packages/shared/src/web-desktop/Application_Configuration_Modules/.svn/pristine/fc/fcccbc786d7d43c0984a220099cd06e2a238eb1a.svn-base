import React from "react";
import { View, ScrollView, TouchableOpacity, Text } from "react-native";
import PairedGeyserImg from "../../../../screens/pairedGeyserSvg";
import { elementProps } from "../../../../helper/elementid";
import { PRODUCT_TYPE } from "../../../../constants";
import { useSelector } from "react-redux";

const DeviceSelection = (props) => {
  const connectivity = useSelector((state) => state.Connection_type_status?.connection_type);
  const onOff = useSelector((state) => state.OnOff_status?.onOff_data);

  function decisionMaker(productType) {
    switch (productType) {
      case "6":
        return "0%";
      case "1":
        return "7%";
      case "0":
        return "0.2%";
      default:
        return "0%";
    }
  }

  function decisionMaker1(productType) {
    switch (productType) {
      case "0":
        return "6%";
      default:
        return "0%";
    }
  }

  let flatListRef = props.flatListRef;
  return (
    <View
      style={{
        // backgroundColor: "red",
        display: "flex",
        marginBottom: decisionMaker1(PRODUCT_TYPE),
        justifyContent: "center",
        alignItems: "center",
        height: "18%",
        paddingHorizontal: "3%",
      }}
    >
      <View
        style={{
          borderRadius: 7,
          backgroundColor: "#272727",
          width: "100%",
        }}
      >
        <ScrollView
          horizontal
          contentContainerStyle={{ flexGrow: 1 }}
          showsHorizontalScrollIndicator={false}
        >
          <View style={{ flexDirection: "row", gap: 10 }}>
            {props.associative_devices.map((dvc, i) => {
              return (
                <TouchableOpacity
                  {...elementProps("Device_Selection")}
                  key={i}
                  style={{
                    // backgroundColor: "red",
                    paddingTop: decisionMaker(PRODUCT_TYPE),
                    paddingHorizontal: 10,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onPress={() => {
                    flatListRef.current.scrollToIndex({ index: i });
                  }}
                >
                  <PairedGeyserImg
                    name={dvc?.name}
                    status={onOff[props.associative_devices[i].serial_no] || false}
                    selected={props.selectedDevice === i}
                    connection={
                      connectivity[props.associative_devices[i].serial_no]?.connection || false
                    }
                    elemID={elementProps(`PairedGeyserImg_panel_${i}`)}
                  />

                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 13,
                      // flexDirection: "row",
                      alignSelf: "center",
                      justifyContent: "center",
                      bottom: "6%",
                    }}
                  >
                    {props.associative_devices[i]?.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};
export default DeviceSelection;
