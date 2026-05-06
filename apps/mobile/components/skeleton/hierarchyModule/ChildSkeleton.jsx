import React from "react";
import { View, StyleSheet } from "react-native";
import SectionLabelSkeleton from "./SectionLabelSkeleton";
import SkeletonRow from "./SkeletonRow";
import { elementProps } from "@packages/shared";

const ChildSkeleton = ({ shimmerColor = "#E0E0E0" }) => (
	<View style={styles.container}>
		<SectionLabelSkeleton shimmerColor={shimmerColor} />
		<SkeletonRow w={65} delay={0.05} indent shimmerColor={shimmerColor} />
		<SkeletonRow w={50} delay={0.15} indent shimmerColor={shimmerColor} />
	</View>
);

const styles = StyleSheet.create({
	container: { gap: 2, marginTop: 2 },
});

export default ChildSkeleton;
