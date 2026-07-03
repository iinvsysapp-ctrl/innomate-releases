// import React, { Component } from "react";
// import { View, Text, StyleSheet, TouchableOpacity, Linking, Platform } from "react-native";
// import { Alexa_svg, Google_assistant_svg } from "../../commonAssets/svg/VA_svg";
// import { elementProps } from "@packages/shared";
// import { MARGIN, PADDING, width, FONT_FAMILY_SEMIBOLD } from "../../../config/theme";

// export default class SiriComponent extends Component {
// 	constructor(props) {
// 		super(props);
// 		this.state = {
// 			shortcutInfo: null,
// 		};

// 		this.assistants = [
// 			{
// 				name: "Alexa",
// 				image: Alexa_svg,
// 				link: "",
// 			},
// 			//    {
// 			//     name: "Google Assistant",
// 			//     image: Google_assistant_svg,
// 			//     link: "",
// 			//    },
// 		];
// 	}

// 	handleOpenLink = (url) => {
// 		Linking.openURL(url);
// 	};

// 	render() {
// 		return (
// 			<>
// 				<Text {...elementProps("Accounts_VA_Title")} style={styles.userSettingsText}>
// 					{Globalstrings.vaAssist}
// 				</Text>
// 				<View style={styles.buttonGroupView}>
// 					<Text
// 						{...elementProps("Accounts_ClearLogs_SubTitle")}
// 						style={styles.discriptionButtonPrimaryText}
// 					>
// 						{Globalstrings.howtouse}
// 					</Text>
// 					<View style={styles.containerIcons}>
// 						{this.assistants.map((assist, index) => {
// 							return (
// 								<TouchableOpacity
// 									{...elementProps("SiriComponent_Button")}
// 									key={index}
// 									style={styles.discriptionButtonViewStyle}
// 								>
// 									<assist.image />
// 									<View style={styles.textContainer}>
// 										<Text style={styles.name}>{assist.name}</Text>
// 									</View>
// 								</TouchableOpacity>
// 							);
// 						})}
// 					</View>
// 				</View>
// 			</>
// 		);
// 	}
// }

// const styles = StyleSheet.create({
// 	header: {
// 		fontSize: 28,
// 		fontWeight: "bold",
// 		marginBottom: 30,
// 		textAlign: "center",
// 	},
// 	userSettingsText: {
// 		color: "teal",
// 		fontFamily: FONT_FAMILY_SEMIBOLD,
// 		textAlign: "left",
// 		fontSize: 15,
// 		left: 15,
// 		marginTop: 10,
// 	},
// 	card: {
// 		flexDirection: "row",
// 		backgroundColor: "#f9f9f9",
// 		borderRadius: 12,
// 		padding: 15,
// 		alignItems: "center",
// 		marginBottom: 20,
// 		elevation: 2,
// 	},
// 	icon: {
// 		width: 50,
// 		height: 50,
// 		resizeMode: "contain",
// 		marginRight: 15,
// 	},
// 	textContainer: {
// 		flex: 1,
// 	},
// 	name: {
// 		fontSize: 18,
// 		fontWeight: "bold",
// 		fontFamily: FONT_FAMILY_SEMIBOLD,
// 		fontSize: 15,
// 		color: "white",
// 		textAlign: "center",
// 	},
// 	link: {
// 		color: "#007aff",
// 		marginTop: 5,
// 	},
// 	buttonGroupView: {
// 		//   flexDirection: "row",
// 		borderRadius: 25,
// 		backgroundColor: "#202020",
// 		margin: 2,
// 		marginTop: 10,
// 	},
// 	discriptionButtonPrimaryText: {
// 		fontFamily: FONT_FAMILY_SEMIBOLD,
// 		fontSize: 15,
// 		color: "white",
// 		marginLeft: 15,
// 		marginVertical: 5,
// 		marginTop: 20,
// 	},
// 	discriptionButtonSecondaryText: {
// 		fontFamily: FONT_FAMILY_SEMIBOLD,
// 		fontSize: 13,
// 		color: "#9A9A9B",
// 		marginLeft: 15,
// 		bottom: 7,
// 		width: width - PADDING * 4 - MARGIN * 4,
// 		marginTop: 10,
// 	},
// 	discriptionButtonViewStyle: {
// 		borderRadius: 25,
// 		paddingVertical: 15,
// 		//   margin: 0,
// 		color: "grey",
// 		marginRight: 5,
// 	},
// 	containerIcons: {
// 		flexDirection: "row",
// 	},
// });

