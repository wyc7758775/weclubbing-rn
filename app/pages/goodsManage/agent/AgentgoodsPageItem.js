/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Linking, StyleSheet} from "react-native";

import Toast from "react-native-root-toast";

import press from "../../../core/press";
import styles from "../../../core/styles";
import api from "../../../core/api";
import util from "../../../core/util";
import Display from "../../../core/Display";

import ButtonSubmitTask from "../../../component/ButtonSubmitTask";
import TextView from "../../../component/TextView";

import MessagePushServiceReceive from "../../../noticemessege/MessagePushServiceReceive";
//import AnalyticsUtil from "../../../AnalyticsUtil"
// components
import {OptionButtonView, GoodHeaderView, GoodInfoView} from '../components/partComponent'
import {getMaxAndMin} from "../../../group/config/util"
import ArrowRight from "../../../component/ArrowRight";


export default class AgentGoodsPageItem extends Component<{}> {

    constructor(props) {
        super(props);
        let priceChanged = 0
        if (this.props.data && this.props.data.priceChanged) {
            if (this.props.data.priceChanged === 1) {
                priceChanged = 1;
            }
        }
        const {permissionData, permissionCode} = this.props
        this.state = {
            bShowMore: false,
            data: this.props.data ? this.props.data : null,
            priceChanged: priceChanged,
            permissionData: permissionData,
            permissionCode: permissionCode
        }
    }

    static defaultProps = {
        data: null,
        bHaveHead: false,
        bHaveFoot: false,
        onPressShowMore: null,
        merchantData: null
    }

    props: {
        data: any,
        bHaveHead: PropTypes.bool,
        bHaveFoot: PropTypes.bool,
        onPressShowMore: PropTypes.func,
        merchantData: any,
    }

