import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, Image, TouchableOpacity, DeviceEventEmitter, Linking, StyleSheet, requireNativeComponent } from "react-native";

import Toast from "react-native-root-toast";

import press from "../../../core/press";

import styles from "../../../core/styles";
import api from "../../../core/api";
import util from "../../../core/util";

import ImageCache from "../../../component/ImageCache";
import TextView from "../../../component/TextView";
import Display from "../../../core/Display";
import service from '../assets/api'


class SelfSellingGoodsItem extends React.PureComponent<{}> {

    constructor(props) {
        super(props)
        this.sourceTypeName = "货源"

        this.state = {
            bShowMore: false,
            data: this.props.data ? this.props.data : null,
            currentHandle: null, // 当前选择的操作：复制发布、编辑
            originActiveType: null // 原本的商品类型
        };

    }

    static defaultProps = {
        data: null,
        onPressShowMore: null,
        permissionData: null,
        onPress: null,
    };

    props: {
        data: any,
        onPressShowMore: PropTypes.func,
        permissionData: any,
        onPress: PropTypes.func,
    }


    render() {
        let data = this.props.data
        if (!data) {
            return null
        }
        let title = data.title ? data.title : ''

        let price = 0;
        if (data && data.price) {
            price = util.fen2yuan(data.price);
        }

        let image = null
        try {
            if (data.fileJson && data.fileJson.length > 0) {
                var file = JSON.parse(data.fileJson)
                if (file.illustration && file.illustration[0]) {
                    image = api.toSource(file.illustration[0])
                }
            }
        } catch (e) { }


        let strEndTime = "未设定截止时间";
        if (data.endTime) {
            strEndTime = util.getEndTimeSrt(data.endTime, null, '活动').strEndTime
        }

        // 按钮上架下架的状态 1 -> 下架 || 2 4 -> 上架
        let strStatusOp = data.status === 1 ? '下架' : '上架'

        // 审核状态
        let currentAuditEventSub = data.currentAuditEventSub // 下架的原因

        let strStatus = ""
        let auditReasonName = ''
        if (data.status == 1) {
        } else if (data.status == 2) {
            strStatus = "已下架";
        } else if (data.status == 3) {
            strStatus = "已过期";
        } else if (data.status == 4) {
            strStatus = "商品被下架" // 客户下架
            if (currentAuditEventSub) {
                auditReasonName = currentAuditEventSub.reasonName;
            }
        }
        var productState = data.product.status
        if (productState == 1) {
        } else if (productState == 2) {
            strStatus = this.sourceTypeName + "已下架"
        } else if (productState == 3) {
            strStatus = this.sourceTypeName + "已过期"
        } else if (productState == 4) {
            strStatus = this.sourceTypeName + "被下架"
        }

        // 单价 或者 价格区间
        let minPrice = data.minPrice
        let maxPrice = data.maxPrice
        let stringPrice = util.fen2yuan(minPrice, true)
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true)
        }

        let productImg = null
        let productStr = ''
        let productStrColor = "#2E6DFF"
        if (data.product) {
            if (util.getTypeCodeType(data.product.typeCode) == 'EntityProduct') {
                productImg = <Image style={{ width: Display.w1(15), height: Display.w1(15) }} tintColor={'#2E6DFF'}
                    source={require('../../../img/merchant/group/productE.png')} />
                productStr = '实体商品';
            } else if (util.getTypeCodeType(data.product.typeCode) == 'VirtualProduct') {
                productImg = <Image style={{ width: Display.w1(15), height: Display.w1(15) }}
                    source={require('../../../img/merchant/group/productV.png')} />
                if (data.product.typeCode == 'deposit') {
                    productStr = '虚拟商品·定金'
                } else {
                    productStr = '虚拟商品'
                }
                productStrColor = "#ffd971"
            }
        }
        // ⬇️房地产
        let typeCode = data.product ? data.product.typeCode : ''
        // ⬆️房地产
        return (
            <TouchableOpacity onPress={press.onPress(this.openDetail)} activeOpacity={0.9} style={[pageStyles.goodCard]}>
                {
                    data.product ?
                        this.goodStausView({
                            productStr: productStr,
                            productImg: productImg,
                            productStrColor: productStrColor,
                            data: data,
                            typeCode: typeCode,
                            // typeCode: 'estate'
                        })
                        : null
                }
                {
                    this.goodInfoView({
                        image: image,
                        strStatus: strStatus,
                        title: title,
                        stringPrice: stringPrice,
                        strEndTime: strEndTime,
                        typeCodeName: data.typeCodeName,
                        typeCode: typeCode,
                        addressType: data.addressType ? data.addressType : null,
                    })
                }
                {
                    auditReasonName.length > 0 ?
                        <TextView style={{
                            fontSize: 10,
                            color: '#fb5c56',
                            marginTop: Display.w1(5)
                        }}>下架原因：{auditReasonName}</TextView>
                        : null
                }
                {/*/!*物流模板变动被下架原因*!/*/}
                {
                    this.props.data.status == 2 && this.props.data.memo && this.props.data.memo.length > 0 ?
                        <TextView style={{
                            fontSize: 10,
                            color: '#fb5c56',
                            marginTop: Display.w1(5)
                        }}>{this.props.data.memo}</TextView>
                        : null
                }
                <View style={pageStyles.line}></View>
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(12) }]}>
                    <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{'销售量：' + data.totalNum}</TextView>
                    <View style={{ flex: 1 }} />
                    {
                        typeCode === 'estate' ?
                            <TouchableOpacity style={[styles.centerView, {
                                width: Display.w1(120),
                                height: Display.w1(28),
                                marginLeft: Display.w1(20),
                                borderRadius: 14,
                                borderWidth: 1,
                                borderColor: "#2E6DFF"
                            }]}
                                onPress={press.onPress(this.btnStatus)}>
                                <TextView style={{ fontSize: 12, color: '#2E6DFF' }}>{strStatusOp}商品</TextView>
                            </TouchableOpacity> :
                            <TouchableOpacity style={[styles.centerView, {
                                width: Display.w1(80),
                                height: Display.w1(28),
                                marginLeft: Display.w1(20),
                                borderRadius: 14,
                                borderWidth: 1,
                                borderColor: "#a0a0a0"
                            }]}
                                onPress={press.onPress(this.btnEdit)}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>编辑</TextView>
                            </TouchableOpacity>
                    }
                    {
                        typeCode === 'estate' ? null :
                            <TouchableOpacity style={[styles.centerView, pageStyles.moreButton]}
                                onPress={press.onPress(this.btnShowMore)}>
                                <TextView style={{ fontSize: 12, color: '#202020' }}>更多</TextView>
                            </TouchableOpacity>
                    }


                </View>
                <View style={{ height: Display.w1(12) }} />
                {
                    this.state.bShowMore ?
                        this.moreOptionView({ strStatusOp: strStatusOp, typeCode: data.typeCode, eventCode: data.code, status: data.status })
                        : null
                }
            </TouchableOpacity>
        );
    }

    goodInfoView = (data) => {
        const { image, strStatus, stringPrice, typeCodeName, title, strEndTime, typeCode, addressType, } = data
        return (
            <View style={[styles.line, styles.middle, { marginTop: Display.w1(8), maxHeight: Display.w1(100) }]}>
                <View>
                    <View style={{
                        width: Display.w1(90),
                        height: Display.w1(90),
                        borderRadius: 4,
                        backgroundColor: "#eeeeee"
                    }}>
                        <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={4} source={image} />
                    </View>
                    {
                        strStatus.length > 0 && this.props.currentGoodStatusIndex !== 2 ?
                            <View style={[styles.centerView, styles.absolute, {
                                backgroundColor: 'rgba(10, 10, 10, 0.8)',
                                borderRadius: 4,
                                width: Display.w1(90),
                                height: Display.w1(90)
                            }]}>
                                <TextView style={{ fontSize: 14, color: '#fff' }}>{strStatus}</TextView>
                            </View> : null
                    }
                </View>
                <View style={{ marginLeft: Display.w1(12), height: '100%' }}>
                    <View style={{ height: Display.w1(42) }}>
                        <TextView style={pageStyles.goodNameBox} numberOfLines={2}>
                            {title}
                        </TextView>
                    </View>
                    <View style={[styles.line, styles.bottom, { marginTop: Display.w1(8), marginBottom: Display.w1(4) }]}>
                        <TextView style={{ fontSize: 12, color: '#ff6f00' }}>¥</TextView>
                        <TextView style={{ fontSize: 16, color: '#ff6f00', marginLeft: 2 }}>{stringPrice}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, { marginTop: Display.w1(4) }]}>
                        <TextView style={{ fontSize: 12, color: '#ff6f00' }}>{strEndTime}</TextView>
                        <View style={{ flex: 1 }}></View>
                        {
                            this.getProductTypeView({
                                typeCode: typeCode,
                                addressType: addressType
                            })
                        }
                        <View style={[styles.centerView, {
                            borderRadius: 20,
                            backgroundColor: typeCodeName === '原价' ? 'rgb(247, 247, 247)' : '#FFF8F2',
                            marginLeft: Display.w1(4),
                            paddingHorizontal: Display.w1(4),
                            paddingVertical: Display.w1(2)
                        }]}>
                            <TextView style={{ fontSize: 10, color: typeCodeName === '原价' ? 'rgb(117, 117, 117)' : '#FF6F00' }}>{typeCodeName}</TextView>
                        </View>
                    </View>
                </View>
            </View>
        )
    }
    moreOptionView = ({ strStatusOp, typeCode, eventCode, status }) => {
        return (
            <View style={[styles.absolute, { right: 0, bottom: Display.w1(35), padding: 5 }]}>
                <View style={[pageStyles.moreBox]}>
                    {
                        this.isHiddenCopyProductNew() ?
                            <TouchableOpacity style={[styles.centerView, { height: Display.w1(40) }]}
                                onPress={press.onPress(this.btnCopyProductNew)}>
                                <TextView style={{ fontSize: 12, color: '#202020' }}>复制发布</TextView>
                            </TouchableOpacity> : null
                    }
                    {
                        this.isHiddenCopyProductNew() ?
                        <View style={{
                            height: 1,
                            backgroundColor: '#eeeeee',
                            marginLeft: Display.w1(12),
                            marginRight: Display.w1(12)
                        }} />: null
                    }
                 
                    {
                        status == 5 ? null : <TouchableOpacity style={[styles.centerView, { height: Display.w1(40) }]}
                            onPress={press.onPress(this.btnStatus)}>
                            <TextView style={{ fontSize: 12, color: '#202020' }}>{strStatusOp}商品</TextView>
                        </TouchableOpacity>
                    }
                    <View style={{
                        height: 1,
                        backgroundColor: '#eeeeee',
                        marginLeft: Display.w1(12),
                        marginRight: Display.w1(12)
                    }} />
                    <TouchableOpacity style={[styles.centerView, { height: Display.w1(40) }]}
                        onPress={press.onPress(this.btnDel, { typeCode: typeCode, eventCode: eventCode })}>
                        <TextView style={{ fontSize: 12, color: '#FF3B30' }}>{'删除商品'}</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
    goodStausView = ({ productImg, productStrColor, productStr, data, typeCode }) => {
        return (
            <View style={[styles.line, styles.middle, { marginTop: Display.w1(12), justifyContent: 'space-between' }]}>
                {
                    typeCode === 'estate' ?
                        <Image style={{ width: Display.w1(56), height: Display.w1(20) }} source={require('../../../RealEstate/images/estateIcon.png')}></Image> :
                        <View style={[styles.line, styles.middle]}>
                            {productImg}
                            <TextView
                                style={{ fontSize: 12, color: productStrColor, marginLeft: Display.w1(8) }}>{productStr}</TextView>
                        </View>
                }
                {
                    typeCode === 'estate' ?
                        <TextView style={{ fontSize: 11, color: '#D8D8D8' }}>
                            该类货源仅能在电脑后台编辑
                </TextView> : null
                }
                {
                    data.product.orderLogisticsTemple ?
                        <TextView style={{
                            maxWidth: Display.w1(160),
                            fontSize: 12,
                            color: "#a0a0a0"
                        }}>运费模板：{data.product.orderLogisticsTemple.name}</TextView>
                        : null
                }
            </View>
        )
    }
    getProductTypeView = ({ typeCode, addressType }) => {
        let currentTypeData = {}
        if (typeCode === 'virtual') {
            currentTypeData = {
                mainColor: '#FFB74D',
                bgColor: 'rgba(255,111,0, 0.1)',
                name: '虚拟商品',
            }
        }
        if (typeCode === 'deposit') {
            currentTypeData = {
                mainColor: '#FFB74D',
                bgColor: 'rgba(205, 51,0, 0.1)',
                name: '定金商品',
            }
        }
        if (typeCode === 'logistics') {
            currentTypeData = {
                mainColor: "#ff6f00",
                bgColor: 'rgba(255,111,0, 0.1)',
                name: '物流商品',
            }
            if (addressType === 'merchant') {
                currentTypeData = {
                    mainColor: "#2E6DFF",
                    bgColor: '#2E6DFF0D',
                    name: '到店商品',
                }
            }
        }
        if (typeCode === 'service') {
            currentTypeData = {
                mainColor: "#2E6DFF",
                bgColor: 'rgba(47,149,251, 0.1)',
                name: '到店商品',
            }
        }
        return <View style={[styles.editLine, pageStyles.statusBox, { backgroundColor: currentTypeData.bgColor }]}>
            <TextView style={{
                fontSize: 10,
                color: currentTypeData.mainColor,
                marginRight: 4,
                marginLeft: 2
            }}>{currentTypeData.name}</TextView>
        </View>
    }

    openDetail = () => {
        if (!this.props.data.product) return
        const { code, typeCode } = this.props.data

        let externData = this.props.data.product.typeCode === 'estate' ? {
            eventCode: code,
            typeCode: typeCode
        } : {}

        let options = Object.assign({ data: this.props.data }, externData)
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: util.judgeIsEstate(this.props.data.product.typeCode),
            options: options
        })

        this.hideShowMore();
    }

    hideShowMore = () => {
        this.setState({ bShowMore: false });
    }

    btnShowMore = () => {
        if (!this.state.bShowMore && this.props.onPressShowMore) {
            this.props.onPressShowMore();
        }
        this.setState({ bShowMore: !this.state.bShowMore });
    }

    btnEdit = () => {
        if (!this.props.data && !this.props.data.status) return

        const callBackFun = () => {
            //AnalyticsUtil.eventCount('self_edit')
  
            if (this.props.data.product.status == 2 || this.props.data.product.status == 4) {
                Toast.show('该商品的' + this.sourceTypeName + '已下架', {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
                return;
            } else if (this.props.data.product.status == 3) {
                Toast.show('该商品的' + this.sourceTypeName + '已过期', {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
                return;
            } else {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ActivityEdit',
                    options: { data: this.props.data, isSelfSell: true }
                });
            }
    
            this.hideShowMore();
        }

        this.getIsHasAuthNewGood(callBackFun)
    }

    btnStatus = () => {
        const callBack = () => {
            if (this.props.onPressLoading) {
                this.props.onPressLoading()
            }
            if (this.props.data) {
                let status = (this.props.data.status == 2 || this.props.data.status == 4) ? 1 : 2
                api.eventUpdateStatus(this.props.data.code, status, this.eventCodeStatusSuccess, this.eventCodeStatusError)
    
                if (this.props.data.product.typeCode !== 'estate') {
                    this.btnShowMore()
                }
            }
        }

        if(this.props.data.status != 1) {
            this.getIsHasAuthNewGood(callBack)
            return
        } else {
            callBack()
        }

       
    }
    isHiddenCopyProductNew = () => {
        if ((this.props.data.addressType === 'merchant' && this.props.data.product.typeCode === 'logistics') || (api.d.user && api.d.user.merchantType === '365')) {
            return false
        }

        return true
    }
     沙雕弹窗 = () => {
        Toast.show('总店已控制旗下子店不允许自卖，请联系总店开放权限。', {
            duration: Toast.durations.SHORT,
            position: Toast.positions.BOTTOM
        })
    }
    getIsHasAuthNewGood = async (comeBackFun) => {
        if (api.d.user && api.d.user.merchantType !== 'branchStore') {
            comeBackFun()
            return
        }
        const data = await service.allBrachStoreList({ merchantCode: api.d.user.merchantCode })
        if (!data) return
        if (data.value == '0') {
            global_isHasAuthNewGood = data.value
            this.沙雕弹窗()
            return false
        } else {
            comeBackFun()
            return true
        }
    }
    // 复制发布
    btnCopyProductNew = () => {
        const callBackFun = () => {
            if (this.props.data) {
                const { status } = this.props.data.product
                if (status == 2 || status == 4 || status === 3) {
                    let statusText = (status === 2 || status === 4) ? '已下架' : '已过期'
                    Toast.show('该商品的' + this.sourceTypeName + statusText, {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    })
                    return
                } else {
                    this.setState({
                        currentHandle: 'copy_handle'
                    }, () => {
                        this.apiGoodInfo()
                    })
                }
            }
        }

        this.getIsHasAuthNewGood(callBackFun)
        
    }
    apiGoodInfo = () => {
        api.getEventProductInfo(this.props.data.code, this.getGoodInfoSuccess, this.getGoodInfoError)
    }

    getGoodInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({
                orderLogisticsTemple: data.typeCode
            }, () => {
                this.agentGoodData = data
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ActivityTypeSelect',
                    options: { onPress: this.activityTypeSelectOnPress }
                })
                this.btnShowMore()
            })
        }
    }

    activityTypeSelectOnPress = (type) => {
        if (this.props.data) {
            DeviceEventEmitter.emit('NavView',
                {
                    func: 'navigate',
                    name: 'ProductActivityNew',
                    options: {
                        merchantData: this.props.permissionData,
                        activityType: type,
                        productData: this.agentGoodData.product,
                        onshelf: this.agentGoodData.onshelf,
                        originalEventProducts: this.agentGoodData.originalEventProducts,
                        inRewardEventProduct: this.agentGoodData.inRewardEventProduct,
                        rebateEventProduct: this.agentGoodData.rebateEventProducts,
                        isSelfSellCopy: true,
                        currentHandle: this.state.currentHandlxre,
                        originActiveType: this.state.originActiveType,
                        addressType: this.agentGoodData.addressType,
                        editType: 'copy',
                    }
                }
            )
        }
    }

    eventCodeStatusSuccess = (status, resultCode, message, data) => {
        this.props.onPrressContent && this.props.onPrressContent()
        if (this.props.data.status == 2 || this.props.data.status == 4) {
            var data = this.props.data;
            data.status = 1;
            this.setState({ data: data });
        } else {
            var data = this.props.data;
            data.status = 2;
            this.setState({ data: data });
        }

        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    eventCodeStatusError = (status, resultCode, message, data) => {
        this.props.onPrressContent && this.props.onPrressContent()
        if (this.props.data.status == 2 || this.props.data.status == 4) {
            Toast.show('上架失败，' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            Toast.show('下架失败，' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }
    // 删除商品
    btnDel = (data) => {
        //操作埋点
        //AnalyticsUtil.eventCount('self_del');

        util.AlertDialog('提示', '是否删除此商品', () => {
            this.deldete(data)
        });
    }

    deldete = (data) => {
        if (data.typeCode === 'original') {
            api.originalEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode === 'inreward') {
            api.inrewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode === 'universalRebate') {
            api.rebateEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode === 'reward') {
            //删除旧版活动
            api.rewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        } else if (data.typeCode === 'discount') {
            //删除旧版活动
            api.discountEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }
        this.btnShowMore();
    }

    eventCancelSuccess = (status, resultCode, message, data) => {
        if (this.props.onPress) {
            this.props.onPress();
        }
        Toast.show('删除成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    eventCancelError = (status, resultCode, message, data) => {
        Toast.show('删除失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };
}

export default SelfSellingGoodsItem;
const pageStyles = StyleSheet.create({
    goodCard: {
        width: Display.w1(343),
        backgroundColor: "#ffffff",
        paddingHorizontal: Display.w1(12),
        borderRadius: Display.w1(10)
    },
    line: { width: Display.w1(319), height: 1, backgroundColor: "#f0f0f0", marginTop: Display.w1(12) },
    moreButton: { paddingHorizontal: Display.w1(7), height: Display.w1(28), marginLeft: Display.w1(13) },
    moreBox: {
        width: Display.w1(75), backgroundColor: '#fff', borderRadius: 3, borderColor: "#eeeeee",
        shadowColor: "rgba(128, 128, 128, 0.5)",
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 3,
        elevation: 2,
    },
    statusBox: {
        borderRadius: 24, paddingHorizontal: Display.w1(4),
        paddingVertical: Display.w1(2)
    },
    goodNameBox: { fontSize: 14, color: "#37424D", width: Display.w1(215), lineHeight: Display.w1(20) }
})
