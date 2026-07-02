import React, { useEffect, useRef, useState } from "react";
import {
	StyleSheet,
	Modal,
	TouchableWithoutFeedback,
	Animated,
	Keyboard,
	Platform,
	Dimensions,
} from "react-native";

const SCREEN_HEIGHT = Dimensions.get("window").height;

const BottomPopup = ({ onClose, Component, notClose }) => {
	const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const backdropOpacity = useRef(new Animated.Value(0)).current;
	const keyboardOffset = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.spring(translateY, {
				toValue: 0,
				stiffness: 400,
				damping: 40,
				useNativeDriver: true,
			}),
			Animated.timing(backdropOpacity, {
				toValue: 0.55,
				duration: 200,
				useNativeDriver: true,
			}),
		]).start();

		const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
		const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

		const showSub = Keyboard.addListener(showEvt, (e) => {
			Animated.timing(keyboardOffset, {
				toValue: -e.endCoordinates.height,
				duration: Platform.OS === "ios" ? e.duration || 250 : 200,
				useNativeDriver: true,
			}).start();
		});

		const hideSub = Keyboard.addListener(hideEvt, (e) => {
			Animated.timing(keyboardOffset, {
				toValue: 0,
				duration: Platform.OS === "ios" ? e?.duration || 250 : 200,
				useNativeDriver: true,
			}).start();
		});

		return () => {
			showSub.remove();
			hideSub.remove();
		};
	}, []);

	const handleClose = () => {
		if (notClose) return;
		Keyboard.dismiss();
		Animated.parallel([
			Animated.timing(translateY, {
				toValue: SCREEN_HEIGHT,
				duration: 250,
				useNativeDriver: true,
			}),
			Animated.timing(backdropOpacity, {
				toValue: 0,
				duration: 200,
				useNativeDriver: true,
			}),
		]).start(() => onClose?.());
	};
	const styles = StyleSheet.create({
		backdrop: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
		},

		popup: {
			borderTopLeftRadius: 30,
			borderTopRightRadius: 30,
			elevation: 10,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: -2 },
			shadowOpacity: 0.2,
			shadowRadius: 6,
		},
	});

	return (
		<Modal
			transparent
			visible={true}
			animationType="none"
			onRequestClose={handleClose}
			statusBarTranslucent
		>
			<Animated.View style={{ flex: 1, justifyContent: "flex-end" }}>
				<TouchableWithoutFeedback onPress={Keyboard.dismiss}>
					<Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
				</TouchableWithoutFeedback>

				<Animated.View
					style={[
						styles.popup,
						{ transform: [{ translateY: Animated.add(translateY, keyboardOffset) }] },
					]}
				>
					<Component />
				</Animated.View>
			</Animated.View>
		</Modal>
	);
};

export default BottomPopup;
