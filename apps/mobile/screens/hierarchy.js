import React, { useState } from "react";
import { Text, ScrollView, StyleSheet, SafeAreaView } from "react-native";
import HierarchyList from "../components/hierarchyScreen/HierarchylistComponent";
import Breadcrumb from "../components/BreadCrumb";
import TabBar from "../components/hierarchyScreen/TabBar";
import SearchBar from "../components/hierarchyScreen/SearchBar";
import FloatingButton from "../components/Floatingbutton";
import HeaderComponent from "../components/header_component";
import EditComponent from "../utils/EditComponent";
import {
	addHierarchyAPI,
	addSingleNodeApi,
	deleteSingleNodeAPI,
	getRoomTypesApi,
	updateSingleNodeAPI,
	useHierarchy,
} from "@packages/shared";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";

const TABS = ["Apartment", "Floor", "Home", "Room"];
const HOMES = [
	{ id: 1, name: "Home 1" },
	{ id: 2, name: "Home 2" },
];
export default function HierarchySetup({ navigation, route }) {
	const [activeTab, setActiveTab] = useState("Home");
	const [searchText, setSearchText] = useState("");
	const EditHierarchy = route.params?.editHierarchy || false;
	const Node = route.params?.node;
	const ActiveTabIndex = route.params?.activeTabIndex || 0;
	const TABS = route.params?.tabs;
	const hierarchyData = route.params?.HierarchyDetails || [];
	const breadCrumbs = route.params?.breadCrumbs;
	const parentHierarchy = route.params?.parentHierarchy;
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const [roomTypes, setRoomTypes] = useState([]);

	const { hierarchy, createNode, editNode, removeNode } = useHierarchy(initialData);

	// const [hierarchy, setHierarchy] = useState(hierarchyData || []);
	const [breadcrumb, setBreadcrumb] = useState([]);

	const filtered = HOMES.filter((h) => h.name.toLowerCase().includes(searchText.toLowerCase()));

	return (
		<SafeAreaView style={styles.safe}>
			<HeaderComponent menuAvailable={false} title="Hierarchy Setup" Component={EditComponent} />
			<Breadcrumb />

			<Text style={styles.pageTitle}>Home 1</Text>

			<TabBar tabs={TABS} activeTab={activeTab} />

			<SearchBar value={searchText} onChange={setSearchText} />

			<ScrollView contentContainerStyle={{ gap: 10 }}>
				{filtered.map((home, index) => (
					<HierarchyList key={home.id} home={home} index={index} />
				))}
			</ScrollView>

			<FloatingButton />
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safe: {
		flex: 1,
		backgroundColor: "#F0EBE3",
		paddingHorizontal: 20,
	},
	pageTitle: {
		fontSize: 26,
		fontWeight: "700",
		marginBottom: 18,
	},
});
