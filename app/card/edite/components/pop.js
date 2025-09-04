import React, { Component } from 'react'
import {
    TouchableOpacity, StyleSheet, View, Image
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../../component/TextView"
import Display from "../../../core/Display"
import comStyles from "../../../core/styles"




export default class CardPop extends Component{
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        title: '无法保存所选模版',
        content: '旗舰',
        children: null,
        buttonValue: '好的',
        isShow: false,
        isMine: false,
        isOfficial: false
    }

    props: {
        title: PropTypes.string,
        content: PropTypes.string,
        children: PropTypes.any,
        buttonValue: PropTypes.string,
        isShow: PropTypes.bool,
        onClick: PropTypes.func,
        isMine: PropTypes.bool,
        isOfficial: PropTypes.bool
    }

    titleView = () => {
        const { title } = this.props
        return (
            <TextView style={[curStyles.titleFont]}>{ title}</TextView>
        )
    }

    contentView = () => {
        const { content, isOfficial } = this.props
        if (isOfficial) {
            return (
                <TextView style={[curStyles.contentFont]}>公共事务无法升级</TextView>
            )
        } else {
            return (
                <TextView style={[curStyles.contentFont]}>选择的名片模版为{content}的专享名片模版，所在企业无法使用</TextView>
            )
        }
        
    }
    buttonView = () => {
        const { buttonValue, onClick } = this.props
        return (
            <TouchableOpacity onPress={() => onClick()} style={[curStyles.buttonBox, comStyles.centerView]}>
                <TextView style={curStyles.buttonFont}>{ buttonValue }</TextView>
            </TouchableOpacity>
        )
    }
    isMineButtonView = () => {
        const { handleUpdate, onClick } = this.props
        return (
            <View style={[comStyles.line, comStyles.middle, comStyles.around]}>
                <TouchableOpacity onPress={() => onClick()} style={[curStyles.buttonBox, comStyles.centerView, { width: Display.w1(120) }]}>
                    <TextView style={[curStyles.buttonFont, {color: '#808080'},]}>忽略</TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleUpdate()} style={[curStyles.buttonBox, comStyles.centerView, { width: Display.w1(120) }]}>
                    <TextView style={[curStyles.buttonFont, { color: global_mainColor.mainColor }]}>去升级</TextView>
                </TouchableOpacity>
            </View>
        )
    }
    /**
     * 1、只有自己的企业名片出现去升级的提示 2、公共事务不能升级自身的企业
     */
    popView = () => {
        const { children, isMine, isOfficial } = this.props
        return (
            <View style={[curStyles.container]}>
                {this.titleView()}
                {this.contentView()}
                { children && !isOfficial || this.childrenView() }
                { isMine && !isOfficial ? this.isMineButtonView(): this.buttonView() }
            </View>
        )
    }
    childrenView = () => {
        return (
            <TextView style={[curStyles.childrenFont]}>
                请让企业拥有者升级企业入驻等级
            </TextView>
        )
    }
    render () {
        const { navRouter, isShow } = this.props
        if (isShow) {
            return (    
                <View style={[curStyles.card, comStyles.absolute, curStyles.maskBox, comStyles.centerView]}>
                    { this.popView() }
                </View>
            )
        } else {
            return (
                <View></View>
            )
        }
    }
}

const curStyles = StyleSheet.create({
    card: {
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 1
    },
    maskBox: {
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(1, 1, 1, 0.6)',
        zIndex: 2,

    },  
    container: {
        width: Display.w1(320),
        paddingTop: Display.w1(16),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16),
        backgroundColor: '#ffffff',
        borderRadius: Display.w1(12)
    },
    titleFont: {
        fontSize: 16,
        color: '#000000',
        fontWeight: 'bold',
        marginBottom: Display.w1(21),
        textAlign: 'center'
    },
    contentFont: {
        fontSize: 12,
        color: '#37424D',
    },
    buttonBox: {
        width: Display.w1(288),
        height: Display.w1(50),
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: '#efefef',
        borderStyle: 'solid'
    },
    childrenFont: {
        fontSize: 12,
        color: global_mainColor.mainColor,
        marginTop: Display.w1(16),
        marginBottom: Display.w1(16)
    },
    buttonFont: {
        color: global_mainColor.mainColor,
        fontWeight: 'bold'
    }
})
