import { useTheme } from "@innomate/theme";
import { useState, useRef, useEffect } from "react";
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { apiService, toastSuccess, elementProps } from "@packages/shared";
import { rfFromPx } from "../../config/responsiveConvert";
import TransparentButton from "../../utils/TransparentBtn";
import Breadcrumb from "../BreadCrumb";

export default function DeviceDetailContent({
 device,
 breadcrumb = [],
 onNavigate,
 onUpdateDevice,
 onRefresh,
 onClose,
}) {
 const { theme } = useTheme();
 const [deviceName, setDeviceName] = useState(device?.name ?? "");
 const [saving, setSaving] = useState(false);

 const deviceNameRef = useRef(deviceName);
 useEffect(() => {
  deviceNameRef.current = deviceName;
 }, [deviceName]);

 useEffect(() => {
  setDeviceName(device?.name ?? "");
 }, [device?.device_Id, device?.name]);

 if (!device) return null;

 const switchCount =
  device.switches?.length ?? device.switch_count ?? device.no_of_switches ?? 0;
 const parentLocation = breadcrumb[breadcrumb.length - 1]?.name ?? device.parentName ?? "—";
 const region = device?.region ?? "—";
 const timezone = device?.timezone ?? "—";
 const isDirty = deviceName !== (device.name ?? "");

 const handleSave = async () => {
  const currentName = deviceNameRef.current;
  if (!currentName || currentName === device.name || saving) return;
  setSaving(true);
  try {
   const response = await apiService({
    method: "post",
    url: `devices/updateDeviceName`,
    data: { device_id: device.device_Id, name: currentName },
   });
   if (response?.status >= 200 && response?.status <= 299) {
    toastSuccess("Device name updated.");
    setDeviceName(currentName);
    onUpdateDevice?.(device.device_Id ?? device._id, { name: currentName });
    await onRefresh?.();
    onClose?.();
   }
  } finally {
   setSaving(false);
  }
 };

 const infoRows = [
  { label: "Switches", value: String(switchCount) },
  { label: "Location", value: parentLocation },
  { label: "Region", value: region },
  { label: "Timezone", value: timezone },
 ];

 const hardwareRows = [
  device.hw_vrs && { label: "Hardware Version", value: device.hw_vrs },
  device.cur_firm_vrs && { label: "Firmware Version", value: device.cur_firm_vrs },
 ].filter(Boolean);

 return (
  <View
   {...elementProps("DeviceDetailContent_Container")}
   style={[styles.container, { backgroundColor: theme.colors.card1 }]}
  >
   {/* ── HEADER ── */}
   <View style={[styles.header, { borderBottomColor: theme.colors.divider1 }]}>
    <View style={styles.headerTop}>
     <Text style={[styles.title, { color: theme.colors.text }]}>Device Details</Text>
    </View>

    {/* Breadcrumb */}

    <Breadcrumb items={breadcrumb} onNavigate={onNavigate} />
   </View>

   {/* ── BODY ── */}
   <ScrollView
    style={styles.body}
    contentContainerStyle={styles.bodyContent}
    showsVerticalScrollIndicator={false}
   >
    {/* Device Name */}
    <View style={styles.detailsHeader}>
     <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>DETAILS</Text>

     {isDirty && (
      <TouchableOpacity
       {...elementProps("DeviceDetailContent_Save_Button")}
       onPress={handleSave}
       disabled={saving}
      >
       <Text style={[styles.saveBtnText, { color: theme.colors.primaryBrand }]}>
        {saving ? "Saving…" : "Save Changes"}
       </Text>
      </TouchableOpacity>
     )}
    </View>
    <View style={styles.section}>
     <Text style={[styles.tableLabel, { color: theme.colors.textSecondary }]}>
      Device Name
     </Text>

     <TextInput
      {...elementProps("DeviceDetailContent_DeviceName_Input")}
      value={deviceName}
      onChangeText={setDeviceName}
      style={[
       styles.input,
       {
        backgroundColor: theme.colors.card2,
        color: theme.colors.text,
        borderColor: isDirty ? theme.colors.primaryBrand : "transparent",
       },
      ]}
      placeholderTextColor={theme.colors.textSecondary}
      placeholder="Device name"
     />
    </View>
    {/* System Information */}
    <View style={styles.section}>
     <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>
      SYSTEM INFORMATION
     </Text>
     <View style={[styles.table]}>
      {infoRows.map((row, i) => (
       <View key={row.label} style={[styles.tableRow]}>
        <Text style={[styles.tableLabel, { color: theme.colors.textSecondary }]}>
         {row.label}
        </Text>
        <Text style={[styles.tableValue, { color: theme.colors.text }]} numberOfLines={1}>
         {row.value}
        </Text>
       </View>
      ))}
     </View>
    </View>
    {/* Hardware Info */}
    {hardwareRows.length > 0 && (
     <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>HARDWARE</Text>
      <View style={[styles.table]}>
       {hardwareRows.map((row, i) => (
        <View key={row.label} style={[styles.tableRow]}>
         <Text style={[styles.tableLabel, { color: theme.colors.textSecondary }]}>
          {row.label}
         </Text>
         <Text
          style={[styles.tableValue, styles.mono, { color: theme.colors.text }]}
          numberOfLines={1}
         >
          {row.value}
         </Text>
        </View>
       ))}
      </View>
     </View>
    )}
   </ScrollView>
   <View
    style={[
     styles.bottomBar,
     { backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 },
    ]}
   >
    <TransparentButton
     label="Cancel"
     onPress={onClose}
     className="w-full"
     color={theme.colors.textSecondary}
    />
   </View>
  </View>
 );
}

const styles = StyleSheet.create({
 container: {
  flex: 1,
 },

 // Header
 header: {
  paddingHorizontal: 20,
  paddingTop: 16,
  paddingBottom: 12,
  borderBottomWidth: 1,
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
 },
 headerTop: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
 },
 title: {
  fontSize: 20,
  fontWeight: "700",
  textAlign: "center",
 },
 saveBtnText: {
  fontSize: 13,
  fontWeight: "600",
 },

 // Breadcrumb
 breadcrumb: {
  flexDirection: "row",
  flexWrap: "wrap",
  marginTop: 6,
 },
 breadcrumbItem: {
  flexDirection: "row",
  alignItems: "center",
 },
 breadcrumbSep: {
  fontSize: 12,
 },
 breadcrumbText: {
  fontSize: 12,
  fontWeight: "500",
 },

 // Body
 body: {
  flex: 1,
 },
 bodyContent: {
  padding: 20,
  gap: 20,
  paddingBottom: 40,
 },

 // Section
 section: {
  gap: 10,
 },
 sectionLabel: {
  fontSize: rfFromPx(16),
  fontWeight: "600",
 },

 // Input
 input: {
  borderRadius: 14,
  paddingHorizontal: 16,
  paddingVertical: 12,
  fontSize: 15,
  borderWidth: 1.5,
 },

 // Table
 table: {
  overflow: "hidden",
 },
 tableRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: 16,
  paddingVertical: 12,
 },
 tableLabel: {
  fontSize: rfFromPx(14),
  fontWeight: "600",
  flex: 1,
 },
 tableValue: {
  fontSize: 13,
  fontWeight: "600",
  flex: 2,
  textAlign: "right",
 },
 mono: {
  fontFamily: "monospace",
 },
 detailsHeader: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
 },
 bottomBar: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  padding: 16,
  borderTopWidth: 1,
 },

 bottomButton: {
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
 },

 bottomButtonText: {
  fontSize: 15,
  fontWeight: "600",
 },
});
