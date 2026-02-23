import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../config/responsiveConvert";

const COLORS = {
 tabActive: "#CBAF87",
 tabInactive: "#FFFFFF",
 tabTextActive: "#FFFFFF",
 tabTextInactive: "#323232",
};

const ChartTabs = ({ tabs, selectedTab, onTabChange, app_theme }) => (
 <View style={styles.maincontainer}>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
   <View style={styles.container}>
    {tabs.map((tab) => (
     <TouchableOpacity
      key={tab.key}
      style={[
       {
        width: wpFromPx(140),
        //   paddingHorizontal: 16,
        paddingVertical: hpFromPx(10),
        borderRadius: 8,
        backgroundColor: app_theme.profileBoxColor,
        marginRight: wpFromPx(8),
        //   borderWidth: 1,
        //   borderColor: COLORS.tabActive,
        alignItems: "center",
       },
       selectedTab === tab.key && {
        backgroundColor: COLORS.tabActive,
       },
      ]}
      onPress={() => onTabChange(tab.key)}
         {...elementProps(`ChartTab_${tab.label.replace(/\s/g, "_")}`)}
     >
      <Text
       style={[
        {
         color: app_theme.text,
         fontSize: rfFromPx(15),
        },
        selectedTab === tab.key && {
         color: app_theme.alertButtonTextColor,
         fontWeight: "bold",
        },
       ]}
      >
       {tab.label}
      </Text>
     </TouchableOpacity>
    ))}
   </View>
  </ScrollView>
 </View>
);

const styles = StyleSheet.create({
 maincontainer: {
  paddingHorizontal: wpFromPx(20),
  paddingVertical: hpFromPx(15),
  //   backgroundColor: "red",
  justifyContent: "center",
 },
 scroll: {
  //   marginBottom: hpFromPx(12),
 },
 container: {
  flexDirection: "row",
  alignItems: "center",
 },
 tab: {
  width: wpFromPx(140),
  //   paddingHorizontal: 16,
  paddingVertical: hpFromPx(10),
  borderRadius: 8,
  //   backgroundColor: COLORS.tabInactive,
  marginRight: wpFromPx(8),
  //   borderWidth: 1,
  //   borderColor: COLORS.tabActive,
  alignItems: "center",
 },
 selectedTab: {
  backgroundColor: COLORS.tabActive,
 },
 tabText: {
  color: COLORS.tabTextInactive,
  fontSize: 15,
 },
 selectedTabText: {
  color: COLORS.tabTextActive,
  fontWeight: "bold",
 },
});

export default ChartTabs;
