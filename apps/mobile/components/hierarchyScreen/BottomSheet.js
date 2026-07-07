import React, { useEffect, useRef, useState } from "react";
import {
 View,
 StyleSheet,
 Modal,
 TouchableWithoutFeedback,
 Animated,
 PanResponder,
 Dimensions,
 Keyboard,
 Platform,
} from "react-native";
import { useTheme } from "@innomate/theme";
import { RootSiblingParent } from "react-native-root-siblings";
import { elementProps } from "@packages/shared";

const SCREEN_HEIGHT = Dimensions.get("window").height;
const DISMISS_THRESHOLD = 120;
const MAX_SHEET_HEIGHT = SCREEN_HEIGHT * 0.88;

const BottomSheet = ({
 visible,
 onClose,
 children,
 fullHeight = false,
 disableKeyboardAvoid = false, // ← NEW PROP
}) => {
 const { theme } = useTheme();
 const [sheetHeight, setSheetHeight] = useState(0);

 const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
 const keyboardOffset = useRef(new Animated.Value(0)).current;
 const backdropOpacity = useRef(new Animated.Value(0)).current;
 const panResponderRef = useRef(null);
 const closeRef = useRef(null);
 closeRef.current = close;

 // ── Keyboard listeners ─────────────────────────────────────────────────────
 useEffect(() => {
  // When disableKeyboardAvoid is true we never animate keyboardOffset,
  // so we don't even need the listeners.
  if (disableKeyboardAvoid) return;

  const showEv = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
  const hideEv = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

  const s1 = Keyboard.addListener(showEv, (e) => {
   Animated.timing(keyboardOffset, {
    toValue: -e.endCoordinates.height,
    duration: Platform.OS === "ios" ? e.duration ?? 250 : 150,
    useNativeDriver: true,
   }).start();
  });

  const s2 = Keyboard.addListener(hideEv, (e) => {
   Animated.timing(keyboardOffset, {
    toValue: 0,
    duration: Platform.OS === "ios" ? e?.duration ?? 250 : 150,
    useNativeDriver: true,
   }).start();
  });

  return () => {
   s1.remove();
   s2.remove();
  };
 }, [disableKeyboardAvoid]);

 // ── Pan responder ──────────────────────────────────────────────────────────
 if (!panResponderRef.current) {
  panResponderRef.current = PanResponder.create({
   onStartShouldSetPanResponder: () => true,
   onMoveShouldSetPanResponder: (_, { dy }) => dy > 5,
   onPanResponderMove: (_, { dy }) => {
    if (dy > 0) translateY.setValue(dy);
   },
   onPanResponderRelease: (_, { dy, vy }) => {
    if (dy > DISMISS_THRESHOLD || vy > 0.5) {
     closeRef.current();
    } else {
     Animated.spring(translateY, {
      toValue: 0,
      stiffness: 400,
      damping: 30,
      useNativeDriver: true,
     }).start();
    }
   },
  });
 }

 // ── Open animation ─────────────────────────────────────────────────────────
 // fullHeight=true skips the measurement pass entirely, so the animation
 // must fire on visibility change alone (sheetHeight stays 0 in that path).
 useEffect(() => {
  if (visible && (sheetHeight > 0 || fullHeight)) {
   translateY.setValue(SCREEN_HEIGHT);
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
  }
 }, [visible, sheetHeight, fullHeight]);

 function close() {
  Keyboard.dismiss();
  keyboardOffset.setValue(0);
  Animated.parallel([
   Animated.timing(translateY, {
    toValue: SCREEN_HEIGHT,
    duration: 250,
    useNativeDriver: true,
   }),
   Animated.timing(backdropOpacity, {
    toValue: 0,
    duration: 250,
    useNativeDriver: true,
   }),
  ]).start(() => onClose?.());
 }

 if (!visible) return null;

 const sheetH = fullHeight ? MAX_SHEET_HEIGHT : Math.min(sheetHeight, MAX_SHEET_HEIGHT);

 // When disableKeyboardAvoid=true we pass a no-op Animated.Value (always 0)
 // so the transform array stays structurally identical — no conditional transforms.
 const effectiveKeyboardOffset = disableKeyboardAvoid
  ? new Animated.Value(0) // frozen at 0, never animated
  : keyboardOffset;

 return (
  <Modal
   transparent
   visible={visible}
   animationType="none"
   onRequestClose={close}
   statusBarTranslucent
  >
   <RootSiblingParent>
    <View {...elementProps("BottomSheet_Container")} style={styles.overlay}>
     {/* Backdrop */}
     <TouchableWithoutFeedback onPress={close}>
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
     </TouchableWithoutFeedback>

     {/* Invisible measurement pass — skipped when fullHeight=true because
         flex:1 content (e.g. KeyboardAvoidingView) collapses to 0 in a
         container with no explicit height on iOS, keeping sheetHeight at 0
         and preventing the animation from ever starting. */}
     {!fullHeight && sheetHeight === 0 && (
      <View
       pointerEvents="none"
       style={styles.measureContainer}
       onLayout={(e) => {
        const h = e.nativeEvent.layout.height;
        if (h > 0) setSheetHeight(h);
       }}
      >
       <View style={styles.pillWrapper}>
        <View style={[styles.pill, { backgroundColor: theme.colors.divider1 }]} />
       </View>
       <View style={styles.measureContent}>{children}</View>
      </View>
     )}

     {/* Real sheet */}
     {sheetH > 0 && (
      <Animated.View
       style={[
        styles.sheet,
        {
         height: sheetH,
         backgroundColor: theme.colors.card1,
         transform: [
          { translateY }, // slide + drag
          { translateY: effectiveKeyboardOffset }, // keyboard lift (0 when disabled)
         ],
        },
       ]}
      >
       {/* Drag handle */}
       <View {...panResponderRef.current.panHandlers} style={styles.pillWrapper}>
        <View style={[styles.pill, { backgroundColor: theme.colors.divider1 }]} />
       </View>

       <View style={styles.content}>{children}</View>
      </Animated.View>
     )}
    </View>
   </RootSiblingParent>
  </Modal>
 );
};

export default BottomSheet;

const styles = StyleSheet.create({
 overlay: { flex: 1, justifyContent: "flex-end" },
 backdrop: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: "rgba(15,8,0,1)",
 },
 measureContainer: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  opacity: 0,
  maxHeight: MAX_SHEET_HEIGHT,
 },
 measureContent: { flexShrink: 1 },
 sheet: {
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  overflow: "hidden",
  elevation: 20,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: -4 },
  shadowOpacity: 0.15,
  shadowRadius: 12,
 },
 pillWrapper: { alignItems: "center", paddingTop: 12, paddingBottom: 8 },
 pill: { width: 40, height: 4, borderRadius: 2 },
 content: { flex: 1 },
});
