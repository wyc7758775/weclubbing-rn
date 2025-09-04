'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react'
import PropTypes from 'prop-types'
import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, BackHandler, ScrollView, StyleSheet,
    DeviceEventEmitter, FlatList} from 'react-native'

import LinearGradient from "react-native-linear-gradient"
import NavView from '../../core/NavView'
import Display from "../../core/Display"
import api from "../../core/api"
import constant from "../../core/constant"

import MerchantSequenceDragonItem from "../../MerchantSequenceDragonItem"
import MerchantDragonListItem from "../../MerchantDragonListItem"
import TextView from "../../component/TextView"
import TitleBar from "../../component/TitleBar"
import PageClientFlatList from "../../group/components/PageClientFlatList";
import {comStyle} from "../styles/comStyle";
import MultiView from "../../component/multiview"
import ShareMerchantProduct from "../../ShareMerchantProduct"
import globalStyles from '../../core/styles'
import util from "../../core/util";
import ShareModule from "../../component/shareModule";


const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height

// 企业主页接龙
export default class GoodListByRealEstate extends NavView {
    constructor(props) {
        super(props)
        const { code } = props.navigation.state.params
        this.state = {
            list: [], // 商品list
            typeCode: null, // 玩法
            categoryCode: null, // 活动分组选择
            isStaff: false,
            isRefreshing: false,
            isShowEmpty: false,
            isSuccessAllData: false,
            isHandleRefresh: false,
            loadingStatus: 'loading',
            code: code,
            pageIndex: 1,
            pageLimit: 10,
            shareData: null,
            shareShow: false,
        }
        // 额外的筛选条件
        this.sortOrder = 'asc' // 顺序(desc:降序; asc:升序)
        this.sortType = '' // 排序(distance:距离; time:时间; hot:热度; store:商铺; product:产品; price:价格)
        this.selectTypeIndex = 'default'
        this.typeCodes='' // 玩法选择
    }

