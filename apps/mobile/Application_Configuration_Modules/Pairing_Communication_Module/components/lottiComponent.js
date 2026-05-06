import React from "react";
import { View } from "react-native";
import { height, width } from "../../../config/theme";
import LottieView from "lottie-react-native";
import { elementProps } from "@packages/shared";

class LottiComponent extends React.Component {
	constructor(props) {
		super(props);
		this.state = {
			index: "",
		};
	}
	componentDidMount() {}
	componentDidUpdate(state) {}
	changeIndex = (ind) => {
		this.setState({ index: ind });
	};
	render() {
		return (
			<View
          {...elementProps("lottiComponent_Container")}
				style={{
					// backgroundColor:"rgba(52, 52, 52, 0.1)",
					height: height * 0.45,
					width: width * 0.65,
				}}
			>
				{this.props.animation && this.state.index !== "" ? (
					<LottieView
						style={
							{
								// height:height * 0.35, width: width * 0.55,
								// backgroundColor:"red"
							}
						}
						source={this.props.source[this.props.keys[this.state.index]]}
						autoPlay={true}
						colorFilters={this.props.colorFilters[this.props.keys[this.state.index]]}
					/>
				) : null}
			</View>
		);
	}
}

export default LottiComponent;
