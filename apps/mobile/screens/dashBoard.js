import React from "react";
import {
	SafeAreaView,
	ScrollView,
	StyleSheet,
	StatusBar,
	View,
	TouchableOpacity,
} from "react-native";
import Header from "../components/dashBoard/Header";
import UsersSection from "../components/dashBoard/UserSection";
import SharedHierarchy from "../components/dashBoard/SharedHierarchy";
import DashboardOverview from "../components/dashBoard/DashboardOverview";
import RecentAlerts from "../components/dashBoard/RecentAlerts";
import AnnualEnergyChart from "../components/dashBoard/AnualEnergyCharts";
import EnergyComparisonChart from "../components/dashBoard/EnergyComparison";
import ApplianceStatus from "../components/dashBoard/ApplianceStatus";
import CostSavings from "../components/dashBoard/CostSavings";
import DeviceMonitoring from "../components/dashBoard/DeviceMonitoring";
import AIInsights from "../components/dashBoard/Aiinsights";
import { useTheme } from "@packages/shared";
import TopCardsSection from "../components/TopCardsSection";
import EnableScreenSharing from "../components/EnableScreenSharing";
import { wpFromPx } from "../config/responsiveConvert";
import AddIconRoundSVG from "../assets/Svg/AddIconRoundSVG";

// Components

export default function DashboardScreen({ navigation }) {
	const { theme } = useTheme();
	return (
		<SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
			<StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

			{/* Fixed Header */}
			<Header />

			{/* Scrollable content */}
			<ScrollView
				style={styles.scroll}
				contentContainerStyle={styles.content}
				showsVerticalScrollIndicator={false}
			>
				{/* <UsersSection /> */}
				<TopCardsSection userShared={{}} navigation={navigation} />
				<EnableScreenSharing usersShared={{}} />

				<DashboardOverview />
				<RecentAlerts />
				<AnnualEnergyChart />
				<EnergyComparisonChart />
				<ApplianceStatus />
				<CostSavings />
				<DeviceMonitoring />
				<AIInsights />
			</ScrollView>
			<TouchableOpacity
				onPress={() => {
					navigation.navigate("AddNewDevice");
				}}
				style={{ position: "absolute", bottom: 20, right: 20 }}
			>
				<AddIconRoundSVG />
			</TouchableOpacity>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safe: {
		flex: 1,
		paddingHorizontal: wpFromPx(16),
	},
	scroll: {
		flex: 1,
	},
	content: {
		paddingTop: 8,
		paddingBottom: 16,
	},
});
