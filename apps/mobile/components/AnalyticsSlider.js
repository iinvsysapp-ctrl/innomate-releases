import React from 'react';
import { View, FlatList, Text } from 'react-native';
import { SLIDER_DATA } from '../config/analytics';
import { ITEM_WIDTH, SPACING, width } from '../config/theme';
import { elementProps } from "@packages/shared";

export default function AnalyticsSlider() {
    return (
        <FlatList
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={11}
            data={SLIDER_DATA}
            keyExtractor={(item) => item.color}
            horizontal
            snapToInterval={ITEM_WIDTH + SPACING * 2}
            contentContainerStyle={{
                paddingRight: width - ITEM_WIDTH - SPACING * 2
            }}
            decelerationRate={'fast'}
            renderItem={({ item }) => {
                return (
                    <View style={[styles.itemContainer, { backgroundColor: item.color }]} >
                        <Text style={styles.itemText}>{item.title}</Text>
                    </View>
                )
            }}
            showsHorizontalScrollIndicator={false}
        />
    )

}
