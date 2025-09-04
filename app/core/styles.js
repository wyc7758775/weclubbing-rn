"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {StyleSheet,PixelRatio} from "react-native";
import util from "./util";
const styles = StyleSheet.create({

    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
    },

    containerblack: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: '#000000',
    },

    containerX: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        marginBottom:util.iphoneBottomHeight(),
    },

    flex: {
        flex: 1,
    },

    absolute:{
        position: 'absolute',
    },
    relative: {
        position: 'relative'
    },
    // 一行
    line: {
        flexDirection: 'row',
    },

    // 水平垂直居中
    centerView:{
        justifyContent: 'center',
        alignItems: 'center',
    },
    justifyAround: {
        justifyContent: 'space-around',
    },

    // 左中右
    left:{
        justifyContent: 'flex-start',
    },
    center:{
        justifyContent: 'center',
    },
    right:{
        justifyContent: 'flex-end',
    },

    // 上中下
    top:{
        alignItems: 'flex-start',
    },
    middle:{
        alignItems: 'center',
    },

    bottom:{
        alignItems: 'flex-end',
    },

    around: {
        justifyContent: 'space-around'
    },
    between: {
        justifyContent: 'space-between'
    },
    padding0:{
        padding: 0,
    },

    padding2:{
        padding: 2,
    },

    padding4:{
        padding: 4,
    },

    padding6:{
        padding: 6,
    },

    padding8:{
        padding: 8,
    },

    padding10:{
        padding: 10,
    },

    padding12:{
        padding: 12,
    },

    padding14:{
        padding: 14,
    },

    padding16:{
        padding: 16,
    },

    padding18:{
        padding: 18,
    },

    padding20:{
        padding: 20,
    },

    padding22:{
        padding: 22,
    },

    padding24:{
        padding: 24,
    },

    padding26:{
        padding: 26,
    },

    padding28:{
        padding: 28,
    },

    padding30:{
        padding: 30,
    },

    paddingLeft0:{
        paddingLeft: 0,
    },

    paddingLeft2:{
        paddingLeft: 2,
    },

    paddingLeft4:{
        paddingLeft: 4,
    },

    paddingLeft6:{
        paddingLeft: 6,
    },

    paddingLeft8:{
        paddingLeft: 8,
    },

    paddingLeft10:{
        paddingLeft: 10,
    },

    paddingLeft12:{
        paddingLeft: 12,
    },

    paddingLeft14:{
        paddingLeft: 14,
    },

    paddingLeft16:{
        paddingLeft: 16,
    },

    paddingLeft18:{
        paddingLeft: 18,
    },

    paddingLeft20:{
        paddingLeft: 20,
    },

    paddingLeft22:{
        paddingLeft: 22,
    },

    paddingLeft24:{
        paddingLeft: 24,
    },

    paddingLeft26:{
        paddingLeft: 26,
    },

    paddingLeft28:{
        paddingLeft: 28,
    },

    paddingLeft30:{
        paddingLeft: 30,
    },
    paddingRight0:{
        paddingRight: 0,
    },

    paddingRight2:{
        paddingRight: 2,
    },

    paddingRight4:{
        paddingRight: 4,
    },

    paddingRight6:{
        paddingRight: 6,
    },

    paddingRight8:{
        paddingRight: 8,
    },

    paddingRight10:{
        paddingRight: 10,
    },

    paddingRight12:{
        paddingRight: 12,
    },

    paddingRight14:{
        paddingRight: 14,
    },

    paddingRight16:{
        paddingRight: 16,
    },

    paddingRight18:{
        paddingRight: 18,
    },

    paddingRight20:{
        paddingRight: 20,
    },

    paddingRight22:{
        paddingRight: 22,
    },

    paddingRight24:{
        paddingRight: 24,
    },

    paddingRight26:{
        paddingRight: 26,
    },

    paddingRight28:{
        paddingRight: 28,
    },

    paddingRight30:{
        paddingRight: 30,
    },


    paddingTop0:{
        paddingTop: 0,
    },

    paddingTop2:{
        paddingTop: 2,
    },

    paddingTop4:{
        paddingTop: 4,
    },

    paddingTop6:{
        paddingTop: 6,
    },

    paddingTop8:{
        paddingTop: 8,
    },

    paddingTop10:{
        paddingTop: 10,
    },

    paddingTop12:{
        paddingTop: 12,
    },

    paddingTop14:{
        paddingTop: 14,
    },

    paddingTop16:{
        paddingTop: 16,
    },

    paddingTop18:{
        paddingTop: 18,
    },

    paddingTop20:{
        paddingTop: 20,
    },

    paddingTop22:{
        paddingTop: 22,
    },

    paddingTop24:{
        paddingTop: 24,
    },

    paddingTop26:{
        paddingTop: 26,
    },

    paddingTop28:{
        paddingTop: 28,
    },

    paddingTop30:{
        paddingTop: 30,
    },
    paddingBottom0:{
        paddingBottom: 0,
    },

    paddingBottom2:{
        paddingBottom: 2,
    },

    paddingBottom4:{
        paddingBottom: 4,
    },

    paddingBottom6:{
        paddingBottom: 6,
    },

    paddingBottom8:{
        paddingBottom: 8,
    },

    paddingBottom10:{
        paddingBottom: 10,
    },

    paddingBottom12:{
        paddingBottom: 12,
    },

    paddingBottom14:{
        paddingBottom: 14,
    },

    paddingBottom16:{
        paddingBottom: 16,
    },

    paddingBottom18:{
        paddingBottom: 18,
    },

    paddingBottom20:{
        paddingBottom: 20,
    },

    paddingBottom22:{
        paddingBottom: 22,
    },

    paddingBottom24:{
        paddingBottom: 24,
    },

    paddingBottom26:{
        paddingBottom: 26,
    },

    paddingBottom28:{
        paddingBottom: 28,
    },

    paddingBottom30:{
        paddingBottom: 30,
    },

    margin0:{
        margin: 0,
    },

    margin2:{
        margin: 2,
    },

    margin4:{
        margin: 4,
    },

    margin6:{
        margin: 6,
    },

    margin8:{
        margin: 8,
    },

    margin10:{
        margin: 10,
    },

    margin12:{
        margin: 12,
    },

    margin14:{
        margin: 14,
    },

    margin16:{
        margin: 16,
    },

    margin18:{
        margin: 18,
    },

    margin20:{
        margin: 20,
    },

    margin22:{
        margin: 22,
    },

    margin24:{
        margin: 24,
    },

    margin26:{
        margin: 26,
    },

    margin28:{
        margin: 28,
    },

    margin30:{
        margin: 40,
    },

    marginLeft0:{
        marginLeft: 0,
    },

    marginLeft2:{
        marginLeft: 2,
    },

    marginLeft4:{
        marginLeft: 4,
    },

    marginLeft6:{
        marginLeft: 6,
    },

    marginLeft8:{
        marginLeft: 8,
    },

    marginLeft10:{
        marginLeft: 10,
    },

    marginLeft12:{
        marginLeft: 12,
    },

    marginLeft14:{
        marginLeft: 14,
    },

    marginLeft16:{
        marginLeft: 16,
    },

    marginLeft18:{
        marginLeft: 18,
    },

    marginLeft20:{
        marginLeft: 20,
    },

    marginLeft22:{
        marginLeft: 22,
    },

    marginLeft24:{
        marginLeft: 24,
    },

    marginLeft26:{
        marginLeft: 26,
    },

    marginLeft28:{
        marginLeft: 28,
    },

    marginLeft30:{
        marginLeft: 30,
    },
    marginRight0:{
        marginRight: 0,
    },

    marginRight2:{
        marginRight: 2,
    },

    marginRight4:{
        marginRight: 4,
    },

    marginRight6:{
        marginRight: 6,
    },

    marginRight8:{
        marginRight: 8,
    },

    marginRight10:{
        marginRight: 10,
    },

    marginRight12:{
        marginRight: 12,
    },

    marginRight14:{
        marginRight: 14,
    },

    marginRight16:{
        marginRight: 16,
    },

    marginRight18:{
        marginRight: 18,
    },

    marginRight20:{
        marginRight: 20,
    },

    marginRight22:{
        marginRight: 22,
    },

    marginRight24:{
        marginRight: 24,
    },

    marginRight26:{
        marginRight: 26,
    },

    marginRight28:{
        marginRight: 28,
    },

    marginRight30:{
        marginRight: 30,
    },

    marginTop0:{
        marginTop: 0,
    },

    marginTop2:{
        marginTop: 2,
    },

    marginTop4:{
        marginTop: 4,
    },

    marginTop6:{
        marginTop: 6,
    },

    marginTop8:{
        marginTop: 8,
    },

    marginTop10:{
        marginTop: 10,
    },

    marginTop12:{
        marginTop: 12,
    },

    marginTop14:{
        marginTop: 14,
    },

    marginTop16:{
        marginTop: 16,
    },

    marginTop18:{
        marginTop: 18,
    },

    marginTop20:{
        marginTop: 20,
    },

    marginTop22:{
        marginTop: 22,
    },

    marginTop24:{
        marginTop: 24,
    },

    marginTop26:{
        marginTop: 26,
    },

    marginTop28:{
        marginTop: 28,
    },

    marginTop30:{
        marginTop: 30,
    },
    marginBottom0:{
        marginBottom: 0,
    },

    marginBottom2:{
        marginBottom: 2,
    },

    marginBottom4:{
        marginBottom: 4,
    },

    marginBottom6:{
        marginBottom: 6,
    },

    marginBottom8:{
        marginBottom: 8,
    },

    marginBottom10:{
        marginBottom: 10,
    },

    marginBottom12:{
        marginBottom: 12,
    },

    marginBottom14:{
        marginBottom: 14,
    },

    marginBottom16:{
        marginBottom: 16,
    },

    marginBottom18:{
        marginBottom: 18,
    },

    marginBottom20:{
        marginBottom: 20,
    },

    marginBottom22:{
        marginBottom: 22,
    },

    marginBottom24:{
        marginBottom: 24,
    },

    marginBottom26:{
        marginBottom: 26,
    },

    marginBottom28:{
        marginBottom: 28,
    },

    marginBottom30:{
        marginBottom: 30,
    },

    editHeader: {
        textAlign:'left',
        color:'#323232',
        fontSize: util.displayFontSizeLock(16),
        width:90,
    },

    editHeaderAddress: {
        textAlign:'left',
        color:'#323232',
        fontSize: util.displayFontSizeLock(16),
        // width:120,
    },

    editHeaderShort: {
        textAlign:'left',
        color:'#323232',
        fontSize: util.displayFontSizeLock(16),
        width:60,
    },

    edit: {
        flex: 1,
        height: 40,
        fontSize: util.displayFontSizeLock(16),
        color:'#999999',
    },
    editLogin: {
        flex: 1,
        height: 40,
        fontSize: util.displayFontSizeLock(16),
        color:'#ffffff',
    },
    editTextInput:{
        flex: 1,
        height: 180,
        fontSize: util.displayFontSizeLock(16),
        color:'#999999',
    },
    //一行
    editLine: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    //文字方向
    alignLeft:{
        textAlign:'left',
    },
    alignCenter:{
        textAlign:'center',
    },
    alignRight:{
        textAlign:'right',
    },

    bold:{
        fontWeight:'bold',
    },

    title:{
        color:'#323232',
        fontSize: util.displayFontSizeLock(16),
    },
    titleSmall:{
        color:'#323232',
        fontSize: util.displayFontSizeLock(15),
    },
    contentBig:{
        color:'#808080',
        fontSize: util.displayFontSizeLock(16),
    },
    contentSmall:{
        color:'#808080',
        fontSize: util.displayFontSizeLock(12),
    },

    header:{
        color:'#323232',
        fontSize: util.displayFontSizeLock(16),
    },

    text:{
        fontSize:util.displayFontSizeLock(12),
    },

    time:{
        fontSize:util.displayFontSizeLock(12),
    },

    timeSmall:{
        fontSize:util.displayFontSizeLock(11),
    },
    address:{
        fontSize:util.displayFontSizeLock(12),
    },

    radius0:{
        borderRadius:0,
    },

    radius2:{
        borderRadius:2,
    },

    radius4:{
        borderRadius:4,
    },

    radius6:{
        borderRadius:6,
    },

    radius8:{
        borderRadius:8,
    },

    radius10:{
        borderRadius:10,
    },

    border:{
        borderColor:'#888888',
        borderWidth:0,
    },
    border0:{
        borderWidth:0,
    },

    width0:{
        width:0,
    },

    width10:{
        width:10,
    },

    width20:{
        width:20,
    },

    width30:{
        width:30,
    },

    width40:{
        width:40,
    },

    width50:{
        width:50,
    },

    width60:{
        width:60,
    },

    width70:{
        width:70,
    },

    width80:{
        width:80,
    },

    width90:{
        width:90,
    },

    width100:{
        width:100,
    },

    width120:{
        width:120,
    },

    width140:{
        width:140,
    },

    width160:{
        width:160,
    },

    width180:{
        width:180,
    },

    width200:{
        width:200,
    },

    height0:{
        height:0,
    },

    height10:{
        height:10,
    },

    height20:{
        height:20,
    },

    height30:{
        height:30,
    },

    height40:{
        height:40,
    },

    height50:{
        height:50,
    },

    height60:{
        height:60,
    },

    height70:{
        height:70,
    },

    height80:{
        height:80,
    },

    height90:{
        height:90,
    },

    height100:{
        height:100,
    },

    height120:{
        height:120,
    },

    height140:{
        height:140,
    },

    height160:{
        height:160,
    },

    height180:{
        height:180,
    },

    height200:{
        height:200,
    },

    left0:{
        left:0,
    },

    left5:{
        left:5,
    },

    left10:{
        left:10,
    },

    left20:{
        left:20,
    },

    left30:{
        left:30,
    },

    left40:{
        left:40,
    },

    left50:{
        left:50,
    },

    left60:{
        left:60,
    },

    left70:{
        left:70,
    },

    left80:{
        left:80,
    },

    left90:{
        left:90,
    },

    left100:{
        left:100,
    },

    left120:{
        left:120,
    },

    left140:{
        left:140,
    },

    left160:{
        left:160,
    },

    left180:{
        left:180,
    },

    left200:{
        left:200,
    },

    right0:{
        right:0,
    },

    right5:{
        right:5,
    },

    right10:{
        right:10,
    },

    right15:{
        right:15,
    },

    right20:{
        right:20,
    },

    right30:{
        right:30,
    },

    right40:{
        right:40,
    },

    right50:{
        right:50,
    },

    right60:{
        right:60,
    },

    right70:{
        right:70,
    },

    right80:{
        right:80,
    },

    right90:{
        right:90,
    },

    right100:{
        right:100,
    },

    right120:{
        right:120,
    },

    right140:{
        right:140,
    },

    right160:{
        right:160,
    },

    right180:{
        right:180,
    },

    right200:{
        right:200,
    },

    top0:{
        top:0,
    },

    top10:{
        top:10,
    },

    top20:{
        top:20,
    },

    top30:{
        top:30,
    },

    top40:{
        top:40,
    },

    top50:{
        top:50,
    },

    top60:{
        top:60,
    },

    top70:{
        top:70,
    },

    top80:{
        top:80,
    },

    top90:{
        top:90,
    },

    top100:{
        top:100,
    },

    top120:{
        top:120,
    },

    top140:{
        top:140,
    },

    top160:{
        top:160,
    },

    top180:{
        top:180,
    },

    top200:{
        top:200,
    },

    bottom0:{
        bottom:0,
    },

    bottom10:{
        bottom:10,
    },

    bottom20:{
        bottom:20,
    },

    bottom30:{
        bottom:30,
    },

    bottom40:{
        bottom:40,
    },

    bottom50:{
        bottom:50,
    },

    bottom60:{
        bottom:60,
    },

    bottom70:{
        bottom:70,
    },

    bottom80:{
        bottom:80,
    },

    bottom90:{
        bottom:90,
    },

    bottom100:{
        bottom:100,
    },

    bottom120:{
        bottom:120,
    },

    bottom140:{
        bottom:140,
    },

    bottom160:{
        bottom:160,
    },

    bottom180:{
        bottom:180,
    },

    bottom200:{
        bottom:200,
    },
    fontSize10:{
        fontSize:util.displayFontSizeLock(10),
    },
    fontSize12:{
        fontSize:util.displayFontSizeLock(12),
    },

    fontSize14:{
        fontSize:util.displayFontSizeLock(14),
    },

    fontSize16:{
        fontSize:util.displayFontSizeLock(16),
    },

    fontSize18:{
        fontSize:util.displayFontSizeLock(18),
    },

    fontSize20:{
        fontSize:util.displayFontSizeLock(20),
    },

    fontSize22:{
        fontSize:util.displayFontSizeLock(22),
    },

    fontSize24:{
        fontSize:util.displayFontSizeLock(24),
    },

    fontSize26:{
        fontSize:util.displayFontSizeLock(26),
    },

    fontSize28:{
        fontSize:util.displayFontSizeLock(28),
    },

    fontSize30:{
        fontSize:util.displayFontSizeLock(30),
    },

    fontSize32:{
        fontSize:util.displayFontSizeLock(32),
    },

    money:{
        color:'#1D1D1D'
    },

    moneyInput:{
        color:'#1D1D1D',
        fontSize:util.displayFontSizeLock(20),
        width:120,
        height:50,
    },

    taskNotice:{
        color:'#808080',
        fontSize:util.displayFontSizeLock(14),
        paddingRight:8,
        paddingLeft:6,
    },
    themeColor:{
        color:'#9574fb'
    },
    themeFontColor:{
        color:'#bf95f4'
    },
    nomalFontColor:{
        color:'#808080'
    },
    nomalLFontColor:{
        color:'#a0a0a0'
    },
    nomalDFontColor:{
        color:'#323232'
    },

    fontSizeTitle:{
        fontSize:util.displayFontSizeLock(18)
    },

    fontSizeBBig:{
        fontSize:util.displayFontSizeLock(18)
    },

    fontSizeBig:{
        fontSize:util.displayFontSizeLock(16)
    },
    fontSizeNomal:{
        fontSize:util.displayFontSizeLock(14)
    },
    fontSizeSmall:{
        fontSize:util.displayFontSizeLock(12)
    },
    fontSizeSSmall:{
        fontSize:util.displayFontSizeLock(10)
    },
    fontTitle22:{
        fontSize:util.displayFontSizeLock(22),color:"#323232",fontWeight:'600',
    },
    fontTitle20:{
        fontSize:util.displayFontSizeLock(20),color:"#323232",fontWeight:'600',
    },
    fontTitle18:{
        fontSize:util.displayFontSizeLock(18),color:"#323232",fontWeight:'600',
    },

    fontTitleLight18:{
        fontSize:util.displayFontSizeLock(18),color:"#A0A0A0",fontWeight:'600',
    },

    fontTitleLight16:{
        fontSize:util.displayFontSizeLock(16),color:"#A0A0A0",fontWeight:'600',
    },
    fontTitleLight14:{
        fontSize:util.displayFontSizeLock(14),color:"#A0A0A0",fontWeight:'600',
    },

    fontTitle14:{
        fontSize:util.displayFontSizeLock(14),color:"#323232",fontWeight:'600',
    },

    fontTitle15:{
        fontSize:util.displayFontSizeLock(15),color:"#323232",fontWeight:'600',
    },

    fontTitle12:{
        fontSize:util.displayFontSizeLock(12),color:"#323232",fontWeight:'600',
    },
    fontTitle16:{
        fontSize:util.displayFontSizeLock(16),color:"#323232",fontWeight:'600',
    },
    fontDeep18:{
        fontSize:util.displayFontSizeLock(18),color:"#323232"
    },
    fontDeep16:{
        fontSize:util.displayFontSizeLock(16),color:"#323232"
    },

    fontDeep14:{
        fontSize:util.displayFontSizeLock(14),color:"#323232"
    },

    fontDeep12:{
        fontSize:util.displayFontSizeLock(12),color:"#323232"
    },
    fontDeep20: {
        fontSize:util.displayFontSizeLock(20),color:"#323232"
    },
    fontDeep10:{
        fontSize:util.displayFontSizeLock(10),color:"#323232"
    },
    fontDeep8:{
        fontSize:util.displayFontSizeLock(8),color:"#323232"
    },
    fontDeepMid26:{
        fontSize:util.displayFontSizeLock(26),color:"#323232",fontWeight:'500',
    },

    fontDeepMid18:{
        fontSize:util.displayFontSizeLock(18),color:"#323232",fontWeight:'500',
    },
    fontDeepMid16:{
        fontSize:util.displayFontSizeLock(16),color:"#323232",fontWeight:'500',
    },

    fontDeepMid14:{
        fontSize:util.displayFontSizeLock(14),color:"#323232",fontWeight:'500',
    },

    fontDeepMid12:{
        fontSize:util.displayFontSizeLock(12),color:"#323232",fontWeight:'500',
    },
    fontDeepMid10:{
        fontSize:util.displayFontSizeLock(10),color:"#323232",fontWeight:'500',
    },

    fontNomal20:{
        fontSize:util.displayFontSizeLock(20),color:"#A0A0A0"
    },
    fontNomal18:{
        fontSize:util.displayFontSizeLock(18),color:"#A0A0A0"
    },
    fontNomal16:{
        fontSize:util.displayFontSizeLock(16),color:"#A0A0A0"
    },

    fontNomal14:{
        fontSize:util.displayFontSizeLock(14),color:"#A0A0A0"
    },

    fontNomal12:{
        fontSize:util.displayFontSizeLock(12),color:"#A0A0A0"
    },
    fontNomal10:{
        fontSize:util.displayFontSizeLock(10),color:"#A0A0A0"
    },

    fontLight16:{
        fontSize:util.displayFontSizeLock(16),color:"#C0C0C0"
    },

    fontLight14:{
        fontSize:util.displayFontSizeLock(14),color:"#C0C0C0"
    },

    fontLight12:{
        fontSize:util.displayFontSizeLock(12),color:"#C0C0C0"
    },
    fontLight10:{
        fontSize:util.displayFontSizeLock(10),color:"#C0C0C0"
    },

    fontWhite20:{
        fontSize:util.displayFontSizeLock(20),color:"#ffffff"
    },

    fontWhite18:{
        fontSize:util.displayFontSizeLock(18),color:"#ffffff"
    },

    fontWhite16:{
        fontSize:util.displayFontSizeLock(16),color:"#ffffff"
    },

    fontWhite14:{
        fontSize:util.displayFontSizeLock(14),color:"#ffffff"
    },

    fontWhite12:{
        fontSize:util.displayFontSizeLock(12),color:"#ffffff"
    },
    fontWhite10:{
        fontSize:util.displayFontSizeLock(10),color:"#ffffff"
    },
    fontWhite8:{
        fontSize:util.displayFontSizeLock(8),color:"#ffffff"
    },
    fontWhiteMin12:{
        fontSize:util.displayFontSizeLock(12),color:"#ffffff",fontWeight:'500',
    },
    fontWhiteMin14:{
        fontSize:util.displayFontSizeLock(14),color:"#ffffff",fontWeight:'500',
    },
    fontWhiteTitle20:{
        fontSize:util.displayFontSizeLock(20),color:"#ffffff",fontWeight:'600',
    },

    fontWhiteTitle18:{
        fontSize:util.displayFontSizeLock(18),color:"#ffffff",fontWeight:'600',
    },

    fontWhiteTitle16:{
        fontSize:util.displayFontSizeLock(16),color:"#ffffff",fontWeight:'600',
    },

    fontWhiteTitle14:{
        fontSize:util.displayFontSizeLock(14),color:"#ffffff",fontWeight:'600',
    },

    fontWhiteTitle12:{
        fontSize:util.displayFontSizeLock(12),color:"#ffffff",fontWeight:'600',
    },

    fontWhiteTitle10:{
        fontSize:util.displayFontSizeLock(10),color:"#ffffff",fontWeight:'600',
    },

    fontTheme16:{
        fontSize:util.displayFontSizeLock(16),color:"#bf95f4"
    },

    fontTheme14:{
        fontSize:util.displayFontSizeLock(14),color:"#bf95f4"
    },

    fontTheme12:{
        fontSize:util.displayFontSizeLock(12),color:"#bf95f4"
    },

    fontOrange12:{
        fontSize:util.displayFontSizeLock(12),color:'#FF6F00'
    },
    fontOrangeTitle16:{
        fontSize:util.displayFontSizeLock(16),color:'#FF6F00',fontWeight:'500',
    },
    fontOrangeTitle18:{
        fontSize:util.displayFontSizeLock(18),color:'#FF6F00',fontWeight:'500',
    },

    fontRed18:{
        fontSize:util.displayFontSizeLock(18),color:"#fe2130"
    },

    fontRed16:{
        fontSize:util.displayFontSizeLock(16),color:"#fe2130"
    },

    fontRed14:{
        //fe2130fb5c56
        fontSize:util.displayFontSizeLock(14),color:"#fe2130"
    },

    fontRed12:{
        fontSize:util.displayFontSizeLock(12),color:"#fe2130"
    },
    fontRed10:{
        fontSize:util.displayFontSizeLock(10),color:"#fe2130"
    },
    fontRedMin14:{
        //fe2130fb5c56
        fontSize:util.displayFontSizeLock(14),color:"#fe2130",fontWeight:'500'
    },

    fontRedMin12:{
        fontSize:util.displayFontSizeLock(12),color:"#fe2130",fontWeight:'500'
    },
    fontRedMin10:{
        fontSize:util.displayFontSizeLock(10),color:"#fe2130",fontWeight:'500'
    },
    fontRedTitle22:{
        fontSize:util.displayFontSizeLock(22),color:"#fe2130",fontWeight:'600'
    },

    fontRedTitle20:{
        fontSize:util.displayFontSizeLock(20),color:"#fe2130",fontWeight:'600'
    },

    fontRedTitle18:{
        fontSize:util.displayFontSizeLock(18),color:"#fe2130",fontWeight:'600'
    },

    fontRedTitle16:{
        fontSize:util.displayFontSizeLock(16),color:"#fe2130",fontWeight:'600'
    },

    fontRedTitle14:{
        fontSize:util.displayFontSizeLock(14),color:"#fe2130",fontWeight:'600'
    },

    fontRedTitle12:{
        fontSize:util.displayFontSizeLock(12),color:"#fe2130",fontWeight:'600'
    },
    fontRedTitle10:{
        fontSize:util.displayFontSizeLock(10),color:"#fe2130",fontWeight:'600'
    },

    fontBlueTitle18:{
        fontSize:util.displayFontSizeLock(18),color:global_mainColor.mainColor,fontWeight:'600'
    },
    fontBlueTitle16:{
        fontSize:util.displayFontSizeLock(16),color:global_mainColor.mainColor,fontWeight:'600'
    },
    fontBlueTitle14:{
        fontSize:util.displayFontSizeLock(14),color:global_mainColor.mainColor,fontWeight:'600'
    },
    fontBlueMin18:{
        fontSize:util.displayFontSizeLock(18),color:global_mainColor.mainColor,fontWeight:'500'
    },

    fontBlueMin16:{
        fontSize:util.displayFontSizeLock(16),color:global_mainColor.mainColor,fontWeight:'500'
    },

    fontBlueMin14:{
        fontSize:util.displayFontSizeLock(14),color:global_mainColor.mainColor,fontWeight:'500'
    },

    fontBlueMin12:{
        fontSize:util.displayFontSizeLock(12),color:global_mainColor.mainColor,fontWeight:'500'
    },

    fontBlue18:{
        fontSize:util.displayFontSizeLock(18),color:global_mainColor.mainColor
    },

    fontBlue16:{
        fontSize:util.displayFontSizeLock(16),color:global_mainColor.mainColor
    },

    fontBlue14:{
        fontSize:util.displayFontSizeLock(14),color:global_mainColor.mainColor
    },

    fontBlue12:{
        fontSize:util.displayFontSizeLock(12),color:global_mainColor.mainColor
    },
    fontBlue10:{
        fontSize:util.displayFontSizeLock(10),color:global_mainColor.mainColor
    },
    fontBlue8:{
        fontSize:util.displayFontSizeLock(8),color:global_mainColor.mainColor
    },
    fontBlue7:{
        fontSize:util.displayFontSizeLock(7),color:global_mainColor.mainColor
    },
    fontBlue:{
        color:global_mainColor.mainColor
    },
    grayBackgroundColor:{
        backgroundColor:'#ffffff'
    },


});

export default styles;
