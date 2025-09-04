import {
    Image,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import Display from "../../../core/Display";
import util from "../../../core/util";
import React from "react";

const QuickReplyItem = ({ data, del, send}) => {
    const content = data.content || ``

    return (
        <View
            activeOpacity={0.8}
            style={[curStyles.box, { backgroundColor: data.isChange ? 'rgba(46,109,255,0.08)' : '#f8f8f8' }]}>

            <View style={[styles.line,{width: '100%'}]}>
                <View style={[styles.line, styles.between, { minHeight: Display.w1(80), flexWrap: 'wrap'}]}>
                    <TextView style={[curStyles.contentBox, {
                        width: Display.w1(260),
                        color: '#27292B',
                        fontWeight:'500',
                    }]}>
                        {content}
                    </TextView>
                </View>
                <View style={styles.flex}/>
                <View>
                    <TouchableOpacity style={{height: Display.w1(40)}} onPress={() => del(data)}>
                        <TextView style={[curStyles.deleFont,{marginTop: 6}]}>删除</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.right,{height: Display.w1(40)}]} onPress={() => send(data)}>
                        <TextView style={[curStyles.deleFont]}>发送</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    )
}

export default QuickReplyItem;

const curStyles = StyleSheet.create({
    box: {
        width: Display.w1(327),
        borderRadius: Display.w1(12),
        paddingHorizontal: Display.w1(10),
        paddingVertical: Display.w1(10),
    },
    contentBox: {
        width: Display.w1(280),
        fontSize: util.displayFontSize(14),
        lineHeight: util.displayFontSize(24),
    },
    touchCell: {
        width: Display.w1(18),
        height: Display.w1(18),
        borderRadius: Display.w1(9),
        backgroundColor: '#fff',
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: '#858c96'
    },
    deleBox: {
        flex: 1,
    },
    deleFont: {
        fontSize: util.displayFontSize(12),
        color: '#858C96'
    },
    btnBox: {
        paddingVertical: Display.w1(8),
        paddingLeft: Display.w1(8)
    },
    tipBox: {
        borderRadius: Display.w1(12),
        paddingHorizontal: Display.w1(4),
        // paddingVertical: Display.w1(4),
        height: util.displayFontSize(20),
        borderWidth: 1,
        borderColor: global_mainColor.mainColor
    },
    defaultBox: {
        borderRadius: Display.w1(12),
        paddingHorizontal: Display.w1(4),
        height: util.displayFontSize(20),
        borderWidth: 1,
        borderColor: 'grey'
    },
    tipFont: {
        color: global_mainColor.mainColor,
        fontSize: util.displayFontSize(11),
    }
})
