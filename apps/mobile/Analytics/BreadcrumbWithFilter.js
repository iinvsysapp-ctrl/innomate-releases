import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import FilterResetIcon from "./SvgIcon/FilterResetIconSvg";
import { rfFromPx, wpFromPx } from "../config/responsiveConvert";
import BreadCrumbIcon from "./SvgIcon/BreadCrumbIconSvg";
import BreadCrumbRight from "./SvgIcon/BreadCrumbRightIcon";
import { elementProps } from "../helper/elementid";
// import FilterIcon from '../assets/FilterIcon'; // Replace with your SVG if available

const COLORS = {
 breadcrumb: "#BDBDBD",
 active: "#797979",
 filter: "#323232",
 underline: "#323232",
};

const BreadcrumbWithFilter = ({ breadcrumb = [], onFilterReset, app_theme }) => {
 let items = breadcrumb;
 if (breadcrumb.length > 2) {
  items = [
   breadcrumb[0],
   //  breadcrumb[1],
   { label: "...", id: "ellipsis" },
   //  breadcrumb[breadcrumb.length - 2],
   breadcrumb[breadcrumb.length - 1],
  ];
 }

 return (
  <View style={styles.container}  {...elementProps("BreadcrumbWithFilter_Container")}>
   <View style={styles.breadcrumbRow} {...elementProps("Breadcrumb_Row")}>
    {items.map((item, idx) => (
     <React.Fragment key={item.id + idx}>
      <Text
       style={[
        styles.breadcrumbText,
        // idx === items.length - 1 && styles.breadcrumbInactive,
        item.label === "..." && styles.breadcrumbEllipsis,
        {
         //  color: "",
        },
       ]}
        {...elementProps(`Breadcrumb_Item_${item.label.replace(/\s/g, "_")}`)}
      >
       {item.id != "ellipsis" ? item.label : <BreadCrumbIcon {...elementProps("Breadcrumb_EllipsisIcon")} />}
      </Text>
      {idx < items.length - 1 && (
       <Text style={styles.breadcrumbText}>
        <View 
         style={{
          transform: [{ rotate: "-90deg" }],
         }}
        >
         <BreadCrumbRight />
        </View>
       </Text>
      )}
     </React.Fragment>
    ))}
   </View>
   <TouchableOpacity
    style={[
     styles.filterBtn,
     {
      borderBottomColor: app_theme.text,
     },
    ]}
    onPress={onFilterReset}
     {...elementProps("Breadcrumb_FilterReset_Button")}
   >
    {/* Replace below with your FilterIcon SVG if available */}
    {/* <FilterIcon /> */}
    {/* <Text style={styles.filterIcon}>\uD83D\uDD0D</Text> */}
    <FilterResetIcon />
    <Text
     style={[
      styles.filterText,
      {
       color: app_theme.text,
      },
     ]}
    >
     Filter reset
    </Text>
   </TouchableOpacity>
  </View>
 );
};

const styles = StyleSheet.create({
 container: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: wpFromPx(20),
  paddingVertical: 4,
  //   backgroundColor: "#FAFAFA",
 },
 breadcrumbRow: {
  flexDirection: "row",
  alignItems: "center",
  flex: 1,
 },
 breadcrumbText: {
  color: "#797979",
  fontSize: 15,
  fontWeight: "400",
  marginHorizontal: 2,
  // backgroundColor: "red",
 },
 breadcrumbInactive: {
  color: COLORS.breadcrumb,
  fontWeight: "400",
  opacity: 0.5,
 },
 breadcrumbEllipsis: {
  color: "#797979",
  fontWeight: "400",
  // opacity: 0.7,
  alignItems: "flex-start",
  // backgroundColor: "red",
  // fontSize: rfFromPx(50),
  // justifyContent: "center",
  // height: "100%",
 },
 chevron: {
  color: COLORS.breadcrumb,
  fontSize: 15,
  marginHorizontal: 2,
  opacity: 0.7,
 },
 filterBtn: {
  flexDirection: "row",
  alignItems: "center",
  borderBottomWidth: 1,
  borderBottomColor: COLORS.underline,
  paddingBottom: 1,
  marginLeft: 8,
  gap: 5,
 },
 filterIcon: {
  fontSize: 16,
  color: COLORS.filter,
  marginRight: 4,
 },
 filterText: {
  color: COLORS.filter,
  fontSize: 15,
  fontWeight: "400",
  // textDecorationLine: "underline",
 },
});

export default BreadcrumbWithFilter;
