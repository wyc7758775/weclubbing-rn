import React, {Fragment} from 'react'
import {
    View, TouchableOpacity, Image, StyleSheet, ImageBackground, Platform
} from 'react-native'
import PropTypes from 'prop-types'
import comStyles from "../../../core/styles"
import NavView from "../../../core/NavView"
import TitleBar from "../../../component/TitleBar"
import Display from "../../../core/Display"
import TextView from "../../../component/TextView"
import util from "../../../core/util"
import ItemContainer from '../components/ItemContainer'
import {overDueByInfoStatus, getFileUrls} from '../assets/util'

import api from "../../../core/api";

const itemHeight = Display.w1(78)

class Item extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            infoFontColor: props.data.info && props.data.info.status !== 1 || false ? '#D8D8D8' : '#37424D',
            priceFontColor: props.data.info && props.data.info.status !== 1 || false ? '#D8D8D8' : '#FF6F00',
            currentText: '收藏异常'
        }
    }

    static defaultProps = {
        data: null,
        isShowBatchMask: false
    }
    static props = {
        data: PropTypes.object,
        operationalHandle: PropTypes.func,
        index: PropTypes.any,
        isShowBatchMask: PropTypes.bool
    }

    componentDidMount() {
        this.overDueView()
        let status = overDueByInfoStatus(this.props.data)
        this.setState({
            infoFontColor: status ? '#37424D' : '#D8D8D8',
            priceFontColor: status ? '#FF6F00' : '#D8D8D8'
        })
    }

    render() {
        return (
            <ItemContainer
                status={this.state.status} currentText={this.state.currentText}
                isShowBatchMask={this.props.isShowBatchMask}
                data={this.props.data}
                operationalHandle={this.props.operationalHandle}
                children={this.childrenView}
                index={this.props.index}>
            </ItemContainer>
        )
    }

    childrenView = () => {
        const {typeName} = this.props.data
        let childrenView = this.switchChildren(typeName).childrenView
        return (
            <View style={[curStyle.childrenMargin]}>
                {childrenView}
            </View>
        )
    }
    // 1. 商品类
    goodsView = () => {
        const {info} = this.props.data
        if (!info) return
        let name = info.title || ''
        let price = info.minPrice
        return (
            <View style={[curStyle.goodCard]}>
                <View>
                    <TextView style={[curStyle.goodNameFont, {color: this.state.infoFontColor}]} ellipsizeMode={"tail"}
                              numberOfLines={2}>
                        {name}
                    </TextView>
                    <View style={[comStyles.line, comStyles.bottom]}>
                        <TextView style={[curStyle.moneyFont, {color: this.state.priceFontColor}]}>
                            ¥
                        </TextView>
                        <TextView style={[curStyle.priceFont, {color: this.state.priceFontColor}]}>
                            {util.fen2yuan(price)}
                        </TextView>
                    </View>
                </View>
            </View>
        )
    }
    // 2. 企业类别
    merChantView = () => {
        const {info} = this.props.data
        if (!info) return
        let name = info.name || ''
        let hot = info.hot || 0
        let hotRankLocal = info.hotRankLocal || 999
        let hotRankProvince = info.hotRankProvince || 999
        let distance = util.distance(info.lng, info.lat, api.d.lng, api.d.lat)

        return (
            <View style={[comStyles.between, curStyle.merChantBox]}>
                <TextView style={[curStyle.merchantName, {color: this.state.infoFontColor}]} ellipsizeMode={"tail"}
                          numberOfLines={1}>
                    {name}
                </TextView>
                <View style={[curStyle.merchantInfoBox]}>
                    <View style={[comStyles.line, comStyles.middle]}>
                        <View style={[comStyles.line]}>
                            <Image style={curStyle.preIconBox} source={require('../../../img/fire.png')}/>
                            <TextView style={[curStyle.preFont, {color: this.state.infoFontColor}]}>
                                {hot}
                            </TextView>
                        </View>
                        <View style={[comStyles.line, {marginLeft: Display.w1(10)}]}>
                            <Image style={curStyle.preIconBox} source={require('../../../img/home/locationIcon.png')}/>
                            <TextView style={[curStyle.preFont, {color: this.state.infoFontColor}]}>
                                {distance}
                            </TextView>
                        </View>

                    </View>
                    <View style={[comStyles.line, comStyles.between, comStyles.middle, curStyle.merchantBottomBox]}>
                        <View style={[comStyles.line, comStyles.middle]}>
                            <TextView style={[curStyle.preFont, {color: this.state.infoFontColor}]}>
                                本地排名 {hotRankLocal}
                            </TextView>
                            <View style={[curStyle.line]}></View>
                            <TextView style={[curStyle.preFont, {color: this.state.infoFontColor}]}>
                                行业排名 {hotRankProvince}
                            </TextView>
                        </View>
                        {
                            info.liveStatus ?
                                <View style={[comStyles.line, comStyles.centerView]}>
                                    <Image source={require('../../../RealEstate/images/livkicon.png')}
                                           style={curStyle.liveIngBox}></Image>
                                    <TextView style={curStyle.liveFont}>
                                        直播中...
                                    </TextView>
                                </View> : null
                        }
                    </View>
                </View>
            </View>
        )
    }
    // 3. 资讯类
    newsView = () => {
        const {info} = this.props.data
        if (!info) return
        let headImg = null
        try {
            headImg = getFileUrls(info.json, info.fileUrls).pop()
        } catch (err) { headImg = null  }
        let newValWidth =  headImg ? {} : { width: Display.w1(320) }
        return (
            <View style={curStyle.newCard}>
                <TextView style={[curStyle.newFont, newValWidth, {color: this.state.infoFontColor,}]} ellipsizeMode={"tail"}
                          numberOfLines={3}>
                    {info.description}
                </TextView>
            </View>
        )
    }
    // 4. 过期标签
    overDueView = () => {
        const {info, typeName} = this.props.data
        if (!info) return
        let currentText = this.switchOverDueText(typeName)
        let status = overDueByInfoStatus(this.props.data)
        this.setState({
            status: status,
            currentText: currentText
        })

    }

    switchChildren = (typeName) => {
        const {info} = this.props.data
        if (!info) return
        let childrenView = this.goodsView()
        switch (typeName) {
            case 'event':
                childrenView = this.goodsView()
                break
            case 'company':
                childrenView = this.merChantView()
                break
            case 'news':
                childrenView = this.newsView()
                break
            default:
                break
        }
        return {childrenView: childrenView}
    }
    switchOverDueText = (typeName) => {
        const {info} = this.props.data
        let text = '收藏异常'
        switch (typeName) {
            case 'event':
                text = this.packUnusualTextByEvent(info)
                break
            case 'company':
                text = this.packUnusualTextByCompany(info)
                break
            case 'news':
                text = this.packUnusualTextByNews(info)
                break
            default:
                break
        }
        return text
    }
    // 5.1 收藏状态文本 - event类型
    packUnusualTextByEvent = (info) => {
        let currentText = '收藏异常'
        switch (info.status) {
            case 2:
                break
            default:
                currentText = '收藏异常'
                break
        }
        return currentText
    }
    // 5.2 收藏状态文本 - company类型
    packUnusualTextByCompany = (info) => {
        let currentText = '收藏异常'
        switch (info.status) {
            case 2:
                break
            default:
                currentText = '收藏异常'
                break
        }
        return currentText
    }
    // 5.3 收藏状态文本 - news类型
    packUnusualTextByNews = (info) => {
        let currentText = '收藏异常'
        switch (info.status) {
            case 2:
                break
            default:
                currentText = '收藏异常'
                break
        }
        return currentText
    }
}

