import React, { Component } from 'react';
import {
    View, Text, TouchableOpacity, Image, DeviceEventEmitter, Alert, FlatList, Dimensions
} from 'react-native'
// 1. components
import TitleBar from '../../component/TitleBar'
import NavView from "../../core/NavView"
import TextView from "../../component/TextView"
import SearchCard from "../businessManage/components/SearchCard"
import CopartnerItem from './components/copartnerItem'
import MultiView from "../../component/multiview"
import NomalEmpty from "../../empty/NomalEmpty"
import MainMineMessageMgr from "../../noticemessege/MainMineMessageMgr"

// 2. tools
import { releatJosStyles, headerStyles, coparnersStyles } from './styles/TeamMangeIndex'
import comStyles from "../../core/styles"
import api from "../../core/api"
import Display from '../../core/Display'
import LinearGradient from "react-native-linear-gradient"
const { height, width } = Dimensions.get('window')

// 3. apis
import IndustryConstant from "../../industry/IndustryConstant"
import { getClientsListByMerchantId, getOrderSale } from '../../core/api/TeamManage/index'
// 4. modules
import ShareInvitationStaff from './modules/shareWechat'
import * as Username from "../../Username"
import util from "../../core/util"

export default class TeamManageIndex extends NavView {
    _keyExtractor = (item, index) => item.name + 'index' + index + index;
    constructor(props) {
        super(props)
        this.state = {
            orderAmount: 0, // 订单总金额
            orderCount: 0, // 订单数
            merchantInfo: props.navigation.state.params ? props.navigation.state.params.merchantInfo : null,
            loadingStatus: 'loading',
            apiGetSaleBankData: {
                storeCode: api.d.user ? api.d.user.merchantCode : "",
                orderBy: 'orderAmount',
                beginDate: null,
                endDate: null,
                searchKey: null,
                rank: 'desc',
                pageIndex: 1,
                pageLimit: 5
            },
            apiGetSaleData: {
                storeCode: api.d.user ? api.d.user.merchantCode : ""
            },
            clientsData: [],
            totalNumber: '',
            isShowEmpty: false,
            jobAdCount:MainMineMessageMgr.getJobAdCount(api.d.personalMsgTipsData),
        }
    }
    componentWillMount() {
        this.updateTeamManage = DeviceEventEmitter.addListener('updateTeamManage', () => {
            this.apiGetOrderSale()
            this.apiGetSaleBank()
        })
        this.listenerJobAdCount = DeviceEventEmitter.addListener('msgCenter_jobAdCount', (e) => {
            this.setState({jobAdCount: e})
        })
        this.apiGetOrderSale()
        this.apiGetSaleBank()
    }
    componentWillUnmount() {
        this.updateTeamManage && this.updateTeamManage.remove();
        this.listenerJobAdCount && this.listenerJobAdCount.remove();
    }

