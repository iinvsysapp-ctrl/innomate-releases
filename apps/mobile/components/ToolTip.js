import { WarningIcon, elementProps } from "@packages/shared";
import React, { useEffect, useRef } from "react";
import { View, Text } from "react-native";
import RootSiblings from "react-native-root-siblings";
import { hpFromPx } from "../config/responsiveConvert";

const POLL_MS = 100;
const GAP = 2;

const ErrorTooltip = ({ visible, anchorRef, message, theme }) => {
	const siblingRef = useRef(null);
	const intervalRef = useRef(null);
	const aliveRef = useRef(false);

	const errorColor = theme?.colors?.red ?? "#E05252";
	const errorBg = theme?.mode === "dark" ? "rgba(224,82,82,0.18)" : "rgba(252,235,235,1)";

	const renderAt = (ax, ay, _aw, ah) => {
		const el = (
			<View
				pointerEvents="none"
				style={{
					position: "absolute",
					top: ay + hpFromPx(12),
					left: ax + 12,
					zIndex: 9999,
					elevation: 50,
				}}
			>
				{/* Arrow ▼ pointing DOWN */}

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
				<View
					style={{
						marginLeft: 16,
						width: 0,
						height: 0,
						borderLeftWidth: 5,
						borderRightWidth: 5,
						borderTopWidth: 6,
						borderLeftColor: "transparent",
						borderRightColor: "transparent",
						borderTopColor: errorColor,
					}}
				/>
			</View>
		);

		if (!siblingRef.current) {
			siblingRef.current = new RootSiblings(el);
		} else {
			siblingRef.current.update(el);
		}
		aliveRef.current = true;
	};

	const measure = () => {
		if (!aliveRef.current || !anchorRef?.current) return;
		anchorRef.current.measureInWindow((x, y, w, h) => {
			if (!aliveRef.current) return;
			renderAt(x, y, w, h);
		});
	};

	const startTracking = () => {
		if (intervalRef.current) clearInterval(intervalRef.current);
		intervalRef.current = setInterval(measure, POLL_MS);
	};

	const destroySibling = () => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
			intervalRef.current = null;
		}
		siblingRef.current?.destroy();
		siblingRef.current = null;
		aliveRef.current = false;
	};

	useEffect(() => {
		if (visible) {
			anchorRef?.current?.measureInWindow((x, y, w, h) => {
				renderAt(x, y, w, h);
				startTracking();
			});
			const timer = setTimeout(destroySibling, 2500);
			return () => {
				clearTimeout(timer);
				destroySibling();
			};
		} else {
			destroySibling();
		}
	}, [visible]); // eslint-disable-line

	useEffect(() => () => destroySibling(), []); // eslint-disable-line

	return null;
};

export default ErrorTooltip;