// /**
// Next level of work==========>
//        */
// // import React, { Component } from "react";
// // import { StyleSheet, Text, ScrollView, Button, SafeAreaView, View, Alert } from "react-native";
// // import {
// //  donateShortcut,
// //  suggestShortcuts,
// //  clearAllShortcuts,
// //  clearShortcutsWithIdentifiers,
// //  presentShortcut,
// //  getShortcuts,
// //  addShortcutListener,
// //  getInitialShortcut,
// //  AddToSiriButton,
// //  SiriButtonStyles,
// // } from "react-native-siri-shortcut";

// // const opts1 = {
// //  activityType: "com.github.gustash.SiriShortcutsModuleExample.sayHello",
// //  title: "Say Hi",
// //  userInfo: {
// //   foo: 1,
// //   bar: "baz",
// //   baz: 34.5,
// //  },
// //  requiredUserInfoKeys: ["foo", "bar", "baz"],
// //  keywords: ["kek", "foo", "bar"],
// //  persistentIdentifier: "com.github.gustash.SiriShortcutsModuleExample.sayHello",
// //  isEligibleForSearch: true,
// //  isEligibleForPrediction: true,
// //  suggestedInvocationPhrase: "Say something",
// //  needsSave: true,
// // };

// // const opts2 = {
// //  activityType: "com.github.gustash.SiriShortcutsModuleExample.somethingElse",
// //  title: "Something Else",
// //  persistentIdentifier: "some.persistent.identifier",
// //  isEligibleForSearch: true,
// //  isEligibleForPrediction: true,
// //  suggestedInvocationPhrase: "What's up?",
// //  description: "Just a random description",
// // };

// // export default class SiriComponent extends Component {
// //  constructor(props) {
// //   super(props);
// //   this.listener = null;
// //   this.state = {
// //    shortcutInfo: null,
// //    shortcutActivityType: null,
// //    addToSiriStyle: SiriButtonStyles.blackOutline,
// //    shortcuts: [],
// //   };
// //  }

// //  componentDidMount() {
// //   this.handleInitialShortcut();
// //   this.listener = addShortcutListener(this.handleSiriShortcut.bind(this));
// //   suggestShortcuts([opts1, opts2]);
// //   this.updateShortcutList();
// //  }

// //  componentWillUnmount() {
// //   if (this.listener) {
// //    this.listener.remove();
// //   }
// //  }

// //  async handleInitialShortcut() {
// //   const initialShortcut = await getInitialShortcut();
// //   if (!initialShortcut) return;
// //   this.handleSiriShortcut(initialShortcut);
// //  }

// //  handleSiriShortcut({ userInfo, activityType }) {
// //   this.setState({
// //    shortcutInfo: userInfo,
// //    shortcutActivityType: activityType,
// //   });
// //  }

// //  setupShortcut1() {
// //   donateShortcut(opts1);
// //  }

// //  setupShortcut2() {
// //   donateShortcut(opts2);
// //  }

// //  async clearShortcut1() {
// //   try {
// //    await clearShortcutsWithIdentifiers([
// //     "com.github.gustash.SiriShortcutsModuleExample.sayHello",
// //    ]);
// //    Alert.alert("Cleared Shortcut 1");
// //   } catch (e) {
// //    Alert.alert("You're not running iOS 12!");
// //   }
// //  }

