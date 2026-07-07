import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonRow from "./SkeletonRow";
import { elementProps } from "@packages/shared";

const Group = () => (
	<View style={styles.group}>
		<SkeletonRow w={78} delay={0} />
		<SkeletonRow w={55} delay={0.1} indent />
		<SkeletonRow w={63} delay={0.2} indent />
		<SkeletonRow w={70} delay={0.3} />
	</View>
);

const TreeSkeleton = () => (
	<View style={styles.container}>
		<Group />
		<Group />
		<Group />
	</View>
);

const styles = StyleSheet.create({
	container: { flex: 1, paddingVertical: 10, overflow: "hidden" },
	group: { padding: 5, gap: 2 },
});

export default TreeSkeleton;
