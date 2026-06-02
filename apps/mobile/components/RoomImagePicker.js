import React, { useEffect, useRef, useState } from "react";
import {
 ActivityIndicator,
 Alert,
 Image,
 InteractionManager,
 StyleSheet,
 Text,
 TouchableOpacity,
 View,
} from "react-native";
import { deleteImage, getImage, pickAndSaveImage, warmCache } from "../helper/imageStorage";
import { DialogService } from "@packages/shared";

// ─── Screen-level helper ──────────────────────────────────────────────────────
// Call this once on mount when a screen renders 100+ room images.
// Example:
//   useEffect(() => { warmCache(rooms.map(r => r.id)); }, []);
export { warmCache };

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * RoomImagePicker
 *
 * Displays the stored image for a room. Tap to pick a new image from gallery
 * or camera. Long-press to delete.
 *
 * Props
 *   imageId        {string}    Unique room identifier (required)
 *   size           {number}    Width/height of the square thumbnail (default 120)
 *   onImageSaved   {function}  Called with { path, uri } after a successful save
 *   onImageDeleted {function}  Called after a successful delete
 *   style          {object}    Extra style applied to the outer container
 */
const RoomImagePicker = ({
 imageId,
 size = 120,
 onImageSaved,
 onImageDeleted,
 style,
 placeholderTextColor,
}) => {
 const [imageUri, setImageUri] = useState(null);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState(null);
 const mountedRef = useRef(true);

 // Load stored image on mount / imageId change.
 // Deferred via InteractionManager so the async RNFS call doesn't race
 // the BottomSheet measurement-pass onLayout on iOS (which can cause the
 // sheet height to read as 0 and the popup to never animate in).
 useEffect(() => {
  mountedRef.current = true;
  const task = InteractionManager.runAfterInteractions(() => {
   if (mountedRef.current) loadStoredImage();
  });
  return () => {
   task.cancel();
   mountedRef.current = false;
  };
 }, [imageId]);

 const loadStoredImage = async () => {
  if (!imageId) return;
  const result = await getImage(imageId);
  if (!mountedRef.current) return;
  if (result.success) {
   setImageUri(result.uri);
   setError(null);
  } else {
   setImageUri(null);
  }
 };

 // ── Picker ──────────────────────────────────────────────────────────────────

 const handlePress = () => {
  if (loading) return;
  //   Alert.alert("Room Image", "Choose a source", [
  //    { text: "Gallery", onPress: () => pick("gallery") },
  //    { text: "Camera", onPress: () => pick("camera") },
  //    { text: "Cancel", style: "cancel" },
  //   ]);

  DialogService.show({
   model: 3,
   title: "Room Image",

   desc: "Choose a source",
   but1Text: "Gallery",
   but1Func: () => {
    pick("gallery");
   },
   but2Text: "Camera",
   but2Func: () => {
    // openSettings();
    pick("camera");
   },
   but3Text: "Cancel",
   but3Func: () => {
    DialogService.hide();
   },
  });
 };

 const pick = async (source) => {
  setLoading(true);
  setError(null);
  const result = await pickAndSaveImage(imageId, source);
  if (!mountedRef.current) return;
  setLoading(false);
  if (result.cancelled) return;
  if (result.success) {
   setImageUri(result.uri);
   onImageSaved?.({ path: result.path, uri: result.uri });
  } else if (result.error?.startsWith("IMAGE_TOO_LARGE:")) {
   const [, actual, limit] = result.error.split(":");
   //    Alert.alert(
   //     "Image Too Large",
   //     `This image is ${actual} MB after compression. Maximum allowed size is ${limit} MB. Please choose a smaller image.`,
   //     [{ text: "OK" }],
   //    );
   DialogService.show({
    model: 3,
    title: "Image Too Large",

    desc: `This image is ${actual} MB after compression. Maximum allowed size is ${limit} MB. Please choose a smaller image.`,
    but2Text: "OK",
    but2Func: () => {
     DialogService.hide();
    },
    // but2Text: "Open Settings",
    // but2Func: () => {
    //  openSettings();
    // },
   });
  } else {
   setError(result.error ?? "Failed to save image");
  }
 };

 // ── Delete ──────────────────────────────────────────────────────────────────

 const handleLongPress = () => {
  if (loading || !imageUri) return;
  //   Alert.alert("Delete Image", "Remove the image for this room?", [
  //    { text: "Delete", style: "destructive", onPress: confirmDelete },
  //    { text: "Cancel", style: "cancel" },
  //   ]);
  DialogService.show({
   model: 3,
   title: "Delete Image",

   desc: "Remove the image for this room?",
   but1Text: "OK",
   but1Func: () => {
    confirmDelete();
   },
   but2Text: "Cancel",
   but2Func: () => {
    // openSettings();
    DialogService.hide();
   },
  });
 };

 const confirmDelete = async () => {
  setLoading(true);
  setError(null);
  const result = await deleteImage(imageId);
  if (!mountedRef.current) return;
  setLoading(false);
  if (result.success) {
   setImageUri(null);
   onImageDeleted?.();
  } else {
   setError(result.error ?? "Failed to delete image");
  }
 };

 // ── Render ──────────────────────────────────────────────────────────────────

 const containerStyle = [
  styles.container,
  { width: size, height: size, borderRadius: size * 0.12 },
  style,
 ];

 return (
  <TouchableOpacity
   activeOpacity={0.8}
   onPress={handlePress}
   onLongPress={handleLongPress}
   style={containerStyle}
  >
   {imageUri ? (
    <Image source={{ uri: imageUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
   ) : (
    <View style={styles.placeholder}>
     <Text style={styles.placeholderIcon}>🏠</Text>
     <Text
      style={[
       styles.placeholderText,
       placeholderTextColor ? { color: placeholderTextColor } : null,
      ]}
     >
      Tap to add
     </Text>
    </View>
   )}

   {loading && (
    <View style={styles.overlay}>
     <ActivityIndicator size="large" color="#ffffff" />
    </View>
   )}

   {error && !loading && (
    <View style={[styles.overlay, styles.errorOverlay]}>
     <Text style={styles.errorText} numberOfLines={2}>
      {error}
     </Text>
    </View>
   )}
  </TouchableOpacity>
 );
};

export default RoomImagePicker;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
 container: {
  backgroundColor: "#2a2a2a",
  overflow: "hidden",
  justifyContent: "center",
  alignItems: "center",
 },
 placeholder: {
  justifyContent: "center",
  alignItems: "center",
  gap: 6,
 },
 placeholderIcon: {
  fontSize: 32,
 },
 placeholderText: {
  color: "#888888",
  fontSize: 11,
 },
 overlay: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: "rgba(0,0,0,0.55)",
  justifyContent: "center",
  alignItems: "center",
 },
 errorOverlay: {
  backgroundColor: "rgba(180,0,0,0.72)",
  padding: 8,
 },
 errorText: {
  color: "#ffffff",
  fontSize: 11,
  textAlign: "center",
 },
});
