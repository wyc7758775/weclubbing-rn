import React, { Component } from 'react';
import {
    StyleSheet, Dimensions
} from 'react-native'
const { height, width } = Dimensions.get('window')

import Display from "../../../core/Display"
import util from "../../../core/util";

const mainFontColor = '#37424D'
export const pageStyles = StyleSheet.create({
    flexRow: {
        flexDirection: 'row'
    },
    flexSpaceCenter: {
        alignItems: 'center',
        justifyContent: 'space-around'
    },
    flexCenter: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    buttonContainer: {
        height: Display.w1(68),
        backgroundColor: 'rgba(250, 250, 250, 0.6)',
        position: 'absolute',
        bottom: 0,
        left: 0,
        zIndex: 999,
        width: width,
        paddingHorizontal: Display.w1(16)
    },
    buttonBox: {
        backgroundColor: global_mainColor.mainColor,
        height: Display.w1(44),
        borderRadius: Display.w1(22),
        width: Display.w1(160)
    },
    buttonFont: {
        fontSize: util.displayFontSizeLock(14),
        color: 'white'
    },
    bgColorBlue: {
        backgroundColor: global_mainColor.mainColor
    },
    paddingBottom66: {
        height: Display.w1(70)
    },
    titleFont: {
        fontSize: util.displayFontSizeLock(14),
        color: mainFontColor,
        height: Display.w1(36),
        lineHeight: Display.w1(36),
    },
    goodFont: {
        fontSize: util.displayFontSizeLock(12),
        color: mainFontColor,
        marginTop: Display.w1(8)
    },
    cancleBox: {
        borderTopWidth: Display.w1(5),
        borderTopColor: '#eeeeee',
        borderStyle: 'solid'
    },
    cancleFont: {
        fontSize: util.displayFontSizeLock(16),
        color: '#A0A0A0',
        marginTop: Display.w1(8),
        height: Display.w1(48),
        lineHeight: Display.w1(48)
    },
    imgBox: {
        width: Display.w1(32),
        height: Display.w1(32),
        borderRadius: Display.w1(8),
        backgroundColor: 'rgba(240, 240, 240, 0.5)'
    },
    switchBox:  {
        width: Display.w1(330),
        bottom: Display.w1(20),
        backgroundColor: "#ffffff",
        borderRadius: Display.w1(12)
    },
    goodTypeBox: {
        height: Display.w1(100)
    },
    // 已发布、已下架、未发布
    typeContainer: {
        marginTop: Display.w1(6),
        marginBottom: Display.w1(22),
        alignItems: 'center'
    },
    typeBox: {
        marginRight: Display.w1(20)
    },
    typeNameDefaultFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#808080'
    },
    typeNameActiveFont: {
        fontSize: util.displayFontSizeLock(16),
        color: '#37424D'
    }
})