// //  async clearShortcut2() {
// //   try {
// //    await clearShortcutsWithIdentifiers(["some.persistent.identifier"]);
// //    Alert.alert("Cleared Shortcut 2");
// //   } catch (e) {
// //    Alert.alert("You're not running iOS 12!");
// //   }
// //  }

// //  async updateShortcutList() {
// //   try {
// //    const shortcuts = await getShortcuts();
// //    this.setState({ shortcuts });
// //   } catch (e) {
// //    Alert.alert("You're not running iOS 12!");
// //   }
// //  }

// //  async clearBothShortcuts() {
// //   try {
// //    await clearShortcutsWithIdentifiers([
// //     "com.github.gustash.SiriShortcutsModuleExample.sayHello",
// //     "some.persistent.identifier",
// //    ]);
// //    Alert.alert("Cleared Both Shortcuts");
// //   } catch (e) {
// //    Alert.alert("You're not running iOS 12!");
// //   }
// //  }

// //  async clearShortcuts() {
// //   try {
// //    await clearAllShortcuts();
// //    Alert.alert("Deleted all the shortcuts");
// //   } catch (e) {
// //    Alert.alert("You're not running iOS 12!");
// //   }
// //  }

// //  swapSiriButtonTheme() {
// //   const { addToSiriStyle } = this.state;
// //   const styles = Object.values(SiriButtonStyles);
// //   const index = styles.findIndex((style) => style === addToSiriStyle);
// //   if (index === styles.length - 1) {
// //    this.setState({ addToSiriStyle: styles[0] });
// //   } else {
// //    this.setState({ addToSiriStyle: styles[index + 1] });
// //   }
// //  }

// //  render() {
// //   const { shortcutInfo, shortcutActivityType, addToSiriStyle, shortcuts } = this.state;

// //   return (
// //    <SafeAreaView style={styles.container}>
// //     <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
// //      <Text>Shortcut Activity Type: {shortcutActivityType || "None"}</Text>
// //      <Text>
// //       Shortcut Info: {shortcutInfo ? JSON.stringify(shortcutInfo) : "No shortcut data."}
// //      </Text>
// //      <Button title="Create Shortcut 1" onPress={() => this.setupShortcut1()} />
// //      <Button title="Create Shortcut 2" onPress={() => this.setupShortcut2()} />
// //      <Button title="Clear Shortcut 1" onPress={() => this.clearShortcut1()} />
// //      <Button title="Clear Shortcut 2" onPress={() => this.clearShortcut2()} />
// //      <Button title="Clear Both Shortcuts" onPress={() => this.clearBothShortcuts()} />
// //      <Button title="Delete All Shortcuts" onPress={() => this.clearShortcuts()} />
// //      <Button title="Update list of shortcuts" onPress={() => this.updateShortcutList()} />
// //      <AddToSiriButton
// //       buttonStyle={addToSiriStyle}
// //       onPress={() => {
// //        presentShortcut(opts1, ({ status }) => {

// //        });
// //       }}
// //       shortcut={opts1}
// //      />
// //      <Button title="Swap Siri Button Theme" onPress={() => this.swapSiriButtonTheme()} />
// //      {shortcuts.length ? (
// //       shortcuts.map(({ identifier, phrase, options }, i) => (
// //        <View key={identifier}>
// //         <Text>Shortcut {i + 1}:</Text>
// //         <Text>Identifier - {identifier}</Text>
// //         <Text>Phrase - {phrase}</Text>
// //         <Text>Options - {JSON.stringify(options)}</Text>
// //        </View>
// //       ))
// //      ) : (
// //       <Text>No Shortcuts yet</Text>
// //      )}
// //     </ScrollView>
// //    </SafeAreaView>
// //   );
// //  }
// // }

// // const styles = StyleSheet.create({
// //  container: {
// //   flex: 1,
// //   backgroundColor: "#F5FCFF",
// //  },
// //  contentContainer: {
// //   justifyContent: "center",
// //   alignItems: "center",
// //  },
// // });
