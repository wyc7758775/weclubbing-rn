import React from 'react';
import {
    StyleSheet, Dimensions
} from 'react-native'


import Display from "../../../core/Display"
import util from "../../../core/util";

const mainFontColor = '#37424D'
const mainColor = '#5ABDFF'

const pageStyles = StyleSheet.create({
    deLine: {height: Display.w1(10), backgroundColor: "#f4f4f4"},
    tagBox: {height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15)},
    buttonCard: {
        flex: 1,
        flexDirection: 'row'
    },
    buttonBox: {
        // width: Display.w1(345),
        height: Display.w1(44),
        borderRadius: Display.w1(22),
        marginTop: Display.w1(35),
        marginBottom: Display.w1(20),
        marginLeft: Display.w1(10),
        marginRight: Display.w1(10)
    },
    relateButtonBox: {
        backgroundColor: mainColor,
        flex: 2
    },
    draftButtonBox: {
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: mainColor,
        flex: 1.5
    },
    relateButtonFont: {fontSize: util.displayFontSizeLock(16), color: '#ffffff', fontWeight: '600'},
    draftButtonFont: {
        fontSize: util.displayFontSizeLock(16), color: mainColor, fontWeight: '600'
    },

    skuCard: {
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: Display.w1(12)
    },
    skuInpBox: {
        height: Display.w1(55),
        justifyContent: 'center',
        marginBottom: Display.w1(5),
    },
    // 失败的收益的样式，TODO：如果样文本自动扩充View的宽度
    earningsBox: {
        height: Display.w1(15),
        // borderRadius: Display.w1(10),
        // backgroundColor: '#F6F6F6',
        marginTop: Display.w1(2),
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center'
    },
    earningsFontBox: {
        height: Display.w1(15),
        backgroundColor: 'green',
        position: 'relative',
        borderRadius: Display.w1(7.5),
    },
    earningsFont: {
        color: mainColor,
        fontSize: util.displayFontSizeLock(11),
        height: Display.w1(15),
        textAlign: 'center',
        lineHeight: Display.w1(15),
        position: 'absolute'
    },
    blankLine: {
        flexDirection: 'row',
        width: Display.w1(160),
        height: Display.w1(14),
        justifyContent: 'center',
        alignItems: 'center'
    },
    incomeBox: {
        backgroundColor: '#F4FAFF',
        height: Display.w1(14),
        borderRadius: Display.w1(7),
        marginTop: Display.w1(5),
        minWidth: Display.w1(60),
        paddingHorizontal: Display.w1(3)
    },
    incomeFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#5ABDFF',
        textAlign: 'center'
    },
    universalRebateBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Display.w1(10),
        borderWidth: Display.w1(1),
        borderStyle: 'solid',
        borderRadius: Display.w1(3),
        borderColor: '#eeeeee',
        padding: Display.w1(10),
        width: Display.w1(353)
    },
    universalRebateSubFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#5ABDFF',
        marginTop: Display.w1(8)
    },
    universalRebateFontValue: {
        width: Display.w1(120),
        height: Display.w1(40),
        fontSize: util.displayFontSizeLock(14),
        color: '#323232',
        textAlign: 'right'
    }
})
export default pageStyles
