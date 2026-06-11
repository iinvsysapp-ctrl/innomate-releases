import { elementProps } from "@packages/shared";
import React, { Component } from "react";
import Svg, { Path, Text, Defs, LinearGradient, Stop, G, Rect } from "react-native-svg";
class PairedGeyserImg extends Component {
	constructor(props) {
		super(props);
		this.state = {
			onColour:
				this.props?.status != undefined && this.props?.status == true
					? ["#8FFF00", "#8FFF00", "#8FFF00"]
					: ["#FF0505", "#FF0505", "#FF0505"],
			connected: this.props.connection,
			// temp : this.props.temp,
			name: this.props.name,
		};
	}
	componentDidUpdate(prevProps) {
		if (this.props !== prevProps) {
			this.setState({
				onColour:
					this.props?.status != undefined && this.props?.status == true
						? ["#8FFF00", "#8FFF00", "#8FFF00"]
						: ["#FF0505", "#FF0505", "#FF0505"],
				name: this.props.name,
			});
		}
	}

	render() {
		return (
			<Svg
				opacity={this.props.connection ? 1 : 0.5}
				color={"red"}
				width={this.props.selected ? 110 : 95}
				height={this.props.selected ? 85 : 80}
				viewBox="0 -80 360 265"
				fill={this.props.selected ? "#fff" : "#888a89"}
				xmlns="http://www.w3.org/2000/svg"
				// // {...this.props.elemID}
				// {...elementProps(`PairedGeyserImg_panel${1}`)}
				{...(this.props.selected ? this.props.elemID : {})}
			>
				<G filter="url(#filter0_d_2624_53)">
					<Path
						d="M323.215 4H9.108C6.67 4 4.586 5.747 4.233 8.158 1.366 27.75-1.271 65.16 4.132 95.988c.41 2.344 2.467 4.015 4.845 4.015h312.316c2.153 0 4.073-1.367 4.612-3.45 4.973-19.254 7.097-62.31 2.093-88.684C327.565 5.586 325.539 4 323.215 4z"
						fill="url(#paint0_linear_2624_53)"
					/>
					<Path
						d="M323.215 4H9.108C6.67 4 4.586 5.747 4.233 8.158 1.366 27.75-1.271 65.16 4.132 95.988c.41 2.344 2.467 4.015 4.845 4.015h312.316c2.153 0 4.073-1.367 4.612-3.45 4.973-19.254 7.097-62.31 2.093-88.684C327.565 5.586 325.539 4 323.215 4z"
						fill="url(#paint1_linear_2624_53)"
					/>
					<Path
						d="M323.215 4H9.108C6.67 4 4.586 5.747 4.233 8.158 1.366 27.75-1.271 65.16 4.132 95.988c.41 2.344 2.467 4.015 4.845 4.015h312.316c2.153 0 4.073-1.367 4.612-3.45 4.973-19.254 7.097-62.31 2.093-88.684C327.565 5.586 325.539 4 323.215 4z"
						stroke="#CBCBCB"
					/>
				</G>
				<Path
					d="M1.656 66.3C.762 51.286.437 29.82 2.963 13.114 3.781 7.7 8.6 4 14.074 4h303.452c5.694 0 10.613 4 11.363 9.645 2.21 16.643 3.286 40.905.54 55.818-.877 4.762-5.278 7.682-10.121 7.682H13.37c-6.174 0-11.347-4.682-11.714-10.845z"
					stroke="#CBCBCB"
				/>
				<Path
					d="M313.693 77.144H19.285c0 14.392 3.663 22.011 3.663 22.011l287.082.847c1.831 0 3.663-4.572 3.663-22.858z"
					fill="#888"
					stroke="#CBCBCB"
				/>
				<G filter="url(#filter1_d_2624_53)">
					<Rect
						x={28.4282}
						y={80.0027}
						width={274.293}
						height={12.8575}
						rx={2}
						fill="url(#paint2_linear_2624_53)"
					/>
				</G>
				<G filter="url(#filter2_i_2624_53)">
					<Path
						d="M24.527 88.863a2 2 0 011.98-1.718h278.136c.995 0 1.839.732 1.98 1.718l1.259 8.858a2 2 0 01-1.98 2.281H25.247a2 2 0 01-1.98-2.281l1.26-8.858z"
						fill="url(#paint3_linear_2624_53)"
					/>
				</G>
				<G fill="#C4C4C4" stroke="#CBCBCB">
					<Path d="M103.403 93.575v5h2.286V86.432h-.458c-.304 1.428-1.097 4.857-1.828 7.143zM107.567 91.946c.228-.731.646-.366 1.108-.736.656-.524.227-1.553-.435-2.07a2.019 2.019 0 01-.773-1.482l-.409-7.656v11.89c0 .14.114.253.253.253a.275.275 0 00.256-.2z" />
				</G>
				<G fill="#C4C4C4" stroke="#CBCBCB">
					<Path d="M192.09 93.575v5h2.286V86.432h-.457c-.305 1.428-1.097 4.857-1.829 7.143zM196.258 91.946c.228-.731.646-.366 1.108-.736.656-.524.227-1.553-.435-2.07a2.019 2.019 0 01-.773-1.482l-.409-7.656v11.89c0 .14.114.253.253.253.119 0 .22-.085.256-.2z" />
				</G>
				<G fill="#C4C4C4" stroke="#CBCBCB">
					<Path d="M299.979 92.144v5h2.285V85h-.457c-.305 1.428-1.097 4.857-1.828 7.143zM304.147 90.516c.228-.73.646-.366 1.108-.735.656-.525.226-1.554-.435-2.071a2.02 2.02 0 01-.774-1.481l-.408-7.657v11.89c0 .14.113.254.253.254.119 0 .22-.086.256-.2z" />
				</G>
				<G fill="#C4C4C4" stroke="#CBCBCB">
					<Path d="M25.686 92.144v5h2.286V85.002h-.457c-.305 1.43-1.097 4.858-1.829 7.143zM29.851 90.517c.228-.731.646-.366 1.109-.736.656-.524.226-1.553-.436-2.07a2.019 2.019 0 01-.773-1.482l-.408-7.656v11.89c0 .14.113.253.252.253.12 0 .22-.085.256-.2z" />
				</G>
				<Path
					d="M313.692 78.059H19.285c0 14.392 3.663 22.011 3.663 22.011l287.081-.068c1.832 0 3.663-3.657 3.663-21.943z"
					fill="url(#paint4_linear_2624_53)"
				/>

				<Path
					d="M162.272 34.746L138 16l42.548 14.713-12.487 11.319L193 67l-41.965-22.068 11.237-10.186z"
					fill={this.state.onColour[0]}
				/>
				<Text
					fill="#000"
					xmlSpace="preserve"
					style={{
						whiteSpace: "pre",
					}}
					fontFamily="Ticking Timebomb BB"
					fontSize={14}
					letterSpacing="0em"
				></Text>
				<Defs>
					<LinearGradient
						id="paint0_linear_2624_53"
						x1={165.928}
						y1={4}
						x2={165.928}
						y2={100.003}
						gradientUnits="userSpaceOnUse"
					>
						<Stop stopColor="#E0E0E0" />
						<Stop offset={0.125} stopColor="#D6D6D6" stopOpacity={0.875} />
						<Stop offset={0.258245} stopColor="#E2E2E2" />
						<Stop offset={0.414265} stopColor="#E3E3E3" />
						<Stop offset={0.538006} stopColor="#E3E3E3" />
						<Stop offset={0.629466} stopColor="#E3E3E3" />
						<Stop offset={0.708333} stopColor="#E7E7E7" />
						<Stop offset={0.791667} stopColor="#E8E8E8" />
						<Stop offset={0.880208} stopColor="#D0D0D0" />
						<Stop offset={0.90625} stopColor="#CFCFCF" />
						<Stop offset={0.947917} stopColor="#C9C9C9" />
						<Stop offset={0.979167} stopColor="silver" />
					</LinearGradient>
					<LinearGradient
						id="paint1_linear_2624_53"
						x1={28.4293}
						y1={4}
						x2={28.4293}
						y2={100.003}
						gradientUnits="userSpaceOnUse"
					>
						<Stop stopColor="#C7C7C7" />
						<Stop offset={0.130208} stopColor="#E2E2E2" />
						<Stop offset={0.244792} stopColor="#EDEDED" />
						<Stop offset={0.375} stopColor="#F4F4F4" />
						<Stop offset={0.510417} stopColor="#F7F7F7" />
						<Stop offset={0.630557} stopColor="#F6F6F6" />
						<Stop offset={0.765057} stopColor="#F7F7F7" />
						<Stop offset={0.883418} stopColor="#CACACA" />
					</LinearGradient>
					<LinearGradient
						id="paint2_linear_2624_53"
						x1={165.575}
						y1={80.0027}
						x2={165.575}
						y2={92.8602}
						gradientUnits="userSpaceOnUse"
					>
						<Stop stopColor="#CECCCC" />
						<Stop offset={0.130208} stopColor="#C6C5C5" />
						<Stop offset={0.307292} stopColor="#B7B7B7" />
						<Stop offset={0.494792} stopColor="#AEAEAE" />
						<Stop offset={0.697917} stopColor="#9A9A9A" />
						<Stop offset={0.885417} stopColor="#828282" />
					</LinearGradient>
					<LinearGradient
						id="paint3_linear_2624_53"
						x1={165.575}
						y1={87.1448}
						x2={165.575}
						y2={100.002}
						gradientUnits="userSpaceOnUse"
					>
						<Stop stopColor="#CECCCC" />
						<Stop offset={0.130208} stopColor="#C6C5C5" />
						<Stop offset={0.307292} stopColor="#B7B7B7" />
						<Stop offset={0.494792} stopColor="#AEAEAE" />
						<Stop offset={0.697917} stopColor="#9A9A9A" />
						<Stop offset={0.885417} stopColor="#828282" />
						<Stop offset={0.994792} stopColor="#868383" />
					</LinearGradient>
					<LinearGradient
						id="paint4_linear_2624_53"
						x1={166.488}
						y1={78.0588}
						x2={166.488}
						y2={100.917}
						gradientUnits="userSpaceOnUse"
					>
						<Stop stopColor="#F6F6F6" />
						<Stop offset={0.333333} stopColor="#D6D6D6" stopOpacity={0} />
						<Stop offset={0.651042} stopColor="#CBCBCB" />
						<Stop offset={0.979167} stopColor="#CBCBCB" />
					</LinearGradient>
				</Defs>
			</Svg>
		);
	}
}

export default PairedGeyserImg;
