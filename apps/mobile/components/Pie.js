import React, { Component, useEffect, useState } from 'react';
import { View, Alert, TextInput, Dimensions, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Keyboard, ActivityIndicator } from 'react-native';
// import { BarChart, Grid ,PieChart,StackedBarChart,ProgressCircle ,XAxis ,YAxis } from 'react-native-svg-charts'
import { Text } from 'react-native-svg';
import { Text as Txt } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ICON_SIZE, ITEM_WIDTH, SPACING, width, height, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from '../config/theme';
import { elementProps } from "@packages/shared";

const Pie = ({ navigation }) => {
    const data = [
        {
            key: 1,
            value: 190,
            svg: { fill: '#FFEE56' },
            //arc: { outerRadius: '130%', cornerRadius: 10,  }
        },
        {
            key: 2,
            value: 50,
            svg: { fill: '#4DEAFF' }
        },
        {
            key: 3,
            value: 40,
            svg: { fill: '#716F81' }
        },
    ]
    const data1 = [
        {
            value: 50,
            label: 'Water duration ',
        },
        {
            value: 70,
            label: 'Water used',
        },
        {
            value: 90,
            label: 'Electricity used',
        },
        {
            value: 40,
            label: 'Eleectricity duration',
        }

    ]

    const Labels = ({ slices, height, width }) => {
        return slices.map((slice, index) => {
            const { labelCentroid, pieCentroid, data } = slice;
            return (
                <Text
                    key={index}
                    x={pieCentroid[0]}
                    y={pieCentroid[1]}
                    fill={'black'}
                    fontFamily=FONT_FAMILY_REGULAR
                    textAnchor={'middle'}
                    alignmentBaseline={'middle'}
                    fontSize={24}
                    stroke={'black'}
                    strokeWidth={0.2}
                >
                    {data.value}
                </Text>
            )
        })
    }

    return (
        <SafeAreaView
          {...elementProps("Pie_Container")} >
            <LinearGradient start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} colors={['#131313', '#373737']} style={{
                width: '100%',
                height: '100%',
            }}>
                <Txt style={{ color: '#a2a2a2', paddingHorizontal: 10, paddingVertical: 5, fontFamily: FONT_FAMILY_SEMIBOLD }}>
                    Used
                </Txt>
                <Txt style={{ color: '#a2a2a2', paddingHorizontal: 10, paddingVertical: 5, fontFamily: FONT_FAMILY_SEMIBOLD }}>
                    Used , Saved , wasted
                </Txt>
                <Txt style={{ color: '#a2a2a2', paddingHorizontal: 10, paddingVertical: 5, fontFamily: FONT_FAMILY_SEMIBOLD }}>
                    Used , Saved , wasted
                </Txt>
                <View style={{ marginBottom: '10%', flex: 0.5 }}>
                    <PieChart
                        style={{ height: 300, backgroundColor: '#323232', borderRadius: 10 }}
                        outerRadius={'90%'}
                        valueAccessor={({ item }) => item.value}
                        innerRadius={10}
                        data={data}
                    >
                        <Labels />
                    </PieChart>
                </View>
                <Txt style={{ color: '#a2a2a2', padding: 10, paddingTop: 10, fontFamily: FONT_FAMILY_SEMIBOLD }}>
                    Used Average
                </Txt>
                <View style={{
                    flexDirection: 'row',
                    flex: 0.5,
                    padding: 10,
                    backgroundColor: '#323232',
                    borderRadius: 16,
                    height: "25%",
                    //margin : '10%',
                    marginBottom: '10%'
                }}>
                    <YAxis
                        data={data1}
                        yAccessor={({ index }) => index}
                        scale={scale.scaleBand}
                        contentInset={{ top: 10, bottom: 10 }}
                        spacing={0.2}
                        svg={{
                            fill: 'white',
                            fontSize: 15,
                            fontWeight: 'bold',
                        }}
                        formatLabel={(_, index) => data1[index].label}
                    />
                    <BarChart
                        style={{ flex: 0.5 }}
                        data={data1}
                        horizontal={true}
                        yAccessor={({ item }) => item.value}
                        svg={{ fill: 'rgba(134, 65, 244, 0.8)' }}
                        contentInset={{ top: 10, bottom: 10, left: 10 }}
                        spacingInner={0.3}
                        spacingOuter={0.2}
                        numberOfTicks={0}
                        gridMin={0}
                    >
                        <Grid direction={Grid.Direction.VERTICAL} />

    //                     </BarChart>
    //                       </View>

    //             </LinearGradient>
    //     </SafeAreaView>

    );
}
export default Pie;