import { StyleSheet } from 'react-native';
import { FONT_LARGE, FONT_FAMILY_SEMIBOLD } from './config/theme';
export default rootStyles = StyleSheet.create({
    ButtonText : {
        fontFamily : FONT_FAMILY_SEMIBOLD,
        fontSize : FONT_LARGE,
        color: 'rgba(254,17,17,0.71)'
    },
    IconsCardRow: {
        flexDirection:'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
            // justifyContent: 'center',
            // flexDirection: 'row',
            // flexWrap: 'wrap',
            // alignItems: 'center',
            // width: '100%',
        // borderTopColor : 'rgba(0,0,0,0.06)',
        // bottom:30
        // marginVertical:30
    },
    IconCard : {
        borderBottomColor : 'rgba(0,0,0,0.06)',
        borderBottomWidth : 1,
        height: '100%', 
        flex: 1,
        justifyContent: 'center', 
        alignItems:'center', 
        borderRightWidth: 1, 
        borderRightColor : 'rgba(0,0,0,0.06)'
    },
    IconCardNoBorder : {
        // borderBottomColor : 'rgba(0,0,0,0.06)',
        // borderBottomWidth : 1,
        // // paddingBottom: 20,
        
        // // flex: 1,
        // marginHorizontal: 40,
        // justifyContent: 'center', 
        // alignItems:'center', 
       }
})