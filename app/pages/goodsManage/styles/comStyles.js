import React, { Component } from 'react';
import {
    StyleSheet, Dimensions
} from 'react-native'
const { height, width } = Dimensions.get('window')

import Display from "../../../core/Display"
import util from "../../../core/util";

const mainFontColor = '#37424D'

export const comStyles = StyleSheet.create({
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
    positionRelate: {
        position: 'relative'
    },
    positionAb: {
      position: 'absolute'
    },
    // 已发布、已下架、未发布
    typeContainer: {
        marginTop: Display.w1(6),
        alignItems: 'center',
        marginBottom: Display.w1(4),
    },
    typeBox: {
        // marginRight: Display.w1(20),
        height: Display.w1(36),
        minWidth: Display.w1(72),
    },
    typeNameDefaultFont: {
        marginTop: Display.w1(5),
        fontSize: util.displayFontSizeLock(14),
        color: '#808080'
    },
    typeNameActiveFont: {
        marginTop: Display.w1(5),
        fontSize: util.displayFontSizeLock(16),
        fontWeight: '600',
        color: '#37424D'
    },
    awaitRelateNumBox: {
        right: Display.w1(20),
        top: Display.w1(0),
        backgroundColor: '#FF3B30',
        width: Display.w1(12),
        // backgroundColor: 'green',
        height: Display.w1(12),
        borderRadius: Display.w1(6)
    },
    awaitRelateNumFont: {fontSize: util.displayFontSizeLock(10), color: 'white', textAlign: 'center', lineHeight: Display.w1(12)}
})
