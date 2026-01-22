import { debounce } from "lodash";
import React, { Component } from "react";
import { TouchableOpacity, View, Pressable } from "react-native";
import { elementProps } from "../helper/elementid";

export default class DebounceButton extends Component {
  constructor(props) {
    super(props);
    this.state = {
      disableState: false,
      timer: 0,
    };
  }
  onPressCallBack = () => {
    
    this.setState({ disableState: true });
    this.props.onPress();
    // this.setState({timeout:setTimeout(() => {
    //   

    //   this.setState({disableState: false})
    // }, 1000)})
    setTimeout((e) => {
      
      this.setState({ disableState: false });
    }, 1000);
  };
  componentWillUnmount = () => {
    
  };
  render() {
    return (
      <TouchableOpacity {...elementProps("Debounce_button")}
        disabled={this.state.disableState}
        {...this.props}
        onPress={this.onPressCallBack}
      ></TouchableOpacity>
    );
  }
}