    render() {
        return (
            <View  style={{flex: 1}}>
                {
                    this.renderView()
                }
            </View>
        )
    }
    renderView = () => {
        const rightView =
            <TouchableOpacity onPress={() => this.navHtmlContent()} style={[comStyles.line, comStyles.middle, { paddingRight: Display.w1(10) }]}>
                <Image source={require("../../img/icon/help.png")} style={headerStyles.iconBox}></Image>
                <TextView style={[comStyles.fontDeep14, { marginLeft: 4 }]}>团队说明</TextView>
            </TouchableOpacity>
        return (
            <View style={{flex: 1}}>
                <TitleBar leftView={this.getBackView()} titleView={'业务团队'} rightView={rightView}/>
                { this.HeaderView() }
                <MultiView status={this.state.loadingStatus} renderContentView={this.CopartnerList} />
                { this.ReleaseJob() }
            </View>
        )
    }
    // 1. headerView
    HeaderView = () => {
        let titleString = null
        let imageUrl = null
        if (this.state.merchantInfo) {
            if (this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
                imageUrl = util.resizeImg(this.state.merchantInfo.bgUrls[0], 500, 400, "fill")
            }

            titleString = Username.merchantName(this.state.merchantInfo) + "诚邀您的加入！"
        }
        const orderMenu = [
            {
                name: '累计销售(单)',
                value: this.state.orderCount
            },
            {
                name: '累计销售额(元)',
                value: util.fen2yuan(this.state.orderAmount)
            },
        ]
        const searchView =
            <View style={headerStyles.inTheMiddle}>
                <SearchCard
                autoFocus={false}
                isInput={false} placeHolder={'搜索合伙人姓名'} searchType={'search'} navSearch={this.navSearch}></SearchCard>
            </View>
        const orderScoreView =
            <View style={headerStyles.orderNumBox}>
                {
                    orderMenu.map((item, index) => {
                        return <View style={headerStyles.orderNumItem} key={index}>
                            <TextView style={[headerStyles.oraderFontname, headerStyles.fontWhite]}>
                                {item.value}
                            </TextView>
                            <TextView style={[headerStyles.oraderFontvalue, headerStyles.fontWhite]}>
                                {item.name}
                            </TextView>
                        </View>
                    })
                }

            </View>

        return (
            <View style={headerStyles.hederCard}>
                <LinearGradient colors={["#44A2FF", "#0080FF"]} style={headerStyles.headerBox}>
                    {
                        searchView
                    }
                    {
                        orderScoreView
                    }
                </LinearGradient>
                <ShareInvitationStaff
                    codeString={api.d.user ? api.d.user.merchantCode : null}
                    titleString={titleString}
                    onPress={()=>{this.setState({shareShow:false})}}
                    imgUrl={imageUrl}
                    role={3}
                    type="merchant_clerk"
                    id={api.d.user && api.d.user.merchantCode? api.d.user.merchantCode: ''}
                    userId={api.d.user.id}>
                </ShareInvitationStaff>
            </View>
        )
    }
    // 2. copartnerList
    CopartnerList = () => {
        return (
            <View style={[headerStyles.inTheMiddle, { flex: 1 }]}>
                <View style={[coparnersStyles.comparnersCard, headerStyles.cardShaodw]}>
                    <View>
                        <TextView style={[coparnersStyles.title]}>
                            旗下精英
                        </TextView>
                    </View>
                    <View style={[coparnersStyles.list, { flex: 1 }]}>
                        <View style={coparnersStyles.numBox}>
                            <TextView style={coparnersStyles.numFont}>
                                {this.state.totalNumber}人
                            </TextView>
                        </View>
                        <View style={[coparnersStyles.listBox, { flex: 1 }]}>
                            {this.CopartnerListView()}
                        </View>
                    </View>
                    <View style={coparnersStyles.getmoreBox}>
                        <TouchableOpacity onPress={() => { this.navGetMoreCopartnerDetail() }}>
                            <TextView style={coparnersStyles.getmoreFont}>查看更多</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )
    }
    CopartnerListView = () => {
        return (
            <View style={{ flex: 1 }}>
                <FlatList
                    data={this.state.clientsData}
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) =>
                        <CopartnerItem data={item} navRouter={this.navCopartnerDetail} index={index}></CopartnerItem>
                    }
                    ListEmptyComponent={
                        <TouchableOpacity style={[comStyles.centerView]}>
                          {
                            this.state.isShowEmpty === 0 ?
                                <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                          }
                        </TouchableOpacity>
                      }
                />
            </View>
        )
    }
    ReleaseJob = () => {
        return (
            <View>
                <TouchableOpacity onPress={() => this.realeaseOption()} style={releatJosStyles.releaseBox}>
                    <Image style={releatJosStyles.releaseImg} source={require("../../img/merchant/recruitAds.png")}></Image>
                    <View style={[comStyles.absolute, releatJosStyles.releaseText, comStyles.left]}>
                        <TextView style={[comStyles.fontWhiteTitle16, {fontSize: 18}]}>发布招聘合伙人广告</TextView>
                        {
                            this.state.jobAdCount > 0 ?
                                <View style={[comStyles.centerView, releatJosStyles.releaseFontBox]}>
                                    <TextView style={[comStyles.fontBlue10]}>立即发布</TextView>
                                </View>
                                :
                                <View style={[comStyles.centerView, releatJosStyles.releaseFontBoxBig]}>
                                    <TextView style={[comStyles.fontBlue14]}>立即发布</TextView>
                                </View>
                        }
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
    // apis
    // —————————获取旗下精英—————————
    apiGetSaleBank = () => {
        getClientsListByMerchantId(this.state.apiGetSaleBankData, this.merchantNewSuccess, this.merchantNewError)
    }
    merchantNewSuccess = (status, resultCode, message, data) => {
        console.log('旗下精英：', data)
        if (data) {
            this.setState({
                clientsData: data.list,
                totalNumber: data.count,
                loadingStatus: 'content'
            })
            if ( data.list.length === 0 ) {
                this.setState({
                    isShowEmpty: true
                })
            }
        }
    }
    merchantNewError = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content'
        })
    }
    // ----------获取 累计销售（单）和累计销售额（元）---------------
    apiGetOrderSale = () => {
        getOrderSale(this.state.apiGetSaleData, this.orderSaleSuccess, this.orderSaleError)
    }
    orderSaleSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({
                orderAmount: data.orderAmount, // 订单总金额
                orderCount: data.orderCount, // 订单数
            })
        }
    }
    orderSaleError = (status, resultCode, message, data) => {
    }
    // data active
    realeaseOption = () => {
        if (this.state.merchantInfo) {
            if (this.state.merchantInfo.status == 1 || this.state.merchantInfo.status == 3) {
                this.openView("TeamRecruitManage", { merchantInfo: this.state.merchantInfo })
            }
        }
    }
    // routers
    navSearch = () => {
        this.openView("CopartnerListByMore")
    }
    navHtmlContent = () => {
        this.openView('HtmlContent', { content: { title: '团队说明', url: IndustryConstant.link_groupIntroduce } });
    }
    navGetMoreCopartnerDetail = () => {
        this.openView('CopartnerListByMore')
    }
    navCopartnerDetail = (copartnerInfo) => {
        this.openView('CopartnerDetailByCompany', {copartnerInfo})
    }
}
