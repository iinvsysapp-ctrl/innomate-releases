import React from "react";
import {
	TouchableOpacity,
	Text,
	StyleSheet,
	View,
	KeyboardAvoidingView,
	Platform,
	Keyboard,
	TouchableWithoutFeedback,
} from "react-native";

import { hpFromPx } from "../config/responsiveConvert";
import { useNavigation } from "@react-navigation/native";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { useTheme, elementProps } from "@packages/shared";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
const TimeZoneDropdown = ({
	region: initialRegion,
	timezone: initialTimeZone,
	index,
	serial_no,
	access,
}) => {
	const { theme } = useTheme();

	const navigation = useNavigation();
	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
			keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
		>
			<TouchableWithoutFeedback onPress={Keyboard.dismiss}>
				<View {...elementProps("TimeZoneDropdown_Container")} style={{ flex: 1 }}>
					<Text style={{ color: theme.colors.text }}> Choose Your TimeZone</Text>

					<View
						style={{
							marginTop: hpFromPx(5),
							borderTopStartRadius: hpFromPx(BORDER_RADIUS.sm),
							borderTopEndRadius: hpFromPx(BORDER_RADIUS.sm),
							backgroundColor: theme.colors.card1,
						}}
					>
						<TouchableOpacity
							{...elementProps("TimeZoneDropdown_RegionList_Button")}
							style={{
								flexDirection: "row",
								alignItems: "center",
								justifyContent: "space-between",
								padding: 12,
							}}
							onPress={() => {
								if (access == null || access == "1") {
									navigation.navigate("RegionList", {
										timeZoneData: {
											index,
											serial_no,
											access,
											region: initialRegion,
										},
									});
								} else {
									toastShow("You don't have permission to change the region.");
									return;
								}
							}}
						>
							<View>
								<Text
									style={{
										fontSize: 14,
										color: theme.colors.text,
										marginBottom: 6,
										fontWeight: "500",
									}}
								>
									Region
								</Text>
								<Text style={{ fontSize: 16, color: theme.colors.textSecondary }}>
									{initialRegion}
								</Text>
							</View>
						</TouchableOpacity>
					</View>
					<View
						style={{
							marginTop: hpFromPx(5),
							borderBottomEndRadius: hpFromPx(BORDER_RADIUS.sm),
							borderBottomStartRadius: hpFromPx(BORDER_RADIUS.sm),
							backgroundColor: theme.colors.card1,
						}}
					>
						<TouchableOpacity
							{...elementProps("TimeZoneDropdown_TimeZoneList_Button")}
							style={{
								flexDirection: "row",
								alignItems: "center",
								justifyContent: "space-between",
								padding: 12,
								borderRadius: 8,
							}}
							onPress={() => {
								if (access == null || access == "1") {
									navigation.navigate("TimeZoneList", {
										data: [],
										region: initialRegion,
										deviceIndex: index,
										serial_no,
										access,
										initialTimeZone,
									});
								} else {
									toastShow("You don't have permission to change the time zone.");
									return;
								}
							}}
						>
							<View>
								<Text
									style={{
										fontSize: 14,
										color: theme.colors.text,
										marginBottom: 6,
										fontWeight: "500",
									}}
								>
									Time Zone
								</Text>
								<Text style={{ fontSize: 16, color: theme.colors.textSecondary }}>
									{initialTimeZone}
								</Text>
							</View>
						</TouchableOpacity>
					</View>
				</View>
			</TouchableWithoutFeedback>
		</KeyboardAvoidingView>
	);
};

export default TimeZoneDropdown;

const styles = StyleSheet.create({
	searchInput: {
		borderWidth: 1,
		// borderColor: "#ccc",
		borderRadius: 8,
		padding: 10,
		margin: 10,
	},
	item: {
		padding: 12,
		borderBottomWidth: 0.5,
		// borderColor: "#eee",
	},
});
