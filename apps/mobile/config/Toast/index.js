import { FONT_FAMILY_SEMIBOLD } from "../theme";

import React, { Component } from 'react';
import {
    StyleSheet,
    View,
    Animated,
    Dimensions,
    Text,
    TouchableWithoutFeedback,
    ViewPropTypes as RNViewPropTypes,
} from 'react-native'

import PropTypes from 'prop-types';
import { PRIMARY } from '../theme';
const ViewPropTypes = RNViewPropTypes || View.propTypes;
export const DURATION = {
    LENGTH_SHORT: 500,
    FOREVER: 0,
};

const { height, width } = Dimensions.get('window');

export default class Toast extends Component {

    constructor(props) {
        super(props);
        this.state = {
            isShow: false,
            text: '',
            opacityValue: new Animated.Value(this.props.opacity),
            animatedValue: new Animated.Value(0)
        }
    }

    show(text, duration, callback, onPress) {
        this.duration = typeof duration === 'number' ? duration : DURATION.LENGTH_SHORT;
        this.callback = callback;
        if (typeof onPress === 'function')
            this.onPress = onPress
        this.setState({
            isShow: true,
            text: text,
        });

        this.animation = Animated.timing(
            this.state.animatedValue,
            {
                delay: 0,
                toValue: 1,
                duration: 350,
                useNativeDriver: true,
            }
        )
        this.animation.start(() => {
            this.isShow = true;
            if (duration !== DURATION.FOREVER) this.close();
        });
    }

    close(duration) {
        let delay = typeof duration === 'undefined' ? this.duration : duration;

        if (delay === DURATION.FOREVER) delay = this.props.defaultCloseDelay || 250;

        if (!this.isShow && !this.state.isShow) return;
        this.timer && clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            this.animation = Animated.timing(
                this.state.animatedValue,
                {
                    delay: 0,
                    toValue: 0,
                    duration: 350,
                    useNativeDriver: true,
                }
            )
            this.animation.start(() => {
                this.setState({
                    isShow: false,
                });
                this.isShow = false;
                if (typeof this.callback === 'function')
                {
                    this.callback();
                }
            });
        }, delay);
    }

    componentWillUnmount() {
        this.animation && this.animation.stop()
        this.timer && clearTimeout(this.timer);
    }

    render() {
        let animation = this.state.animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [-70, 10]
        })
        let pos;
        switch (this.props.position)
        {
            case 'top':
                pos = this.props.positionValue;
                break;
            case 'center':
                pos = height / 2;
                break;
            case 'bottom':
                pos = height - this.props.positionValue;
                break;
        }

        const view = this.state.isShow ?
            <TouchableWithoutFeedback onPress={this.onPress} >
                <View
                    style={[styles.container, { top: pos }]}
                    pointerEvents="auto"
                >
                    {/* <Animated.View  style={{ transform: [{ translateY: animation }], height: 40, flex:1, width: windowWidth/2,  position: 'absolute', zIndex: 1,  backgroundColor: this.state.toastColor, justifyContent:  'center', alignItems: 'center', top: 0, left: windowWidth/4, borderRadius: 40, right: 0, bottom: 0, alignSelf: 'center' }}>
            <Text style={{ marginLeft: 10,  color: '#000',  fontSize:12, fontFamily: FONT_FAMILY_SEMIBOLD }}>
              { this.state.message }
            </Text>
          </Animated.View> */}
                    <Animated.View
                        style={[styles.content, { transform: [{ translateY: animation }] }, this.props.style]}
                    >
                        {React.isValidElement(this.state.text) ? this.state.text : <Text style={this.props.textStyle}>{this.state.text}</Text>}
                    </Animated.View>
                </View>
            </TouchableWithoutFeedback>
            : null;
        return view;
    }
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 0,
        right: 0,
        elevation: 999,
        alignItems: 'center',
        zIndex: 10000,
    },
    content: {
        backgroundColor: PRIMARY,
        borderRadius: 40,
        paddingHorizontal: 20,
        paddingVertical: 10
    },
    text: {
        color: '#000',
        fontFamily: FONT_FAMILY_SEMIBOLD

    }
});

Toast.propTypes = {
    style: ViewPropTypes.style,
    position: PropTypes.oneOf([
        'top',
        'center',
        'bottom',
    ]),
    textStyle: Text.propTypes.style,
    positionValue: PropTypes.number,
    fadeInDuration: PropTypes.number,
    fadeOutDuration: PropTypes.number,
    opacity: PropTypes.number,
    useNativeAnimation: PropTypes.bool
}

Toast.defaultProps = {
    position: 'top',
    textStyle: styles.text,
    positionValue: 70,
    fadeInDuration: 500,
    fadeOutDuration: 500,
    opacity: 1,
    useNativeAnimation: false
}