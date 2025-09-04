import React, { Component } from 'react';
import {
    StyleSheet
} from 'react-native'
import Display from '../../../core/Display'

const wWidth = Display.w1(343)
const nameFontSize = 14
const buttonFontSize = 13
const subFontSize = 11
const mainColor = global_mainColor.mainColor
const subFontColor = '#A0A0A0'
const mainBackgrooundColor= 'white'

export const comStyles = StyleSheet.create({
    flexContainer: {
        flex: 1
    },
    flexRow: {
        flexDirection: 'row'
    },
    flexColumn: {
        flexDirection: 'column'
    },
    flexCenter: {
        justifyContent: 'center',
        alignContent: 'center',
    },
    flexJustifyCenter: {
        justifyContent: 'center'
    },
    flexSpaceBetween: {
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    nameFont: {
        fontSize: nameFontSize
    },
    subFontBox: {
        backgroundColor: '#F5F5F5',
        borderRadius: Display.w1(10),
        height: Display.w1(20),
        paddingLeft: Display.w1(5),
        paddingRight: Display.w1(5)
    },
    iconBox: {
        width: Display.w1(12),
        height: Display.w1(12)
    },
    subFont: {
        fontSize: subFontSize,
        color: subFontColor
    },
    mainFontColor: {
        color: mainColor
    },
    mainBorderRadius: {
        borderWidth: Display.w1(1),
        borderColor: mainColor,
        borderStyle: 'solid'
    },
    mainWidthPadding: {
        paddingTop: Display.w1(16),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16),
        paddingBottom: Display.w1(16)
    },
    headimg: {
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(10)
    },
    borderRight: {
        borderRightWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: 'rgba(200, 200, 200, 0.4)'
    }
    
})

export const detailStyle = StyleSheet.create({
    headImgBox: {
        width: Display.w1(72),
        height: Display.w1(72),
        borderRadius: Display.w1(36)
    },
    clientInfoCard: {
        backgroundColor: mainBackgrooundColor,
        paddingTop: Display.w1(16),
        paddingBottom: Display.w1(16),
        borderRadius: Display.w1(12)
    },
    nameFontBox: {
        paddingTop: Display.w1(8),
        paddingBottom: Display.w1(8)
    },
    nameFont: {
        fontSize: Display.w1(18)
    },
    clientItemBox: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16)
    },
    copertnerBox: {
        backgroundColor: mainBackgrooundColor
    },
    BottomCard: {
        marginTop: Display.w1(12),
        borderRadius: Display.w1(12),
        overflow: 'hidden'
    },
    
})