import React, { useEffect, useState } from "react";
import { View, Text, Animated, ActivityIndicator } from "react-native";
import { styles } from "../../../../screens/stylesHome";
import { height } from "../../../../config/theme";
import { elementProps } from "../../../../helper/elementid";
import { PRODUCT_TYPE } from "../../../../constants";
import Globalstrings from "../../../Localisation/Localisation";
import { useSelector } from "react-redux";

const MainDeviceInfo = (props) => {
  let associative_devices = props.associative_devices;
  let selectedDevice = props.selectedDevice;
  let scrollX = props.scrollX;
  let onViewRef = props.onViewRef;
  let viewConfigRef = props.viewConfigRef;
  let Item = props.Item;

  const Device_Data = useSelector((state) => state.Periodic_Handling_Data.periodic_data);
  const connectivity = useSelector(
    (state) =>
      state.Connection_type_status.connection_type[props.serial_no]?.connection || false
  );

  const onOff = useSelector(
    (state) => state.OnOff_status.onOff_data[props.serial_no] || false
  );

  const Description = () => {
    return PRODUCT_TYPE === "6" ? (
      <>
        {onOff == false ? (
          <View style={styles.OnOffIndicationView}>
            <Text style={styles.OnOffIndicationText}>{Globalstrings.relayOffIndication}</Text>
          </View>
        ) : (
          <>
            {Device_Data[props.serial_no]?.current <= "0.00" &&
            Device_Data[props.serial_no]?.power <= "0" ? (
              <View style={styles.OnOffIndicationView}>
                <Text
                  {...elementProps("Home_StandByIndication")}
                  style={styles.OnOffIndicationText}
                >
                  {Globalstrings.standByIndication}
                </Text>
              </View>
            ) : (
              <View style={styles.OnOffIndicationView}>
                <Text style={styles.OnOffIndicationText}>
                  {Globalstrings.relayOnIndication}
                </Text>
              </View>
            )}
          </>
        )}
      </>
    ) : (
      <></>
    );
  };

  return (
    <>
      <View
        style={{
          justifyContent: "center",
          alignItems: "center",
          // backgroundColor: "red",
          height: "23%",
        }}
      >
        <Animated.FlatList
          ref={props.flatListRef}
          keyExtractor={(item) => item.serial_no}
          data={[...associative_devices]}
          extraData={[...associative_devices]}
          renderItem={({ item, index }) => {
            return (
              <View>
                <Item {...item} index={index} scrollX={scrollX} height={height / 4} />
              </View>
            );
          }}
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          horizontal
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: true,
          })}
          onViewableItemsChanged={onViewRef.current} //onViewRef.current
          viewabilityConfig={viewConfigRef.current} //viewConfigRef.current
          scrollEventThrottle={16}
          overScrollMode="never"
          bounces={false}
        />
      </View>

      {!connectivity ? (
        <View style={styles.OnOffIndicationView}>
          <Text style={styles.OnOffIndicationText}>{Globalstrings.searchingForDevice}</Text>
          <View style={{ paddingLeft: "2%" }}>
            <ActivityIndicator size="small" color="#2ebfbf" />
          </View>
        </View>
      ) : (
        <Description />
      )}
    </>
  );
};

export default MainDeviceInfo;