export default Item

const curStyle = StyleSheet.create({
    childrenMargin: {
        marginLeft: Display.w1(8)
    },
    // goods
    goodCard: {
        height: itemHeight,
        position: 'relative'
    },
    goodNameFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#37424D',
        fontWeight: '600',
        width: Display.w1(240),
        lineHeight: 22
    },
    priceFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#FF6F00',
        marginTop: Display.w1(4),
        fontWeight: '600'
    },
    moneyFont: {
        fontSize: util.displayFontSizeLock(10),
        color: '#FF6F00'
    },
    // merchant
    liveIngBox: {
        width: Display.w1(15),
        height: Display.w1(10),
        marginRight: Display.w1(4)
    },
    liveFont: {
        fontSize: util.displayFontSizeLock(11),
        color: global_mainColor.mainColor
    },
    merchantInfoBox: {
        // height: (22 + Display.w1(4)),
    },
    line: {
        marginLeft: Display.w1(3),
        marginRight: Display.w1(3),
        width: Display.w1(1),
        height: Display.w1(10),
        backgroundColor: '#EEEEEE'
    },
    preFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#A0A0A0'
    },
    preIconBox: {
        width: Display.w1(9),
        height: Display.w1(11),
        marginRight: Display.w1(3)
    },
    merChantBox: {
        height: itemHeight,
        width: Display.w1(240),
        position: 'relative'
    },
    merchantName: {
        fontSize: util.displayFontSizeLock(14),
        color: '#37424D',
        width: Display.w1(200),
        fontWeight: '600',
    },
    merchantBottomBox: {
        marginTop: Display.w1(4)
    },
    // news
    newCard: {
        // height: itemHeight,
        position: 'relative',
    },
    newFont: {
        fontSize: util.displayFontSizeLock(12),
        color: '#37424D',
        lineHeight: 20,
        width: Display.w1(240),
    }
})
