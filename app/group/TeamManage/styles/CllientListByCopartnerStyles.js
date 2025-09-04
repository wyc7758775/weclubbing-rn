import React, { Component } from 'react';
import {
    StyleSheet
} from 'react-native'
import Display from '../../../core/Display'
import util from "../../../core/util";

const wWidth = Display.w1(343)
const nameFontSize = 14
const buttonFontSize = 13
const subFontSize = 11
const mainColor = '#2E6DFF'
const subFontColor = '#A0A0A0'
const mainBackgrooundColor= 'white'

export const comStyles = StyleSheet.create({
    container: {
        flex: 1
    },
    mainWidth: {
        width: wWidth
    },
    flexColumnCenter: {
        alignContent: 'center',
        justifyContent: 'center'
    },
    flewRow: {
        flexDirection: 'row',
        alignContent: 'center'
    },
    flexSpaceBetween: {
      justifyContent: 'space-between'
    },
    subFont: {
        fontSize: util.displayFontSizeLock(subFontSize),
        color: subFontColor
    },
    flexRowWrap: {
        flex: 1, justifyContent: 'center', flexDirection: 'row', flexWrap: 'wrap'
    }
})

export const headerStyles = StyleSheet.create({
    bgWhie: {
        backgroundColor: mainBackgrooundColor
    },
    searchBox: {
        flexDirection: 'row',
        paddingTop: Display.w1(12),
        paddingBottom: Display.w1(12)
    },
    optionBox: {
        paddingBottom: Display.w1(9),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16)
    }
})

export const clientsStyles = StyleSheet.create({
    headimg: {
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(10)
    },
    headimgBox: {
        marginRight: Display.w1(8),
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(10),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },
    clientBox: {
        width: wWidth,
        paddingTop: Display.w1(20),
        paddingBottom: Display.w1(20),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16),
        marginBottom: Display.w1(8),
        borderRadius: Display.w1(10),
        marginLeft: Display.w1(10)
    },
    profileBox: {
        flex: 1
    },
    buttonBox: {
        width: Display.w1(68),
        height: Display.w1(26),        
        borderRadius: Display.w1(13),
        borderWidth: Display.w1(1),
        borderColor: 'rgba(238,238,238,1)'
    },    
    buttonFont: {
        fontSize: util.displayFontSizeLock(buttonFontSize),
        color: subFontColor,
        textAlign: 'center',
        lineHeight: Display.w1(26),
    },
    unbuttonBox: {
        width: Display.w1(68),
        height: Display.w1(26),        
        borderRadius: Display.w1(13),
        borderWidth: Display.w1(1),
        borderColor: mainColor
    },
    unbuttonFont: {
        fontSize: util.displayFontSizeLock(buttonFontSize),
        color: mainColor,
        textAlign: 'center',
        lineHeight: Display.w1(26),
    },
    activeButtonBox: {
        borderColor: mainColor
    },
    activeButtonFont: {
        color: mainColor
    },
    orderInfoBox: {
        marginTop: Display.w1(4),
        flex: 1
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(nameFontSize)
    },
    tatalPriceFont: {
        marginLeft: Display.w1(9),
        borderLeftWidth: Display.w1(1),
        borderLeftColor: 'rgba(238,238,238,1)',
        borderStyle: 'solid'
    }
})
