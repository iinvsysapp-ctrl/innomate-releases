import React, { Component, useState } from 'react';
import {
    View,
    Alert,
    Text,
    TextInput,
    Dimensions,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    Keyboard,
    Pressable,
    Switch
} from 'react-native';
import Dialog from 'react-native-dialog';
import { elementProps } from "@packages/shared";

export default class RemoveDevice extends Component {
    constructor(props) {
        super(props)
        this.state = {
            visible: this.props.visible
        }
    }
    render() {
        return (
            <Dialog.Container {...elementProps("RemoveDevice_Modal")} visible={this.state.visible}>
                <Dialog.Title style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', }}>Set  </Dialog.Title>
            </Dialog.Container>
        )
    }
}