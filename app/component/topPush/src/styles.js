import {StyleSheet} from 'react-native'
import Display from '../../../core/Display';

const pushStyles = StyleSheet.create({
    container:{
        width:Display.w1(367),
        paddingTop:Display.w1(13),
        paddingRight:Display.w1(13),
        paddingLeft:Display.w1(13),
        paddingBottom:Display.w1(15),
        margin:Display.w1(4),
        backgroundColor:'#ffffff',
        borderRadius:12,
        shadowColor: "rgba(0, 0, 0, 0.16)",
        shadowOffset: {
            width: 1,
            height: 2
        },
        shadowRadius: 2,
        shadowOpacity: 1,
        elevation:5,

    },
    containerMultiple:{
        position:'absolute',
        width:Display.w1(355),
        paddingTop:Display.w1(12),
        paddingRight:Display.w1(13),
        paddingLeft:Display.w1(13),
        paddingBottom:Display.w1(12),
        marginTop:Display.w1(-18),
        marginBottom:Display.w1(4),
        marginLeft:Display.w1(10),
        backgroundColor: "#f6f6f6",
        bottom:0,
        borderRadius:14,
        shadowColor: "rgba(0, 0, 0, 0.16)",
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 2,
        shadowOpacity: 1,
        elevation:5,

    },

    rowMidStyle:{
        flexDirection:'row',
        alignItems:'center',
    },

    centerStyle:{
        alignItems:'center',
        justifyContent:'center',
    }

})

export default pushStyles;