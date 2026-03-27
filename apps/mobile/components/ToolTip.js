import { WarningIcon } from "@packages/shared";
import React, { useEffect, useRef } from "react";
import { View, Text } from "react-native";
import RootSiblings from "react-native-root-siblings";

const ErrorTooltip = ({ visible, anchorRef, message, theme }) => {
	const siblingRef = useRef(null);
	const prevVisible = useRef(false);

	useEffect(() => {
		if (visible && !prevVisible.current) {
			anchorRef?.current?.measureInWindow((x, y) => {
				const errorColor = theme?.colors?.red ?? "#E05252";
				const errorBg = theme?.mode === "dark" ? "rgba(224,82,82,0.18)" : "rgba(252,235,235,1)";

				// Remove old tooltip
				siblingRef.current?.destroy();

				siblingRef.current = new RootSiblings(
					(
						<View
							pointerEvents="none"
							style={{
								position: "absolute",
								top: y + 10,
								left: x + 12,
								zIndex: 9999,
								elevation: 50,
							}}
						>
							{/* Bubble */}
							<View
								style={{
									backgroundColor: errorBg,
									borderWidth: 0.5,
									borderColor: errorColor,
									borderRadius: 8,
									paddingHorizontal: 10,
									paddingVertical: 6,
									flexDirection: "row",
									alignItems: "center",
								}}
							>
								<WarningIcon />
								<Text style={{ fontSize: 12, color: errorColor, fontWeight: "500", marginLeft: 7 }}>
									{message}
								</Text>
							</View>

							{/* Arrow */}
							<View
								style={{
									marginLeft: 14,
									width: 0,
									height: 0,
									borderLeftWidth: 5,
									borderRightWidth: 5,
									borderTopWidth: 5,
									borderLeftColor: "transparent",
									borderRightColor: "transparent",
									borderTopColor: errorColor,
								}}
							/>
						</View>
					),
				);

				// Auto remove
				setTimeout(() => {
					siblingRef.current?.destroy();
					siblingRef.current = null;
				}, 2500);
			});
		}

		if (!visible && prevVisible.current) {
			siblingRef.current?.destroy();
			siblingRef.current = null;
		}

		prevVisible.current = visible;

		return () => siblingRef.current?.destroy();
	}, [visible]);

	return null;
};

export default ErrorTooltip;
