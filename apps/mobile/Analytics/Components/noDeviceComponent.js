import { Text, View } from "react-native";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { useResponsive } from "../../config/responsiveConvert";
import { elementProps } from "../../helper/elementid";
import { useSelector } from "react-redux";

const NoDeviceComponent = () => {
	const { rfFromPx } = useResponsive();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	return (
		<View {...elementProps("NoDeviceFound")}>
			<View
				style={{
					height: "90%",
					alignItems: "center",
					justifyContent: "center",
					gap: 10,
				}}
			>
				<Text
					style={{
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 22 : 16),
						color: "#797979",
					}}
					{...elementProps("NoDeviceFound_Text")}
				>
					No device found
				</Text>
			</View>
		</View>
	);
};

export default NoDeviceComponent;
