// components/dashBoard/new/TooltipPrimitive.js
import React from "react";
import { View, Text } from "react-native";

export const TooltipTitle = ({ title, palette }) => (
	<Text
		style={{
			fontSize: 12,
			fontWeight: "700",
			color: palette.title,
			marginBottom: 8,
			letterSpacing: 0.1,
		}}
	>
		{title}
	</Text>
);

export const TooltipRow = ({ dot, label, value, valueColor, noBorder, palette }) => (
	<View
		style={{
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingVertical: 4,
			borderTopWidth: noBorder ? 0 : 0.5,
			borderTopColor: palette.divider,
		}}
	>
		<View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
			{dot && <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: dot }} />}
			<Text style={{ fontSize: 11, color: palette.text }}>{label}</Text>
		</View>
		<Text style={{ fontSize: 11, fontWeight: "600", color: valueColor ?? palette.title }}>
			{value}
		</Text>
	</View>
);

export const TooltipStatGrid = ({ stats, palette }) => (
	<View style={{ flexDirection: "row", gap: 6, marginVertical: 6 }}>
		{stats.map((s, i) => (
			<View
				key={i}
				style={{
					flex: 1,
					backgroundColor: palette.statBg,
					borderRadius: 9,
					padding: 8,
				}}
			>
				<Text
					style={{
						fontSize: 16,
						fontWeight: "700",
						color: s.color ?? palette.title,
						letterSpacing: -0.5,
					}}
				>
					{s.value}
				</Text>
				<Text style={{ fontSize: 10, color: palette.mute, marginTop: 2 }}>{s.label}</Text>
			</View>
		))}
	</View>
);

export const TooltipBar = ({ label, pct, color, palette }) => (
	<View style={{ marginVertical: 6 }}>
		<View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
			<Text style={{ fontSize: 11, color: palette.text }}>{label}</Text>
			<Text style={{ fontSize: 11, fontWeight: "600", color: palette.title }}>{pct}%</Text>
		</View>
		<View
			style={{
				height: 5,
				backgroundColor: palette.barTrack,
				borderRadius: 99,
				overflow: "hidden",
			}}
		>
			<View
				style={{
					height: "100%",
					width: `${Math.min(100, pct ?? 0)}%`,
					backgroundColor: color,
					borderRadius: 99,
				}}
			/>
		</View>
	</View>
);

export const TooltipFootnote = ({ text, palette }) => (
	<Text
		style={{
			fontSize: 10.5,
			color: palette.footnote,
			lineHeight: 15,
			marginTop: 8,
			paddingTop: 8,
			borderTopWidth: 0.5,
			borderTopColor: palette.divider,
		}}
	>
		{text}
	</Text>
);
