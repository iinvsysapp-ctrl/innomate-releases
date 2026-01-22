// import React, { Component } from 'react';
// import {
//   Text,
//   Dimensions,
//   Animated,
// } from 'react-native';
// import { PRIMARY, SECONDARY } from './theme';

// let windowWidth = Dimensions.get('window').width
// let windowHeight = Dimensions.get('window').height

// class Toast extends Component {

//   constructor(props) {
//     super(props)
//     this.animatedValue = new Animated.Value(0)
//     this.animatedXValue = new Animated.Value(-windowWidth)
//     this.state = {
//       show: this.props.show,
//       modalShown: false,
//       message: this.props.message,
//       type: this.props.type,
//     }
//   }
//   componentDidUpdate(prevProps) {

//     if (this.state.show)
//       this.callToast(this.state.message, this.state.type)
//     else
//       this.closeToast()
//   }
//   // componentDidMount(){
//
//   //     if(this.state.show)
//   //     this.callToast(this.state.message, this.state.type)
//   //     else
//   //     this.closeToast()
//   // }

//   callToast(message, type) {

//     if (this.state.modalShown) return
//     this.setToastType(message, type)
//     this.setState({ modalShown: true })
//     Animated.timing(
//       this.animatedValue,
//       {
//         delay: 0,
//         toValue: 1,
//         duration: 350,
//         useNativeDriver: true,
//       }).start(this.props.setShow(false))
//   }

//   closeToast() {
//     setTimeout(() => {
//       this.setState({ modalShown: false })
//       Animated.timing(
//         this.animatedValue,
//         {
//           delay: 0,
//           toValue: 0,
//           duration: 350,
//           useNativeDriver: true,
//         }).start()
//     }, 2000)
//   }

//   setToastType(message = 'Success!', type = 'success') {
//     let color
//     if (type == 'error') color = SECONDARY
//     if (type == 'primary') color = PRIMARY
//     if (type == 'warning') color = '#ec971f'
//     if (type == 'success') color = 'green'
//     this.setState({ toastColor: color, message: message })
//   }

//   render() {

//     let animation = this.animatedValue.interpolate({
//       inputRange: [0, .3, 1],
//       outputRange: [-70, -10, 40]
//     })

//     return (

//       <Animated.View style={{ transform: [{ translateY: animation }], height: 40, flex: 1, width: windowWidth / 2, position: 'absolute', zIndex: 1, backgroundColor: this.state.toastColor, justifyContent: 'center', alignItems: 'center', top: 0, left: windowWidth / 4, borderRadius: 40, right: 0, bottom: 0, alignSelf: 'center' }}>
//         <Text style={{ marginLeft: 10, color: '#000', fontSize: 12, fontFamily: 'ApercuPro-Medium' }}>
//           {this.state.message}
//         </Text>
//       </Animated.View>

//     );
//   }
// }

// export default Toast;