    openProductStore = () => {
        if (api.d.user && this.props.data && this.props.data.product && this.props.data.product.store) {
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: "GuideRealEstate",
                options: {userId: api.d.user.id, code: this.props.data.product.storeCode}
            });
            //util.touchRouterWechat(this.props.data.product.storeCode,'home',  {userId:api.d.user.id, code:this.props.data.product.storeCode});
        }
        this.hideShowMore()
    }

    hideShowMore = () => {
        this.setState({bShowMore: false});
    }

    btnShowMore = () => {
        if (!this.state.bShowMore && this.props.onPressShowMore) {
            this.props.onPressShowMore();
        }
        this.setState({bShowMore: !this.state.bShowMore});
    }

    eventCodeStatusSuccess = (status, resultCode, message, data) => {
        if (this.props.onPrressContent) {
            this.props.onPrressContent()
        }
        this.props.onPress && this.props.onPress()
        if (this.props.data.status == 2 || this.props.data.status == 4) {
            Toast.show('上架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            var data = this.props.data;
            data.status = 1;
            this.setState({data: data});
        } else {
            var data = this.props.data;
            data.status = 2;
            this.setState({data: data});
            Toast.show('下架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    };

    eventCodeStatusError = (status, resultCode, message, data) => {
        if (this.props.onPrressContent) {
            this.props.onPrressContent()
        }
        if (this.props.data.status == 2 || this.props.data.status == 4) {
            Toast.show('上架失败，' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('下架失败，' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    filterGoodInfo = (data) => {
        // 1. 商品名字
        let title = data.title ? data.title : ''
        if (data.product && data.product.name) {
            title = data.product.name
        }
        // 2. 商品主图
        let image = null;
        try {
            if (data.fileJson && data.fileJson.length > 0) {
                let file = JSON.parse(data.fileJson);
                image = api.toSource(file.illustration[0])
            } else if (data.product) {
                let file = JSON.parse(data.product.fileJson);
                image = api.toSource(file.illustration[0]);
            }
        } catch (e) {
        }


        // 3. 单价 或者 价格区间
        let minPrice = data.minPrice
        let maxPrice = data.maxPrice
        let stringPrice = util.fen2yuan(minPrice, true)
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true)
        }
        // 如果是有sku的字段的话就便利来获取价格区间或者最低价格
        if (data.product && data.product.skus) {
            let sku = data.product.skus
            stringPrice = getMaxAndMin(sku)
        }
        // 4. 截止时间
        let strEndTime = data.endTime ? util.getEndTimeSrt(data.endTime,null, '活动').strEndTime : "未设定截止时间"
        // 5. 被强制下架的原因
        let currentAuditEventSub = data.currentAuditEventSub

        let strStatusOp = "";
        let auditReasonName = '';
        if (data.status == 1) {
            strStatusOp = "下架";
        } else if (data.status == 2) {
            strStatusOp = "上架";
        } else if (data.status == 4) {
            strStatusOp = "上架";
        }

        // 6.商品或者货源下架管理
        let strStatus = ""
        let productStrStatus = ""
        if (data.status == 1) {
        } else if (data.status == 2) {
            strStatus = "已下架";
        } else if (data.status == 3) {
            strStatus = "已过期";
        } else if (data.status == 4) {
            strStatus = "商品被下架";
            if (currentAuditEventSub) {
                auditReasonName = currentAuditEventSub.reasonName
            }
        }

        let productState = data.product.status
        if (productState == 1) {
        } else if (productState == 2) {
            productStrStatus = "货源已下架"
        } else if (productState == 3) {
            productStrStatus = "货源已过期"
        } else if (productState == 4) {
            productStrStatus = "货源被下架"
        }
        // 7. 商品的类型
        let productImg = null
        let productStr = ''
        let productStrColor = global_mainColor.mainColor
        if (data.product) {
            if (util.getTypeCodeType(data.product.typeCode) == 'EntityProduct') {
                productImg = <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                    source={require('../../../img/merchant/group/productE.png')}/>
                productStr = '实体商品';
            } else if (util.getTypeCodeType(data.product.typeCode) == 'VirtualProduct') {
                productImg = <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                    source={require('../../../img/merchant/group/productV.png')}/>
                if (data.product.typeCode == 'deposit') {
                    productStr = '虚拟商品·定金'
                } else {
                    productStr = '虚拟商品'
                }
                productStrColor = "#ffd971"
            }
        }
        if (data.product.typeCode === 'estate') {
            productImg = <Image
                style={{width: Display.w1(56), height: Display.w1(20)}}
                source={require('../../../RealEstate/images/estateIcon.png')}></Image>
            productStr = ''

        }
        return {
            title: title,
            image: image,
            stringPrice: stringPrice,
            strEndTime: strEndTime,
            auditReasonName: auditReasonName,
            currentAuditEventSub: currentAuditEventSub,
            status: data.status,
            strStatusOp: strStatusOp,
            strStatus: strStatus,
            productStrStatus: productStrStatus,
            productImg: productImg,
            productStr: productStr,
            productStrColor: productStrColor
        }
    }

    render() {
        let data = this.props.data
        if (!data || !data.product) {
            return null;
        }
        let {
            title, image, stringPrice, strEndTime, currentAuditEventSub, status,
            auditReasonName, strStatusOp, strStatus, productStrStatus, productImg, productStr, productStrColor
        } = this.filterGoodInfo(data)
        let {bHaveHead, bHaveFoot, currentGoodStatus} = this.props
        let isShowBg = currentGoodStatus === '待发布' || currentGoodStatus === '待审核' ? false : true

        const lineStyle = {
            borderTopWidth: Display.w1(1),
            borderColor: 'rgba(240, 240, 240, 0.8)',
            borderStyle: 'solid'
        }
        return (
            <TouchableOpacity
                style={[lineStyle, {
                    width: currentGoodStatus === '代理在售' ? null : Display.w1(343),
                    marginLeft: Display.w1(16),
                    paddingHorizontal: currentGoodStatus === '代理在售' ? null : Display.w1(12),
                    paddingTop: Display.w1(12),
                    backgroundColor: "#ffffff",
                    borderRadius: Display.w1(10),
                    marginTop: !bHaveHead ? Display.w1(10) : 0,
                    overflow: 'hidden'
                }]}
                onPress={press.onPress(this.navGoodDetail)} activeOpacity={0.9}>
                {
                    /*商家信息*/
                    !bHaveHead && data.product && data.product.store ?
                        <TouchableOpacity style={[styles.line, styles.middle, {marginBottom: Display.w1(12)}]}
                                          onPress={press.onPress(this.openProductStore)}>
                            {
                                data.product.store.bgUrls && data.product.store.bgUrls[0] ?
                                    <Image style={{
                                        width: Display.w1(18),
                                        height: Display.w1(18),
                                        borderRadius: Display.w1(9)
                                    }}
                                           source={api.toSource(data.product.store.bgUrls[0])}/>
                                    : null
                            }

                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                // width: Display.w1(140),
                                marginLeft: Display.w1(10),
                                marginRight: Display.w1(4)
                            }} ellipsizeMode={"tail"} numberOfLines={1}>{data.product.store.name}</TextView>
                            <ArrowRight width={Display.w1(6)} height={Display.w1(9)} stroke={'#c7c7c7'}/>
                            <View style={styles.flex}/>
                        </TouchableOpacity>
                        : null
                }
                {
                    // 商品类别-实体商品/虚拟商品
                    data.product ?
                        <GoodHeaderView
                            product={data.product}
                            productImg={productImg}
                            productStr={productStr}
                            productStrColor={productStrColor}
                            extraData={data.product.typeCode === 'estate' ? true : false}
                        /> : null
                }
                <GoodInfoView
                    currentGoodStatus={this.props.currentGoodStatus}
                    isShowBg={isShowBg}
                    image={image}
                    strStatus={strStatus}
                    title={title}
                    stringPrice={stringPrice}
                    strEndTime={strEndTime}
                    typeCodeName={data.typeCodeName}
                    typeCode={data.product ? data.product.typeCode : null}
                    addressType={data.addressType ? data.addressType : null}
                    priceChanged={this.state.priceChanged}
                    productStrStatus={productStrStatus}
                    data={data}
                />
                <View>
                    {
                        auditReasonName.length > 0 ?
                            <TextView style={{
                                fontSize: 10,
                                color: '#fb5c56',
                                marginTop: Display.w1(5)
                            }}>下架原因：{auditReasonName}</TextView>
                            : null
                    }
                    {/*物流模板变动被下架原因*/}
                    {
                        this.props.data.status == 2 && this.props.data.memo && this.props.data.memo.length > 0 ?
                            <TextView style={{
                                fontSize: 10,
                                color: '#fb5c56',
                                marginTop: Display.w1(5)
                            }}>{this.props.data.memo}</TextView>
                            : null
                    }
                    {/* 状态为5的情况 */}
                    {
                        this.props.data.status == 5 ? <TextView style={{
                            fontSize: 10,
                            color: '#fb5c56',
                            marginTop: Display.w1(5)
                        }}>
                            待客服审核
                        </TextView> : null
                    }
                </View>
                <View style={pageStyles.line}></View>
                {
                    this.optionToGoodView({
                        totalNum: data.totalNum,
                        typeCode: data.product ? data.product.typeCode : null
                    })
                }
                <View style={{height: Display.w1(12)}}/>
                {
                    this.state.bShowMore ?
                        this.moreOptionView({
                            strStatusOp: strStatusOp,
                            typeCode: data.typeCode,
                            eventCode: data.code,
                            status
                        })
                        : null
                }
            </TouchableOpacity>
        )
    }

    optionToGoodView = ({totalNum = 0, typeCode = ''}) => {
        // 已下架：销售量、编辑、更多 || 待发布：一键发布、退出代理 || 待审核：查看详情、取消申请
        const {currentGoodStatus} = this.props
        const segSpaceView = <View style={{flex: 1}}/>
        const totalNumView = <TextView style={pageStyles.mainFont}>{'销售量：' + totalNum}</TextView>
        const releaseButton = <OptionButtonView activeStatus={true} status={'一键发布'} pas={'main'}
                                                optionHandle={this.optionHandle}/>
        const exitAgentButton = <OptionButtonView status={'退出代理'} pas={'minor'} optionHandle={this.optionHandle}/>
        const navDetailButton = <OptionButtonView status={'查看详情'} pas={'minor'} optionHandle={this.optionHandle}/>
        const cancelApplyButton = <OptionButtonView status={'取消申请'} pas={'minor'} optionHandle={this.optionHandle}/>
        const editedGoodButton = <OptionButtonView status={'编辑'} pas={'minor'} optionHandle={this.optionHandle}/>
        const RelateIm = <OptionButtonView status={'联系代理'} pas={'minor'} optionHandle={this.optionHandle}/>
        const optionMoreButton = <TouchableOpacity
            style={[styles.centerView, pageStyles.moreButtonBox]} onPress={press.onPress(this.btnShowMore)}>
            <TextView style={pageStyles.moreFont}>更多</TextView>
        </TouchableOpacity>
        return (
            <View style={{marginTop: Display.w1(12)}}>
                {
                    currentGoodStatus === '待发布' ?
                        <View style={[styles.line, styles.middle]}>
                            {segSpaceView}
                            {releaseButton}
                            {exitAgentButton}
                        </View> : currentGoodStatus === '待审核' ?
                            <View style={[styles.line, styles.middle]}>
                                {segSpaceView}
                                {navDetailButton}
                                {cancelApplyButton}
                            </View> : currentGoodStatus === '代理在售' ?
                                <View style={[styles.line, styles.middle, {paddingRight: Display.w1(15)}]}>
                                    {totalNumView}
                                    {segSpaceView}
                                    {RelateIm}

                                </View> :
                                <View style={[styles.line, styles.middle]}>
                                    {totalNumView}
                                    {segSpaceView}
                                    {editedGoodButton}
                                    {optionMoreButton}
                                </View>
                }
            </View>
        )
    }

    moreOptionView = ({strStatusOp, typeCode, eventCode, status}) => {
        return (
            <View style={[styles.absolute, {right: 0, bottom: Display.w1(35), padding: 5}]}>
                <View style={[pageStyles.moreBox]}>
                    {
                        status == 5 ? null : <View style={{
                            height: 1,
                            backgroundColor: '#eeeeee',
                            marginLeft: Display.w1(12),
                            marginRight: Display.w1(12)
                        }}/>
                    }
                    {
                        status == 5 ? null : <TouchableOpacity style={[styles.centerView, {height: Display.w1(40)}]}
                                                               onPress={press.onPress(this.btnStatus)}>
                            <TextView style={{fontSize: 12, color: '#202020'}}>{strStatusOp}商品</TextView>
                        </TouchableOpacity>
                    }

                    <View style={{
                        height: 1,
                        backgroundColor: '#eeeeee',
                        marginLeft: Display.w1(12),
                        marginRight: Display.w1(12)
                    }}/>
                    <TouchableOpacity style={[styles.centerView, {height: Display.w1(40)}]}
                                      onPress={press.onPress(this.btnDel, {typeCode: typeCode, eventCode: eventCode})}>
                        <TextView style={{fontSize: 12, color: '#FF3B30'}}>{'删除商品'}</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

    // apis
    apiDeleteGood = (data) => {
        if (data.typeCode == 'original') {
            api.originalEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode == 'inreward') {
            api.inrewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode == 'universalRebate') {
            api.rebateEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode == 'reward') {
            //删除旧版活动
            api.rewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode == 'discount') {
            //删除旧版活动
            api.discountEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }
    }
    eventCancelSuccess = (status, resultCode, message, data) => {
        if (this.props.onPress) {
            this.props.onPress();
        }
        this.props.onPrressContent && this.props.onPrressContent()
        Toast.show('删除成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    eventCancelError = (status, resultCode, message, data) => {
        this.props.onPrressContent && this.props.onPrressContent()
        Toast.show('删除失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    isEstateHandle = () => {
        if (this.props.data.product.typeCode === 'estate') {
            Toast.show('房地产项目请到PC端进行相关操作', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return false
        }
        return true
    }
    optionHandle = ({status, activeStatus}) => {
        if (!activeStatus) return
        switch (status) {
            case '编辑':
                if (!this.isEstateHandle()) return
                this.btnEdit()
                break
            case '一键发布':
                if (!this.isEstateHandle()) return
                this.btnRelateAgentGood()
                break
            case '退出代理':
                if (!this.isEstateHandle()) return
                this.btnExtAgentApply()
                break
            case '查看详情':
                this.navProductList()
                break
            case '取消申请':
                if (!this.isEstateHandle()) return
                this.btnExtAgentApply()
                // this.btnCancelAllAgentApply()
                break
            case '联系代理':
                this.sendMessage()
                break
            default:
                break
        }
    }
    // 复制帆布 - 先item返回的数据是不够的，所以必须在点击之后就调取接口的参数再进行跳转才能实现功能
    btnCopyProductNew = () => {
        if (this.props.data) {
            //操作埋点
            //AnalyticsUtil.eventCount('agent_copy_send');

            if (this.props.data.status == 2 || this.props.data.status == 4) {
                Toast.show('请先上架再发布', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else if (this.props.data.product.status == 2 || this.props.data.product.status == 4) {
                Toast.show('该商品的货源已下架', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else if (this.props.data.product.status == 3) {
                Toast.show('该商品的货源已过期', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            this.apiGoodInfo()

        }
    }
    apiGoodInfo = () => {
        api.getEventProductInfo(this.props.data.code, this.getGoodInfoSuccess, this.getGoodInfoError)
    }
    getGoodInfoSuccess = (status, resultCode, message, data) => {
        console.log('商品详情：', data)
        if (data) {
            this.agentGooddata = data
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'ActivityTypeSelect',
                options: {onPress: this.agentGoodSelectOnPress}
            });
            this.btnShowMore();
        }
    }
    agentGoodSelectOnPress = (type) => {
        if (this.agentGooddata) {
            DeviceEventEmitter.emit('NavView',
                {
                    func: 'navigate',
                    name: 'ProductActivityNew',
                    options: {
                        merchantData: this.props.permissionData,
                        activityType: type,
                        productData: this.agentGooddata.product,
                        title: this.agentGooddata.name,
                        description: this.agentGooddata.description
                    }
                })
        }
    }
    // 一键发布
    btnRelateAgentGood = () => {
        if (this.props.data) {
            let data = this.props.data
            let productState = data.product.status
            if (productState == 1) {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ActivityTypeSelect',
                    options: {
                        onPress: this.activityTypeSelectOnPress,
                        data: this.props.data.product,
                        sendSourGoodType: '代理'
                    }
                })
            } else {
                Toast.show('货源状态异常无法发布', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            }
        }
    }
    activityTypeSelectOnPress = (type) => {
        if (this.props.data) {
            DeviceEventEmitter.emit('NavView',
                {
                    func: 'replace', // replace
                    name: 'ProductActivityNew',
                    options: {
                        merchantData: this.props.permissionData,
                        activityType: type,
                        productData: this.props.data.product,
                        title: this.props.data.name,
                        description: this.props.data.description,
                        currentHandle: '一键发布',
                        sendSourGoodType: '代理'
                    }
                })
        }
    }
    // 退出代理
    btnExtAgentApply = () => {
        util.AlertDialog('提示', '是否退出该商品的代理商代理', this.productAgentExit)
    }
    productAgentExit = () => {
        // productAgentCode
        let params = {
            productAgentCode: this.props.data ? this.props.data.code : null
            // agentCode: this.props.data ? this.props.data.agentCode : null,
            // productCode: this.props.data && this.props.data.product ? this.props.data.product.code : null
        }
        // console.log('退出带来参数', params)
        api.productAgentCancelAgent(params, this.rejectSuccess, this.rejectError)
    }
    rejectSuccess = (status, resultCode, message, data) => {
        // console.log(data)
        Toast.show('退出代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        DeviceEventEmitter.emit('exitAgentGoodSuccess')
    }
    rejectError = (status, resultCode, message, data) => {
        Toast.show('退出代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
    }
    // 取消申请 该商品的申请
    btnCancelAllAgentApply = () => {
        // 操作埋点
        // //AnalyticsUtil.eventCount('agent_apply_to_exit_agent')
        // util.AlertDialog('提示', '是否取消该商铺所有代理', this.productAgentCancel)
        util.AlertDialog('提示', '是否取消该商品的申请', this.productAgentCancel)
    }
    productAgentCancel = () => {
        const data = this.props.data;
        if (data && api.d.user) {
            if (this.props.permissionCode) {
                api.productAgentCancelAll({
                    agentCode: this.props.permissionCode,
                    storeCode: data.storeCode
                }, this.productAgentCancelAllSuccess, this.productAgentCancelAllError);
            } else {
                api.productAgentCancelAll({
                    agentCode: api.d.user.merchantCode,
                    storeCode: data.storeCode
                }, this.productAgentCancelAllSuccess, this.productAgentCancelAllError);
            }
        }
    }
    productAgentCancelAllSuccess = (status, resultCode, message, data) => {
        Toast.show('取消代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("GroupForAgency");
    }
    productAgentCancelAllError = (status, resultCode, message, data) => {
        Toast.show('取消代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    btnEdit = () => {
        if (this.props.data) {
            //操作埋点
            //AnalyticsUtil.eventCount('agent_edit');

            // if (this.props.data.status == 1) {
            //     Toast.show('需要下架商品才能进行编辑', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //     return;
            // }
            if (this.props.data.product.status == 2 || this.props.data.product.status == 4) {
                Toast.show('该商品的货源已下架', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else if (this.props.data.product.status == 3) {
                Toast.show('该商品的货源已过期', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ActivityEdit',
                    options: {data: this.props.data, editeType: '代理商品'}
                });
            }
        }
        this.hideShowMore();
    }
    btnShowMore = () => {
        if (!this.state.bShowMore && this.props.onPressShowMore) {
            this.props.onPressShowMore();
        }
        this.setState({bShowMore: !this.state.bShowMore});
    }
    // 上下架
    btnStatus = () => {
        if (!this.isEstateHandle()) return
        if (this.props.onPressLoading) {
            this.props.onPressLoading()
        }
        if (this.props.data) {
            var status = (this.props.data.status == 2 || this.props.data.status == 4) ? 1 : 2;
            api.eventUpdateStatus(this.props.data.code, status, this.eventCodeStatusSuccess, this.eventCodeStatusError);
            this.btnShowMore();

            if (status == 2) {
                //操作埋点
                //AnalyticsUtil.eventCount('agent_lower');
            }
        }
    }
    btnDel = (data) => {
        //操作埋点
        //AnalyticsUtil.eventCount('agent_del');
        if (!this.isEstateHandle()) return
        util.AlertDialog('提示', '是否删除此商品', () => {
            this.deleteGood(data)
        })
    }
    deleteGood = (data) => {
        this.props.onPressLoading && this.props.onPressLoading()
        this.apiDeleteGood(data)
        this.hideShowMore();
    }
    // routers
    navGoodDetail = () => {
        const {currentGoodStatus} = this.props
        if (this.props.data) {
            const {onshelfCode} = this.props.data
            let params = {
                onshelfCode: onshelfCode,
            }
            this.setState({
                priceChanged: 0
            })
            api.setPriceChangedReaded(params,
                (status, resultCode, message, data) => {
                    MessagePushServiceReceive.messageReq()
                },
                (status, resultCode, message, data) => {
                }
            )
            if (currentGoodStatus === '待发布' || currentGoodStatus === '待审核') {
                let options = {permissionCode: this.state.permissionCode}
                if (this.props.data.product.typeCode === 'estate') {
                    options.productCode = this.props.data.product.code
                } else {
                    options.data = this.props.data.product
                }
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'GroupGoodsDetail',
                    options: options
                })
            } else {
                //AnalyticsUtil.eventCount('self_goods_details')
                const {code, typeCode} = this.props.data
                let externData = this.props.data.product.typeCode === 'estate' ? {
                    eventCode: code,
                    typeCode: typeCode
                } : {}
                let options = Object.assign({data: this.props.data}, externData)
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(this.props.data.product.typeCode),
                    options: options
                })

                // if(this.props.data.merchant){
                //     util.touchRouterWechat(this.props.data.merchant.merchantCode, 'event', options);
                // }else{
                //     DeviceEventEmitter.emit('NavView', {
                //         func: 'navigate',
                //         name: util.judgeIsEstate(this.props.data.product.typeCode),
                //         options: options
                //     })
                // }
            }
        }

        this.hideShowMore()
    }
    navProductList = () => {
        const {product} = this.props.data
        if (product) {
            let options = {}
            if (product.typeCode === 'estate') {
                options.productCode = product.code
            } else {
                options.data = product
                options.permissionCode = this.state.permissionCode
            }
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'GroupGoodsDetail',
                options: options
            })
        }

        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: 'GroupGoodsDetail',
            options: {data: this.props.data.product, permissionCode: this.state.permissionCode}
        });
        // DeviceEventEmitter.emit('NavView',
        //     {
        //         func: 'navigate',
        //         name: 'GroupApplicationForAgencyApply',
        //         options: {
        //             data: this.props.data.product,
        //             permissionData: this.state.permissionData,
        //             permissionCode: this.state.permissionCode
        //         }
        //     })
    }
    sendMessage = () => {
        // let userId = api.d.user? api.d.user.id: ''
        let userId = this.props.data.merchant ? this.props.data.merchant.userId : ''
        let nickName = this.props.data.merchant ? this.props.data.merchant.name : ''
        util.sendMessege(userId, this.canTouch, nickName)
    }
    canTouch = () => {
    }
}

const pageStyles = StyleSheet.create({
    goodCard: {
        width: Display.w1(343),
        backgroundColor: "#ffffff",
        marginLeft: Display.w1(16),
        marginRight: Display.w1(16),
        paddingLeft: Display.w1(12),
        paddingRight: Display.w1(12),
        borderRadius: 10
    },
    line: {width: Display.w1(319), height: 1, backgroundColor: "#f0f0f0", marginTop: Display.w1(12)},
    moreButton: {paddingHorizontal: Display.w1(7), height: Display.w1(28), marginLeft: Display.w1(13)},
    moreBox: {
        width: Display.w1(75), backgroundColor: '#fff', borderRadius: 3, borderColor: "#eeeeee",
        shadowColor: "rgba(128, 128, 128, 0.5)",
        shadowOffset: {width: 2, height: 2},
        shadowOpacity: 1,
        shadowRadius: 3,
        elevation: 2,
    },
    goodNameBox: {fontSize: 14, color: "#37424D", width: Display.w1(215), lineHeight: Display.w1(20)},
    moreButtonBox: {
        paddingHorizontal: Display.w1(7),
        height: Display.w1(28),
        marginLeft: Display.w1(13)
    },
    moreFont: {fontSize: util.displayFontSizeLock(12), color: '#202020'}
})
