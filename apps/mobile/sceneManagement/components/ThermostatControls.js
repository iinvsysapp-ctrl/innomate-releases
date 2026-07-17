import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Slider from "@react-native-community/slider";
import SwitchToggle from "react-native-switch-toggle";
import { elementProps, SET_TEMP_RANGE, THERMO_MODE_KEY, toTitleCase } from "@packages/shared";
import DimmerSlider from "../../Application_Configuration_Modules/Scheduler_Module/Components/dimmerSlider";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

/**
 * Renders MODE / Temperature / Fan Speed / Eco Mode controls for a
 * single thermostat switch inside a Scene mapping row.
 * Each section only renders if the underlying feature data is present.
 */
export default function ThermostatControls({
	switch_data,
	selectionKey,
	selection,
	locationId,
	sceneMapId,
	theme,
	styles,
	rfFromPx,
	hpFromPx,
	wpFromPx,
	isTablet,
	disabled = false,
	handleSelectionUpdate,
}) {
	const activeHvacMode = selection?.hvac_mode_sts ?? switch_data.hvac_mode_sts ?? null;
	const currentSetpoint =
		selection?.setpoint_sts ?? switch_data.setpoint_sts ?? SET_TEMP_RANGE.MIN;
	const ecoOn = selection?.eco_mode_sts ?? switch_data.eco_mode_sts;

	const [localSetpoint, setLocalSetpoint] = useState(currentSetpoint);

	useEffect(() => {
		setLocalSetpoint(currentSetpoint);
	}, [currentSetpoint]);

	// Feature availability — only render a section if the switch actually supports it.
	const hasHvacModes =
		Array.isArray(switch_data.hvac_mode_options) && switch_data.hvac_mode_options.length > 0;
	const hasTemperature =
		switch_data.setpoint_sts !== undefined && switch_data.setpoint_sts !== null;
	const hasFanSpeed =
		Array.isArray(switch_data.fan_speed_options) && switch_data.fan_speed_options.length > 0;
	const hasEcoMode =
		switch_data.eco_mode_sts !== undefined && switch_data.eco_mode_sts !== null;

	return (
		<View
			{...elementProps(`Scene_ThermostatControls_${switch_data.switch_id}`)}
			style={{ marginTop: hpFromPx(10), gap: 16, width: "100%" }}
		>

			{/* Mode / Temperature / Fan / Eco */}
			<View style={{ gap: 16, width: "100%" }}>
			{/* Mode — filled pill chips */}
			{hasHvacModes && (
				<View style={{ opacity: disabled ? 0.5 : 1 }}>
					<Text
						style={[
							styles.itemText,
							{
								color: theme.colors.text,
								fontWeight: "700",
								fontSize: rfFromPx(14),
								marginBottom: hpFromPx(8),
							},
						]}
					>
						Mode
					</Text>
					<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
						{switch_data.hvac_mode_options.map((option) => {
							const isSelected = activeHvacMode === THERMO_MODE_KEY[option?.toLowerCase()];

							return (
								<TouchableOpacity
									key={option}
									{...elementProps(`Scene_HvacMode_${switch_data.switch_id}_${option}`)}
									activeOpacity={0.7}
									onPress={() =>
										handleSelectionUpdate(
											locationId,
											switch_data.device_id,
											switch_data.switch_id,
											"hvac_mode_sts",
											THERMO_MODE_KEY[option?.toLowerCase()],
											sceneMapId,
											false,
										)
									}
									style={{
										paddingVertical: hpFromPx(8),
										paddingHorizontal: wpFromPx(16),
										borderRadius: 20,
										backgroundColor: isSelected ? theme.colors.primaryBrand : theme.colors.card2,
									}}
								>
									<Text
										style={{
											fontSize: rfFromPx(13),
											fontFamily: FONT_FAMILY_REGULAR,
											fontWeight: isSelected ? "700" : "500",
											color: isSelected ? "#fff" : theme.colors.text,
										}}
									>
										{toTitleCase(option)}
									</Text>
								</TouchableOpacity>
							);
						})}
					</View>
				</View>
			)}

			{/* Temperature */}
			{hasTemperature && (
				<View style={{ opacity: disabled ? 0.5 : 1 }}>
					<View
						style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
					>
						<Text
							style={[
								styles.itemText,
								{ color: theme.colors.text, fontWeight: "700", fontSize: rfFromPx(14) },
							]}
						>
							Temperature
						</Text>
						<Text
							style={{ color: theme.colors.primaryBrand, fontWeight: "700", fontSize: rfFromPx(22) }}
						>
							{localSetpoint}°C
						</Text>
					</View>

					<View
						style={{
							flexDirection: "row",
							alignItems: "center",
							gap: 12,
							marginTop: hpFromPx(8),
						}}
					>
						{!disabled ? (
							<TouchableOpacity
								{...elementProps(`Scene_SetpointDecrease_${switch_data.switch_id}`)}
								activeOpacity={0.7}
								disabled={localSetpoint <= SET_TEMP_RANGE.MIN}
								onPress={() => {
									const next = Math.max(SET_TEMP_RANGE.MIN, localSetpoint - 1);
									setLocalSetpoint(next);
									handleSelectionUpdate(
										locationId,
										switch_data.device_id,
										switch_data.switch_id,
										"setpoint_sts",
										next,
										sceneMapId,
									);
								}}
								style={{
									width: wpFromPx(36),
									height: wpFromPx(36),
									borderRadius: wpFromPx(18),
									alignItems: "center",
									justifyContent: "center",
									backgroundColor: theme.colors.card2,
									opacity: localSetpoint <= SET_TEMP_RANGE.MIN ? 0.4 : 1,
								}}
							>
								<Text
									style={{
										fontSize: rfFromPx(20),
										fontWeight: "700",
										color: theme.colors.text,
										lineHeight: rfFromPx(22),
									}}
								>
									−
								</Text>
							</TouchableOpacity>
						) : (
							<></>
						)}

						<Slider
							{...elementProps(`Scene_SetpointSlider_${switch_data.switch_id}`)}
							style={{ flex: 1, height: 44, transform: [{ scale: 1.2 }] }}
							minimumValue={SET_TEMP_RANGE.MIN}
							maximumValue={SET_TEMP_RANGE.MAX}
							step={1}
							disabled={disabled}
							value={currentSetpoint}
							onValueChange={(value) => setLocalSetpoint(Math.round(value))}
							onSlidingComplete={(value) =>
								handleSelectionUpdate(
									locationId,
									switch_data.device_id,
									switch_data.switch_id,
									"setpoint_sts",
									Math.round(value),
									sceneMapId,
								)
							}
							minimumTrackTintColor={theme.colors.primaryBrand}
							maximumTrackTintColor={theme.colors.divider1}
							thumbTintColor={theme.colors.primaryBrand}
						/>

						{!disabled ? (
							<TouchableOpacity
								{...elementProps(`Scene_SetpointIncrease_${switch_data.switch_id}`)}
								activeOpacity={0.7}
								disabled={localSetpoint >= SET_TEMP_RANGE.MAX}
								onPress={() => {
									const next = Math.min(SET_TEMP_RANGE.MAX, localSetpoint + 1);
									setLocalSetpoint(next);
									handleSelectionUpdate(
										locationId,
										switch_data.device_id,
										switch_data.switch_id,
										"setpoint_sts",
										next,
										sceneMapId,
									);
								}}
								style={{
									width: wpFromPx(36),
									height: wpFromPx(36),
									borderRadius: wpFromPx(18),
									alignItems: "center",
									justifyContent: "center",
									backgroundColor: theme.colors.card2,
									opacity: localSetpoint >= SET_TEMP_RANGE.MAX ? 0.4 : 1,
								}}
							>
								<Text
									style={{
										fontSize: rfFromPx(20),
										fontWeight: "700",
										color: theme.colors.text,
										lineHeight: rfFromPx(22),
									}}
								>
									+
								</Text>
							</TouchableOpacity>
						) : (
							<></>
						)}
					</View>
				</View>
			)}

			{/* Fan Speed */}
			{hasFanSpeed && (
				<View style={{ opacity: disabled ? 0.5 : 1 }}>
					<Text
						style={[
							styles.itemText,
							{
								color: theme.colors.text,
								fontWeight: "700",
								fontSize: rfFromPx(14),
								marginBottom: hpFromPx(8),
							},
						]}
					>
						Fan Speed
					</Text>
					<DimmerSlider
						connectivity={true}
						dimmerData={switch_data?.fan_speed_options}
						showToolTip={false}
						conrtolType={switch_data?.switch_type}
						initialValue={switch_data?.fan_post_run_sts}
						onValueChange={() => {}}
						onValueChangeComplete={(value) =>
							handleSelectionUpdate(
								locationId,
								switch_data.device_id,
								switch_data.switch_id,
								"fan_post_run_sts",
								Math.round(value),
								sceneMapId,
								switch_data?.switch_type,
							)
						}
						disabled={disabled}
					/>
				</View>
			)}

			{/* Eco Mode */}
			{hasEcoMode && (
				<View
					{...elementProps(`Scene_EcoModeRow_${switch_data.switch_id}`)}
					style={{
						flexDirection: "row",
						justifyContent: "space-between",
						alignItems: "center",
						backgroundColor: theme.colors.primaryBrand + "14",
						borderRadius: BORDER_RADIUS.sm,
						paddingVertical: hpFromPx(12),
						paddingHorizontal: wpFromPx(16),
						opacity: disabled ? 0.5 : 1,
					}}
				>
					<Text
						style={[
							styles.itemText,
							{ color: theme.colors.text, fontWeight: "700", fontSize: rfFromPx(14) },
						]}
					>
						Eco Mode
					</Text>
					<SwitchToggle
						{...elementProps(`Scene_EcoModeToggle_${switch_data.switch_id}`)}
						switchOn={ecoOn}
						duration={400}
						containerStyle={{
							width: wpFromPx(isTablet ? 60 : 46),
							height: hpFromPx(isTablet ? 32 : 26),
							borderRadius: wpFromPx(isTablet ? 16 : 13),
							padding: 3,
						}}
						circleStyle={{
							width: wpFromPx(isTablet ? 26 : 20),
							height: hpFromPx(isTablet ? 26 : 20),
							borderRadius: wpFromPx(isTablet ? 13 : 10),
						}}
						onPress={() =>
							handleSelectionUpdate(
								locationId,
								switch_data.device_id,
								switch_data.switch_id,
								"eco_mode_sts",
								!ecoOn,
								sceneMapId,
							)
						}
						circleColorOff={"#fff"}
						circleColorOn={"#fff"}
						backgroundColorOn={theme.colors.primaryBrand}
						backgroundColorOff={theme.colors.divider1}
					/>
				</View>
			)}
			</View>
		</View>
	);
}
