import React, { Component } from 'react';
import {
    StyleSheet
} from 'react-native'
import Display from '../../../core/Display'
import util from "../../../core/util";

const wWidth = Display.w1(343)

export const releatJosStyles = StyleSheet.create({
    releaseBox: {
        marginTop:Display.w1(10),marginBottom:Display.w1(10),marginLeft:Display.w1(15),marginRight:Display.w1(15)
    },
    releaseImg: {
        width:Display.w1(345),height:Display.w1(80)
    },
    releaseText: {
        top:Display.w1(15), left: Display.w1(156)
    },
    releaseFontBox: {
        borderRadius:Display.w1(12),
        width:Display.w1(76),
        backgroundColor:"#ffffff",
        height: Display.w1(24),
        // paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(4),
        marginTop: Display.w1(10)
    },
    releaseFontBoxBig: {
        borderRadius:Display.w1(12),
        width:Display.w1(88),
        backgroundColor:"#ffffff",
        height: Display.w1(28),
        // paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(4),
        marginTop: Display.w1(10)
    },
    redCirel: {
        width:8, height:8, top:1, right:4, position:'absolute', borderRadius:4,backgroundColor:'#FF0000'
    }
})
export const headerStyles = StyleSheet.create({
    iconBox: {
        tintColor:"#C0C0C0",width:Display.w1(14),height:Display.w1(14)
    },
    inTheMiddle: {
        justifyContent: 'center',
        alignContent: 'center',
        flexDirection: 'row',
    },
    icon: {
        tintColor:"#C0C0C0",width:Display.w1(14),height:Display.w1(14)
    },
    headerBox: {
        borderBottomRightRadius: Display.w1(10),
        borderBottomLeftRadius: Display.w1(10)
    },
    orderNumBox: {
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'center'
    },
    orderNumItem: {
        height: Display.w1(62),
        marginBottom: Display.w1(23),
        flex: 1,
    },
    fontWhite: {
        color: 'white',
        textAlign: 'center'
    },
    fontMainColor: {
        color: global_mainColor.mainColor,
        textAlign: 'center',
        fontSize: util.displayFontSizeLock(12)
    },
    oraderFontname: {
        fontSize: util.displayFontSizeLock(32)
    },
    oraderFontvalue: {
        fontSize: util.displayFontSizeLock(12)
    },
    hederCard: {
        height: Display.w1(213)
    },
    optionBox: {
        width: wWidth,
        height: Display.w1(80),
        justifyContent: 'center',
        backgroundColor: 'white',
        top: Display.w1(120),
        left: Display.w1(18),
        
    },
    cardShaodw: {
        shadowColor: 'rgba(10, 0, 0, 0.5)',
        shadowOffset: {
            width: 12,
            height: 12
        },
        shadowRadius: Display.w1(12),
        borderRadius: Display.w1(12),
    },
    optionItem: {
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1
    },
    flexBox: {
        flexDirection: 'row',
        justifyContent: 'space-around'
    },
    optionFont: {
        backgroundColor: global_mainColor.mainColorOpacityBg,
        paddingHorizontal: Display.w1(5),
        paddingVertical: Display.w1(3),
        borderRadius: Display.w1(20),
        marginTop: Display.w1(4),
        // width: Display.w1(70)
    },
    optionImg: {
        width: Display.w1(23),
        height: Display.w1(23)
    }
})
export const coparnersStyles = StyleSheet.create({
    comparnersCard: {
        backgroundColor: 'white',
        width: wWidth,
        padding: Display.w1(16)
    },
    title: {
        color: '#37424D',
        fontSize: util.displayFontSizeLock(18)
    },
    list: {
        marginTop: Display.w1(16)
    },
    getmoreBox: {
        borderTopWidth: Display.w1(1),
        borderTopColor: rgb(238,238,238),
        borderStyle: 'solid',
    },
    getmoreFont: {
        color: '#808080',
        fontSize: util.displayFontSizeLock(11),
        textAlign: 'center',
        paddingTop: Display.w1(16)
        
    },
    listBox: {
        borderTopWidth: Display.w1(1),
        borderTopColor: rgb(238,238,238),
        borderStyle: 'solid',
        // paddingBottom: Display.w1(4)
    },
    numBox: {
        marginBottom: Display.w1(8)
    },
    numFont: {
        color: '#A0A0A0',
        fontSize: util.displayFontSizeLock(10)
    },
    flexRow: {
        flexDirection: 'row',
    },
    roleFont: {
        color: global_mainColor.mainColor,
        fontSize: util.displayFontSizeLock(10)
    },
    flexSpaceBetween: {
        justifyContent: 'space-between',
        width: Display.w1(260)
    },
    nameFont: {
        color: '#37424D',
        fontSize: util.displayFontSizeLock(14),
        marginBottom: Display.w1(10),
        marginTop: Display.w1(1)
    },
    imageBox: {
        marginRight: Display.w1(8),
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(5),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },
    orderTotalNum: {
        marginRight: Display.w1(10),
        borderRightWidth: Display.w1(1),
        borderRightColor: '#F4F4F4',
        borderStyle: 'solid'
    },
    imageCard: {
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(5)
    },
    flexColumnCenter: {
        alignContent: 'center'
    },
    copartnerItemBox: {
        paddingBottom: Display.w1(8),
        paddingTop: Display.w1(8),
        borderBottomColor: '#F4F4F4',
        borderBottomWidth: Display.w1(1)
    }
})