    componentDidMount() {
        this.initData()
    }
    render() {
        let { shareShow, shareData } = this.state
        return (
            <View style={comStyle.container}>
                <TitleBar leftView={this.getBackView()} titleView={'商品列表'}/>
                <MultiView status={this.state.loadingStatus} renderContentView={this.renderContentView}></MultiView>
                {/*{this.renderContentView()}*/}
                {
                    shareShow && shareData && shareData.merchant ?
                        this.shareShowView(): null
                }
            </View>

        );
    }
    renderContentView = () => {
        return (
            <View style={[comStyle.container]}>
                <PageClientFlatList
                    data={this.state.list}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.GoodItemView}
                    clientOnRefresh={this.clientOnRefresh}
                    getMoreClientList={this.getMoreClientList}
                    isShowEmpty={this.state.isShowEmpty}
                    numColumns={2}
                />
            </View>
        );
    }
    GoodItemView = (item, index) => {
        return (
            <View key={index} style={styles.ItemCard}>
                <MerchantDragonListItem data={item} onPressShare={this.onPressShare} openDetail={this.navGoodDetail}/>
            </View>
        )
    }
    shareShowView = () => {
        const { code, shareData, shareShow, isStaff } = this.state
        let shareImg = '';
        if (shareData && shareData.fileJson) {
            try {
                let file = util.jsonParse(shareData.fileJson)
                shareImg = file.illustration[0];
            } catch (e) {}
        }
        let infoContent = shareData ? shareData.description :"商品详情"
        let title = shareData ? shareData.title :"商品名称"

        if ( shareShow && shareData && shareData.merchant ) {
            return (
                <ShareModule
                    titleString={title}
                    descriptionString={infoContent}
                    imgUrl={shareImg}
                    isShow={shareShow}
                    type={'shopProduct'}
                    goBackKey={'GoodListByRealEstate'}
                    data={shareData}
                    bottomArray={[ '海报', '微信', '朋友圈', '链接']}
                    isStaff={isStaff}
                    eventCode={shareData.code}
                    activityType={shareData.typeCode}
                    userId={shareData.merchant.userId}
                    merchantCode={shareData.merchant.code}
                    cancle={() =>  this.setState({ shareShow: false })}/>
            )
        }
    }

    initData = () => {
        const { code } = this.state
        if (code !== '') {
            // 获取是否是该点员工
            if (api.d.user) {
                if (api.d.user.merchantCode && api.d.user.merchantCode == code) {
                    this.setState({isStaff:true},() => {
                        this.apiGetGoodList()
                    })
                } else {
                    api.clerk_apply_check_status(code, api.d.user.id, this.clerkStatusSuccess, () => {
                        this.apiGetGoodList()
                    })
                }
            } else {
                this.apiGetGoodList()
            }
        }
    }

    clerkStatusSuccess = (status, resultCode, message, data) => {
        let isStaff = false
        if (data == 0 || data == 1 || data == 2) {
            isStaff = true
        }
        this.setState({
            isStaff: isStaff
        }, () => {
            this.apiGetGoodList()
        })
    }

    apiGetGoodList = (data) => {
        let { pageIndex, pageLimit } = this.state
        let params = {
            pageIndex: pageIndex,
            pageLimit: pageLimit,
            merchantCode: this.state.code,
            storeCode: this.state.code,
            typeCodes: JSON.stringify(['original','universalRebate'])
        }

        // if (this.state.isStaff) {
        //     if (this.selectTypeIndex == 'typeCode' && (this.typeCodes == 'original' || this.typeCodes == 'inreward' || this.typeCodes == 'universalRebate')) {
        //         params.typeCodes = JSON.stringify([this.typeCodes]);
        //     }else {
        //         params.typeCodes = JSON.stringify(['original', 'inreward', 'universalRebate']);
        //     }
        // } else {
        //     if (this.selectTypeIndex == 'typeCode' && (this.typeCodes == 'original' || this.typeCodes == 'universalRebate')) {
        //         params.typeCodes = JSON.stringify([this.typeCodes]);
        //     } else {
        //         params.typeCodes = JSON.stringify(['original','universalRebate']);
        //     }
        // }

        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        params.excludedProductTypeCodes = JSON.stringify(['estate'])

        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual', 'estate']);
            params.hidden = 0;
        }
        api.eventFastHomePage(params, this.eventPageSuccess, this.eventPageError);
    }
    eventPageSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
        })
        if (data) {
            if (data.list.length > 0) {
                let tempData = this.state.isHandleRefresh ? data.list: [...this.state.list, ...data.list]
                this.setState({
                    list: tempData,
                    isHandleRefresh: false
                })
            } else {
                if (this.state.pageIndex > 1) {
                    this.setState({
                        isSuccessAllData: true
                    })
                } else {
                    this.setState({
                        isShowEmpty: true
                    })
                }
            }
        }

    }
    eventPageError = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isGetMoreIng: false,
            isShowEmpty: true,
            isShowPageEmpty: true
        })
    }
    // data active
    getMoreClientList = () => {
        if (this.state.isRefreshing) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isHandleRefresh: false
        }, () => {
            this.apiGetGoodList()
        })
    }
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true
        }, () => {
            this.apiGetGoodList()
        })
    }
    onPressShare = (data) => {
        this.setState({shareShow: !this.state.shareShow, shareData: data})
    }
    // routers
    navGoodDetail = (data) => {
        if (data && data.code) {
            // 内部活动需要传递code过去
            // 操作埋点
            const { code, typeCode } = data
            let name = util.judgeIsEstate(data.product.typeCode)
            let options = {
                eventCode: data.code,
                scene: 'merchant',
                sceneDT: this.state.code ? this.state.code : '',
            }
            if (this.state.isStaff && api.d.user && api.d.user.code) {
                options.clerk_code = api.d.user.code
            }

            let externData = data.product.typeCode === 'estate'?  {
                eventCode: code,
                typeCode: data.product.typeCode,
                navigation:this.props.navigation
            }: {navigation:this.props.navigation}
            // 操作埋点
            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', externData);
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(data.product.typeCode),
                    options: externData
                })
            }

            // if (Platform.OS === 'ios') {
            //     if(this.state.isStaff && api.d.user && api.d.user.code){
            //         this.props.navigation.push(name, Object.assign(options, externData))
            //     } else {
            //         this.props.navigation.push(name, Object.assign(options, externData))
            //     }
            // }else {
            //     if (this.state.isStaff && api.d.user && api.d.user.code) {
            //         this.openView(name, Object.assign(options, externData))
            //     } else {
            //         this.openView(name, Object.assign(options, externData))
            //     }
            //
            // }
        }
    }


}
const styles = StyleSheet.create({
    ItemCard: {
        width:Display.w1(165),
        margin: Display.w1(10)
    }
})
