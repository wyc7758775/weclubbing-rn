import React, { Component } from 'react'
import {
    View,
    StyleSheet, TouchableOpacity, Image
} from 'react-native'
import styles from "../../core/styles"
import constant from "../../core/constant"
import StatusBarAndroid from "../../component/StatusBarAndroid"
import StatusBarIos from "../../component/StatusBar"
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import press from "../../core/press"
import NavView from "../../core/NavView"


export default class CStatusBar extends NavView {
    constructor(props) {
        super(props)
        let { titleBgColor, statusBgColor, headIndicate, titleOpacity = 0, extraView, menusList, handleShare, isShowRight = true ,isWhite = true} = this.props
        if (isShowRight === undefined) {
            isShowRight = true
        }
        this.state = {
            titleBgColor: titleBgColor,
            statusBgColor: statusBgColor,
            headIndicate: headIndicate,
            titleOpacity: titleOpacity,
            extraView: extraView,
            menusList: menusList,
            handleShare: handleShare,
            isShowRight: isShowRight,
            isWhite: isWhite,
        }
    }
    componentWillReceiveProps(nextProps) {
        this.setState({
            titleBgColor: nextProps.titleBgColor,
            statusBgColor: nextProps.statusBgColor,
            headIndicate: nextProps.headIndicate,
            titleOpacity: nextProps.titleOpacity,
            extraView: nextProps.extraView,
            isShowRight: nextProps.isShowRight === undefined ? true: nextProps.isShowRight,
            isWhite: nextProps.isWhite === undefined ? true: nextProps.isWhite
        })
    }

    render () {
        return (
            <View style={[styles.absolute, {width:constant.WINDOW.width, backgroundColor: this.state.titleBgColor}]}>
                { this.compatibleBangView() }
                { this.renderContentView() }
            </View>
        )
    }
    compatibleBangView = () => {
        return (
            <View>
                <StatusBarAndroid isWhite={this.state.isWhite}/>
                <StatusBarIos isWhite={this.state.isWhite}/>
            </View>
        )
    }
    renderContentView = () => {
        return (
            <View style={[styles.line, styles.middle, currentStyles.container]}>
                { this.exitBoxView() }
                { this.mensuView() }
                { this.rightView() }
            </View>
        )
    }
    // 返回上一个界面
    exitBoxView = () => {
        return (
            <TouchableOpacity style={[styles.middle, styles.line, currentStyles.exitBox]} onPress={this.exitView}>
                <View style={[styles.line, styles.middle, currentStyles.exitCard]}>
                    {
                        this.state.statusBgColor === "#323232" ?
                            <Image style={[currentStyles.exitImgBox, {resizeMode:'contain'}]} source={require("../../img/merchant/back.png")}></Image>:
                            <Image style={[currentStyles.exitImgBoxSelect, {resizeMode:'contain'}]}
                                   source={require("../../img/merchant/backColor.png")}></Image>
                    }
                </View>
            </TouchableOpacity>
        )
    }
    // 中间menus
    mensuView = () => {
        return (
            <View style={[styles.line,styles.centerView, {opacity: this.state.titleOpacity, flex: 2}]}>
                {
                    this.state.menusList.map((item, index) => {
                        return this.menusItemView(item, index)
                    })
                }
            </View>
        )
    }
    menusItemView = (item, index) => {
        return (
            <TouchableOpacity onPress={() => this.props.switchItem(index) } style={[styles.centerView,{flex:1}]} key={index}>
                <TextView style={{color: this.state.headIndicate === index ?global_mainColor.mainColor:"#323232",fontSize:14,fontWeight:'500'}}>{ item }</TextView>
                <View style={{backgroundColor: this.state.headIndicate === index ?global_mainColor.mainColor:"transparent",marginTop:3,width:Display.w1(16),borderRadius:2,height:Display.w1(3)}}></View>
            </TouchableOpacity>
        )
    }
    // 右边的功能按键
    rightView = () => {
        const { extraView, handleShare, isShowRight } = this.state
        if (isShowRight) {
            return (
                <View style={[styles.line,styles.middle, currentStyles.rightBox]}>
                    <View style={{flex:1}}></View>
                    <View style={[styles.centerView, currentStyles.extraViewBox]}>
                        { extraView ? extraView(): null }
                    </View>
                    <TouchableOpacity onPress={press.onLogin(handleShare)}  style={[styles.centerView, currentStyles.shareBox]}>
                        {
                            this.state.statusBgColor === "#323232" ?
                                <Image source={require("../../img/merchant/shareBlock.png")} style ={currentStyles.shareImgBefore}/>
                                :<Image source={require("../../img/merchant/shareBlock1.png")} style ={currentStyles.shareImgAfter}/>
                        }
                    </TouchableOpacity>
                </View>
            )
        } else {
            return  (<View style={[styles.line,styles.middle, currentStyles.rightBox]}/>)
        }

    }
    // data active
    btnShare = () => {
        this.props.handleShare()
    }
}

const currentStyles = StyleSheet.create({
    container: {
        height: Display.w1(40)
    },
    exitBox: {
        flex:1, paddingLeft:Display.w1(16)
    },
    exitCard: {
        height:Display.w1(60),width:Display.w1(100)
    },
    exitImgBox: {
        width:Display.w1(10),height:Display.w1(16)
    },
    exitImgBoxSelect: {
        width: Display.w1(26), height: Display.w1(26)
    },
    // 右边功能按键
    rightBox: {flex: 1, paddingRight: Display.w1(16)},
    extraViewBox: {marginRight:Display.w1(6),height:Display.w1(35),width:Display.w1(30)},
    // 分享按钮部分
    shareBox: {height:Display.w1(35),width:Display.w1(30)},
    shareImgBefore: {width:Display.w1(20),height:Display.w1(20)},
    shareImgAfter: {width:Display.w1(26),height:Display.w1(26)}
})
