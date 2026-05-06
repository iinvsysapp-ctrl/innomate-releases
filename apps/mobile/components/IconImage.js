import { StyleSheet, View, Image } from 'react-native';
import { ICON_SIZE } from '../config/theme';
import React from 'react';
import { elementProps } from "@packages/shared";

export default function IconImage({ url }) {

    return (
        <View
          {...elementProps("IconImage_Container")} style={[styles.imageContainer]} >
            <Image source={url} style={[styles.image]} />
        </View>
    )
}
const styles = StyleSheet.create({
    imageContainer: {
        width: ICON_SIZE,
        height: ICON_SIZE,
        borderRadius: ICON_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',

    },
    image: {
        width: ICON_SIZE * 0.7,
        height: ICON_SIZE * 0.7,
        resizeMode: 'contain'
    }
})