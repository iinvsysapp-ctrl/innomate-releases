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
import { elementProps } from '../helper/elementid';

export default class DialogBoxComponent extends Component {
    constructor(props) {
        super(props)
        this.state = {
            Duration: this.props.Duration,
            visibility: this.props.visibility
        }
    }
    handleChangeInput = (e) => {
        this.props.parentCallback(e);

    }
    visible = (e) => {
        // this.setState({visibility:false})
        // this.props.visibleCallback(false)
    }
    render() {
        return (
            <Dialog.Container {...elementProps("DialogBox_Container")} visible={this.state.visibility} contentStyle={{ backgroundColor: '#373737', }}>
                <Dialog.Title    {...elementProps("DialogBox_Title")} style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', }}>Set  </Dialog.Title>
                <Text {...elementProps("DialogBox_Message")} style={{ color: '#FFFFFF', paddingLeft: 15 }}>{this.props.Message}</Text>
                <Dialog.Input   {...elementProps("DialogBox_Input")} placeholder=""
                    style={{ color: 'rgba(255, 255, 255, 1)', borderBottomColor: 'black' }}
                    onChangeText={this.handleChangeInput}
                    keyboardType='numeric'
                    defaultValue={this.props.Duration}
                // wrapperStyle = {{borderBottomColor:'rgba(233,0,0,1)'}}
                />

                <View {...elementProps("DialogBox_ButtonContainer")} style={{ flexDirection: 'row', }} >
                    <View {...elementProps("DialogBox_CancelButtonContainer")} style={{ borderRightWidth: 1, borderColor: 'rgba(128, 128, 128, 1)' }}>
                        <TouchableOpacity {...elementProps("DialogBox_CancelButton")}
                            onPress={this.visible(false)}
                        >
                            <Text   {...elementProps("DialogBox_CancelText")} style={{ marginHorizontal: 50, marginVertical: 7, color: '#FFFFFF', }}>cancel</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ borderLeftWidth: 1, borderColor: 'rgba(128, 128, 128, 1)' }}>
                        <TouchableOpacity {...elementProps("DialogBox_OkButton")}
                            onPress={() => this.setState({ visibility: false })}
                        >
                            <Text {...elementProps("DialogBox_OkText")} style={{ marginHorizontal: 50, marginVertical: 7, color: '#FFFFFF' }}>ok</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Dialog.Container>
        )
    }
}