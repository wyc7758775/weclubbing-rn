'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react'
import {
    View, Image, ImageBackground, TouchableOpacity,
    StyleSheet
} from 'react-native'

import styles from "../../core/styles"
import util from "../../core/util"
import NavView from '../../core/NavView'
import press from "../../core/press"
import api from "../../core/api"
import Display from "../../core/Display"

import TextView from "../../component/TextView"

import MultiView from "../../component/multiview"
import TitleBar from "../../component/TitleBar"
import IndustryConstant from "../../industry/IndustryConstant"
import CheckinConstant from '../../merchantCheckin/CheckinConstant'
import Toast from "react-native-root-toast"

export default class ActivityTypeSelect extends NavView {

    constructor(props) {
        super(props);

        this.goBackKey = this.props.navigation.state.key;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress) {
            this.onPress = this.props.navigation.state.params.onPress;
        }
        this.sendSourGoodType = '自卖'
        if (this.props.navigation.state.params && this.props.navigation.state.params.sendSourGoodType) {
            this.sendSourGoodType = this.props.navigation.state.params.sendSourGoodType
        }

        this.state = {
            status: 'content',
            merchantData: null,
            tempStatus: [], // 当前要显示的玩法
            menusArray: [
                {
                    type: 'original',
                    name: '原价商品',
                    subMsg: '不参与任何活动',
                    content: {
                        title: '原价玩法说明',
                        url: IndustryConstant.link_originUrl['entityGood']
                    },
                },
                {
                    type: 'universalRebate',
                    name: '全民赚佣',
                    subMsg: '分享给他人，他人购买后分享人获得佣金',
                    content: {
                        title: '全民赚佣玩法说明',
                        url: IndustryConstant.link_universalRebateUrl['entityGood']
                    },
                },
                {
                    type: 'inreward',
                    name: '名片商城',
                    subMsg: '合伙人零售价格，合伙人销售获得佣金',
                    content: {
                        title: '名片商城玩法说明',
                        url: IndustryConstant.link_inrewardUrl['entityGood']
                    },
                }
            ],
            tempArr: ['original', 'universalRebate', 'inreward']
        }
    }

    componentDidMount() {
        if (this.sendSourGoodType === '代理') {
            this.apiGetAgentGoodList()
        } else if (this.sendSourGoodType === '货源自卖') {
            this.apiGetSelfGoodList()
        }
    }

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../../img/empty/clerkEmpty.png")}
                       renderContentView={this.renderContentView}/>
        )
    }

    renderContentView = () => {
        const {menusArray} = this.state
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'选择玩法'} rightView={this.getPressView("玩法说明", () => {
                    //操作埋点
                    //AnalyticsUtil.eventCount('example_explain');

                    this.openView('HtmlContent', {
                        content: {
                            title: '产品玩法说明',
                            url: IndustryConstant.link_playIntroduce
                        }
                    });
                })}/>
                <View style={currentStyles.itemContaniner}>
                    {
                        menusArray.map((item, index) => {
                            return this.RenderItemView({
                                type: item.type,
                                name: item.name,
                                subMsg: item.subMsg,
                                content: item.content,
                                index: index
                            })
                        })

                    }
                    {
                        menusArray.length === 0 ?
                            <View style={{alignItems: 'center', justifyContent: 'center', height: Display.w1(400)}}>
                                <Image source={require("../../img/empty/clerkEmpty.png")} style={{
                                    width: Display.w1(200),
                                    height: Display.w1(200),
                                    marginTop: Display.w1(50)
                                }}></Image>
                                <TextView style={{fontSize: 15, lineHeight: Display.w1(100), color: '#3d3d3d'}}>
                                    该商品的三种玩法都已经发布了
                                </TextView>
                            </View> : null
                    }
                </View>
            </View>
        )
    }
    RenderItemView = (data) => {
        const {type = 'original', name = '原价商品', subMsg = '不参与任何活动', content, index} = data
        const stringStyles = {
            fontSize: 10,
            color: '#a0a0a0',
            borderWidth: Display.w1(1),
            borderStyle: 'solid',
            borderColor: '#a0a0a0',
            width: 45,
            borderRadius: 7,
            height: 14,
            lineHeight: 14,
            textAlign: 'center',
            marginLeft: Display.w1(8)
        }
        const publicString = <TextView style={stringStyles}>
            公域流量
        </TextView>
        const selfishString = <TextView style={[stringStyles, {color: '#ffc916', borderColor: '#ffc916'}]}>
            私域流量
        </TextView>
        return (
            <TouchableOpacity style={currentStyles.itemBox} key={index}
                              onPress={press.onPress(this.typeSelect, type)}>
                <ImageBackground source={
                    type === 'original' ? require('../../img/merchant/group/activityNewOne.png') :
                        type === 'universalRebate' ? require('../../img/merchant/group/activityNewTwo.png') :
                            type === 'inreward' ? require('../../img/merchant/group/activityNewThree.png') : ''}
                                 style={[styles.center, currentStyles.bgBox]}>
                    <View style={[styles.line, styles.middle]}>
                        <TextView
                            style={[currentStyles.typeNameFont, {
                                color:
                                    type === 'original' ? '#ffc916' :
                                        type === 'universalRebate' ? global_mainColor.mainColor :
                                            type === 'inreward' ? '#ff7c17' : 'black'
                            }]}>{name}</TextView>
                        {
                            type !== 'inreward' ? publicString : selfishString
                        }
                    </View>
                    <TextView style={currentStyles.subFont}>{subMsg}</TextView>
                </ImageBackground>
                <TouchableOpacity onPress={() => {
                    this.openView('HtmlContent', {content: content})
                    //操作埋点
                    //AnalyticsUtil.eventCount('example_original_ex');
                }} style={[styles.line, styles.middle, styles.absolute, currentStyles.tipBox]}>
                    <Image style={currentStyles.tipImgBox}
                           source={require('../../img/icon/help.png')}/>
                    <TextView style={currentStyles.tipFont}>示例</TextView>
                </TouchableOpacity>
            </TouchableOpacity>
        )
    }
    // data active

    typeSelect = async (type) => {
        try {
            await this.isAbleNav(type)

            if (this.onPress) {
                this.onPress(type, this.goBackKey)
            }
        } catch (e) {
            Toast.show('升级您的企业等级方可用。', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }
    is365 = () => {
        return api.d.user.merchantType === CheckinConstant.personal365
    }

    is365Store = () => {
        const is365Store = api.d.user.merchantType === CheckinConstant.personal365store

        return is365Store
    }

    isSale365 = () => {
        return api.d.user && api.d.user.assetMark && (api.d.user.assetMark === 'data_analysis')
    }
    isAbleNav = (type) => {
        let isToast = false
        switch (type) {
            case 'original':
                if (this.is365()) {
                    isToast = true
                }
                break
            case 'universalRebate':
                if (this.is365() || this.is365Store()) {
                    isToast = true
                }
                break
            case 'inreward':
                if (this.is365Store() && !this.isSale365()) {
                    isToast = true
                }
                break
            default:
                break
        }

        if (isToast) {
            return Promise.reject()
        }
        return Promise.resolve()
    }

    apiGetSelfGoodList = async () => {
        this.setState({status: 'loading'})
        const {code = null} = this.props.navigation.state.params.data
        const merchantCode = api.d && api.d.user && api.d.user.merchantCode
        try {
            let params = {
                pageIndex: 1,
                pageLimit: 4,
                statuses: JSON.stringify([1, 2, 4]),
                storeCode: merchantCode, // 权限共用
                productStoreCode: merchantCode, // 显示自己的代理产品（有这个就不传sourceType：self_sell）
                productCode: code
            }
            const _result = await api.eventStorePagePromise(params)
            this.filterMenus(_result)
        } catch (e) {
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }

    // apis
    apiGetAgentGoodList = () => {
        if (!this.props.navigation.state.params.data) return
        this.setState({status: 'loading'})
        const {code = null} = this.props.navigation.state.params.data

        const params = {
            pageIndex: 1,
            pageLimit: 4,
            statuses: JSON.stringify([1, 2, 4]),
            userId: api.d && api.d.user && api.d.user.id,
            storeCode: api.d && api.d.user && api.d.user.merchantCode,
            sortType: 'store',
            sourceType: 'agent',
            productStoreCodeExc: api.d && api.d.user && api.d.user.merchantCode,
            categoryCode: null,
            productCode: code
        }
        api.eventStorePage(params, (status, resultCode, message, data) => {
            this.setState({
                status: 'content'
            })
            this.filterMenus(data)
        }, () => {
            this.setState({
                status: 'content'
            })
        })
    }

    filterMenus = (data) => {
        const {menusArray, tempArr} = this.state
        let TempMenusArray = [...menusArray]
        let TempCurrentArr = [...tempArr]
        if (data && data.list) {
            data.list.map((item, index) => {
                let typeIndex = TempCurrentArr.indexOf(item.typeCode)
                if (typeIndex !== -1) {
                    TempMenusArray.splice(typeIndex, 1)
                    TempCurrentArr.splice(typeIndex, 1)
                }
            })
            this.setState({
                menusArray: TempMenusArray,
                tempArr: TempCurrentArr
            })
        }
    }
}


const currentStyles = StyleSheet.create({
    itemContaniner: {flex: 1, backgroundColor: '#f4f4f4'},
    itemBox: {
        marginLeft: Display.w1(15), marginTop: Display.w1(15)
    },
    bgBox: {width: Display.w1(345), height: Display.w1(88)},
    typeNameFont: {fontSize: util.displayFontSizeLock(16), color: "#ffc916", marginLeft: Display.w1(53)},
    typeImgBox: {width: Display.w1(40), height: Display.w1(10), marginLeft: Display.w1(10)},
    subFont: {
        fontSize: util.displayFontSizeLock(12),
        color: "#a0a0a0",
        marginLeft: Display.w1(53),
        marginTop: Display.w1(5)
    },
    tipImgBox: {width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor},
    tipFont: {fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)},
    tipBox: {
        right: Display.w1(25),
        top: Display.w1(15)
    }
})
