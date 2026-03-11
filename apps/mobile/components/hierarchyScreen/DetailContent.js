import React, { useState, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { useTheme } from "@innomate/theme";
import { HierarchyIcon, DeviceIcon } from "@packages/shared";

// ── Icons ─────────────────────────────────────────────────────────────────────
const TrashIcon = () => <Text style={{ fontSize: 15 }}>🗑</Text>;
const PlusIcon = () => <Text style={{ fontSize: 15, color: "#fff" }}>＋</Text>;

// ── Breadcrumb ────────────────────────────────────────────────────────────────
const Breadcrumb = ({ items, onNavigate }) => {
	const { theme } = useTheme();
	return (
		<View style={styles.breadcrumbRow}>
			{items.map((item, i) => (
				<React.Fragment key={item.id}>
					{i > 0 && (
						<Text style={[styles.breadcrumbSep, { color: theme.colors.textSecondary }]}> › </Text>
					)}
					<TouchableOpacity onPress={() => onNavigate(item.id)}>
						<Text
							style={[
								styles.breadcrumbItem,
								{ color: i === items.length - 1 ? theme.colors.text : theme.colors.textSecondary },
							]}
						>
							{item.name}
						</Text>
					</TouchableOpacity>
				</React.Fragment>
			))}
		</View>
	);
};

// ── StatCard ──────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value }) => {
	const { theme } = useTheme();
	return (
		<View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
			<View style={styles.statIconRow}>
				{icon}
				<Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
			</View>
			<Text style={[styles.statValue, { color: theme.colors.text }]}>{value ?? 0}</Text>
		</View>
	);
};

// ── Main ──────────────────────────────────────────────────────────────────────
const DetailContent = ({
	node,
	breadcrumb = [],
	onNavigate,
	openAddPopup,
	childLabel = "Floor",
	childCount = 0,
	deviceCount = 0,
	removeNode,
}) => {
	const { theme } = useTheme();
	const [name, setName] = useState(node?.name ?? "");
	const [saving, setSaving] = useState(false);
	const [deleting, setDeleting] = useState(false);

	const isDirty = name !== (node?.name ?? "");
	const nodeDepth = breadcrumb.length > 0 ? breadcrumb.length - 1 : 0;

	const handleSave = useCallback(async () => {
		if (!isDirty || saving) return;
		setSaving(true);
		try {
			await new Promise((r) => setTimeout(r, 600));
		} finally {
			setSaving(false);
		}
	}, [isDirty, saving]);

	const handleDelete = useCallback(async () => {
		if (deleting) return;
		setDeleting(true);
		try {
			await removeNode(node?._id);
		} finally {
			setDeleting(false);
		}
	}, [deleting, removeNode, node]);

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.card }]}>
			{/* HEADER */}
			<View style={[styles.header, { borderBottomColor: theme.colors.divider }]}>
				<Text style={[styles.headerTitle, { color: theme.colors.text }]} numberOfLines={1}>
					{node?.name ?? "—"}
				</Text>
				{breadcrumb.length > 0 && <Breadcrumb items={breadcrumb} onNavigate={onNavigate} />}
			</View>

			{/* BODY */}
			<ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 16 }}>
				{/* Stat cards */}
				<View style={styles.statRow}>
					<StatCard
						icon={<HierarchyIcon color={theme.colors.primary} />}
						label={`${childLabel}s`}
						value={childCount}
					/>
					<StatCard
						icon={<DeviceIcon />}
						label="Devices"
						value={node?.total_device_count ?? deviceCount}
					/>
				</View>

				{/* Properties */}
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>PROPERTIES</Text>
						{isDirty && (
							<TouchableOpacity onPress={handleSave} disabled={saving}>
								<Text style={[styles.saveLink, { color: theme.colors.primary }]}>
									{saving ? "Saving…" : "Save Changes"}
								</Text>
							</TouchableOpacity>
						)}
					</View>

					<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>Name</Text>
					<TextInput
						value={name}
						onChangeText={setName}
						style={[
							styles.nameInput,
							{
								backgroundColor: theme.colors.background,
								color: theme.colors.text,
								borderColor: isDirty ? theme.colors.primary : "transparent",
							},
						]}
					/>
				</View>
			</ScrollView>

			{/* FOOTER */}
			<View style={[styles.footer, { borderTopColor: theme.colors.divider }]}>
				<TouchableOpacity onPress={handleDelete} disabled={deleting} style={styles.deleteBtn}>
					<TrashIcon />
					<Text style={styles.deleteBtnText}>{deleting ? "Deleting…" : "Delete"}</Text>
				</TouchableOpacity>

				<TouchableOpacity
					onPress={() => openAddPopup?.(node?._id, nodeDepth)}
					style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
				>
					<PlusIcon />
					<Text style={styles.addBtnText}>Add {childLabel}</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: { flex: 1 },
	header: {
		paddingHorizontal: 20,
		paddingTop: 16,
		paddingBottom: 14,
		borderBottomWidth: 1,
	},
	headerTitle: { fontSize: 22, fontWeight: "700", lineHeight: 28 },
	breadcrumbRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 6, alignItems: "center" },
	breadcrumbItem: { fontSize: 12 },
	breadcrumbSep: { fontSize: 12 },
	body: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
	statRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
	statCard: {
		flex: 1,
		borderRadius: 16,
		padding: 14,
		gap: 8,
	},
	statIconRow: { flexDirection: "row", alignItems: "center", gap: 8 },
	statLabel: { fontSize: 12 },
	statValue: { fontSize: 22, fontWeight: "700" },
	section: { gap: 8 },
	sectionHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 4,
	},
	sectionTitle: { fontSize: 11, fontWeight: "700", letterSpacing: 1 },
	saveLink: { fontSize: 12, fontWeight: "600" },
	fieldLabel: { fontSize: 12, fontWeight: "500", marginBottom: 4 },
	nameInput: {
		borderRadius: 16,
		paddingHorizontal: 16,
		paddingVertical: 12,
		fontSize: 14,
		borderWidth: 1.5,
	},
	footer: {
		flexDirection: "row",
		gap: 12,
		paddingHorizontal: 20,
		paddingVertical: 14,
		borderTopWidth: 1,
	},
	deleteBtn: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		paddingVertical: 13,
		borderRadius: 999,
		borderWidth: 1.5,
		borderColor: "#ef4444",
	},
	deleteBtnText: { color: "#ef4444", fontSize: 14, fontWeight: "600" },
	addBtn: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		paddingVertical: 13,
		borderRadius: 999,
	},
	addBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});

export default DetailContent;
