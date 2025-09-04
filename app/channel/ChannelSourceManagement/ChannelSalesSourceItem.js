"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, Image, ListView, TouchableOpacity, DeviceEventEmitter} from 'react-native';
import Toast from "react-native-root-toast";

import styles from "../../core/styles";
import NavView from "../../core/NavView";
import constant from "../../core/constant";
import util from "../../core/util";
import api from "../../core/api";
import press from "../../core/press";

import ImageCache from "../../component/ImageCache";
import TextView from "../../component/TextView";
import Display from "../../core/Display";
import MerchantsChannelSourceAgentManagent from "../MerchantsChannelSourceAgentManagent";
//import AnalyticsUtil from "../../AnalyticsUtil";
import RedBadge from '../../component/RedBadge'

//货源管理item
class ChannelSalesSourceItem extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            bShowMore: false,
            agentUnreaded: this.props.data ? this.props.data.agentUnreaded : 0,
        }
    }

    static defaultProps = {
        data: null,
        onPressDel: null,
        onPressStatus: null,
        onPressEdit: null,
        onPressAgentToSelf: null,
        onPressShowMore: null,
        permissionCode: null,
        currentGoodStatus: '已发布',
        isShowProductStatusMenus: false,
        sendSourGoodType: '自卖',
        merchantData: null,
    };

    props: {
        data: any,
        onPressDel: PropTypes.func,
        onPressStatus: PropTypes.func,
        onPressEdit: PropTypes.func,
        onPressAgentToSelf: PropTypes.func,
        onPressShowMore: PropTypes.func,
        permissionCode: any,
        currentGoodStatus: PropTypes.string,
        isShowProductStatusMenus: PropTypes.bool,
        sendSourGoodType: PropTypes.string,
        merchantData: any,
    }


    btnEditProduct = () => {
        if (this.props.onPressEdit) {
            this.props.onPressEdit(this.props.data)
        }
        // this.btnShowMore()
    }

    btnToSelf = () => {
        if (this.props.onPressAgentToSelf) {
            this.props.onPressAgentToSelf(this.props.data)
        }
        this.btnShowMore()
    }


    setRead = () => {
        //设置红点
        this.setState({agentUnreaded: 0})
    }

    btnDel = () => {
        if (this.props.onPressDel && this.props.data) {
            this.props.onPressDel(this.props.data.code)
        }
        this.setState({bShowMore: false})
        //操作埋点
        //AnalyticsUtil.eventCount('productSMgr_finish')
    }

    btnStatus = (type = null) => {
        if (this.props.data) {
            if (this.props.onPressStatus && this.props.data) {
                this.setState({bShowMore: false})
                var status = (this.props.data.status == 2 || this.props.data.status == 4) ? 1 : 2
                this.props.onPressStatus(this.props.data.code, status, this.props.data.agentNum)
                if (status == 2) {
                    //操作埋点
                    //AnalyticsUtil.eventCount('productSMgr_lower')
                }
            }
        }
        if (type === '仅上架') return
        // this.btnShowMore()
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

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }

        //审核状态
        let currentAuditProductSub = data.currentAuditProductSub;

        let strStatusOp = "";
        if (data.status == 1) {
            strStatusOp = "下架货源";
        } else if (data.status == 2) {
            strStatusOp = "上架货源";
        } else if (data.status == 4) {
            strStatusOp = "上架货源";
        }

        var statusStr = "";
        var auditReasonName = '';
        if (data.status == 1) {
            statusStr = "上架";
        } else if (data.status == 2) {
            statusStr = "已下架";
        } else if (data.status === 3) {
            statusStr = "已结束";
        } else if (data.status === 4) {
            statusStr = "被下架";
            if (currentAuditProductSub) {
                auditReasonName = currentAuditProductSub.reasonName;
            }
        }

        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        var minSuggestedPrice = 0;
        var maxSuggestedPrice = 0;
        if (data.skus && data.skus.length > 0) {
            minPrice = data.skus[0].price;
            maxPrice = data.skus[0].price;
            minSuggestedPrice = data.skus[0].suggestedPrice;
            maxSuggestedPrice = data.skus[0].suggestedPrice;
            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
                if (data.skus[i].price < minPrice) {
                    minPrice = data.skus[i].price;
                }
                if (data.skus[i].price > maxPrice) {
                    maxPrice = data.skus[i].price;
                }
                if (data.skus[i].suggestedPrice < minSuggestedPrice) {
                    minSuggestedPrice = data.skus[i].suggestedPrice;
                }
                if (data.skus[i].suggestedPrice > maxSuggestedPrice) {
                    maxSuggestedPrice = data.skus[i].suggestedPrice;
                }
            }
        } else {
            stockTotalNum = data.stock;
            minPrice = data.price;
            maxPrice = data.price;
        }

        var stringPrice = util.fen2yuan(minPrice, true)
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true)
        }

        var stringSuggestedPrice = util.fen2yuan(minSuggestedPrice, true)
        if (minSuggestedPrice !== maxSuggestedPrice) {
            stringSuggestedPrice += ' - ' + util.fen2yuan(maxSuggestedPrice, true)
        }

        // var string1 = '已有' + data.agentNum + '人代理，库存剩余' + stockTotalNum;

        var stringEndTime = ""
        if (data.endTime) {
            var nowTime = new Date().getTime();
            if (nowTime < data.endTime) {
                var days = Math.floor((data.endTime - nowTime) / (24 * 3600 * 1000));

                //计算出小时数
                var leave1 = (data.endTime - nowTime) % (24 * 3600 * 1000);//计算天数后剩余的毫秒数
                var hours = Math.floor(leave1 / (3600 * 1000));
                //计算相差分钟数
                var leave2 = leave1 % (3600 * 1000);        //计算小时数后剩余的毫秒数
                var minutes = Math.floor(leave2 / (60 * 1000));
                //计算相差秒数
                var leave3 = leave2 % (60 * 1000);      //计算分钟数后剩余的毫秒数
                var seconds = Math.round(leave3 / 1000);

                if (days > 365) {
                    stringEndTime = "长期有效";
                } else {
                    stringEndTime = "结束时间：" + util.format(data.endTime, "YYYY年MM月DD日 HH:mm");
                }
            }
        }

        var imageArr = [];
        var fileArr = [];
        try {
            if (data && data.fileJson && data.fileJson.length > 0) {
                fileArr = JSON.parse(data.fileJson).illustration ? JSON.parse(data.fileJson).illustration : []
            }
        } catch (e) {

        }

        for (var i = 0; i < fileArr.length; i++) {
            if (util.isImage(fileArr[i])) {
                imageArr.push(fileArr[i]);
            } else if (util.isVideo(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }
        }

        var imageArrView = [];

        var fileArrLength = fileArr.length <= 3 ? fileArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL = i > 0 ? Display.w1(12) : 0;
            imageArrView.push(<TouchableOpacity key={i} style={{
                marginLeft: marginL,
                width: Display.w1(100),
                height: Display.w1(90)
            }}>
                {
                    util.isVideo(imageArr[i]) ?
                        <View>
                            <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={1.3}
                                        source={util.videoShotImg(imageArr[i])} borderRadius={4}/>
                            <View style={[styles.center, styles.middle, styles.absolute, {
                                width: Display.w1(100),
                                height: Display.w1(90)
                            }]}>
                                <Image style={{width: Display.w1(30), height: Display.w1(30)}}
                                       source={require("../../img/merchant/videoDefault.png")}></Image>
                            </View>
                        </View>
                        :
                        <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={1.5}
                                    source={api.toSource(imageArr[i])} borderRadius={4}/>
                }
                {
                    data.status === 3 || data.status === 2 && this.props.currentGoodStatus === '已发布' ?
                        <View style={[styles.absolute, styles.centerView, {
                            width: '100%',
                            height: '100%',
                            top: 0,
                            borderRadius: 4,
                            backgroundColor: 'rgba(10, 10, 10, 0.6)'
                        }]}>
                            <TextView style={{fontSize: 16, color: '#ffffff', fontWeight: '600'}}>{statusStr}</TextView>
                        </View>
                        :
                        null
                }
            </TouchableOpacity>);
        }
        // 货源商品类型 实体商品/虚拟商品
        let productImg = null
        let productStr = ''
        let productStrColor = global_mainColor.mainColor
        if (data) {
            if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
                productImg = <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                    tintColor={global_mainColor.mainColor}
                                    source={require('../../img/merchant/group/productE.png')}/>
                productStr = '实体商品';
            } else if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
                productImg = <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                    source={require('../../img/merchant/group/productV.png')}/>
                if (data.typeCode == 'deposit') {
                    productStr = '虚拟商品·定金'
                } else {
                    productStr = '虚拟商品'
                }
                productStrColor = "#ffd971"
            }
        }
        // ⬇️ 房地产start
        if (data && data.typeCode === 'estate') {
            productStr = '房地产'
        }

        // ⬆️ 房地产end
        // 是否可以退货
        let returnAbleStr = ""
        if (data) {
            returnAbleStr = data.returnAble == 1 ? '支持退货' : '不可退货'
        }
        let autoAgentValue = data.autoAgent === 1 ? '一键代理' : ''
        // console.log('货源Item', data)
        return (
            <TouchableOpacity style={[{
                width: Display.w1(345),
                backgroundColor: '#ffffff',
                paddingLeft: Display.w1(10),
                paddingRight: Display.w1(10),
                // marginLeft: Display.w1(15),
                borderRadius: Display.w1(10)
            }]} activeOpacity={1} onPress={press.onPress(this.openDetail)}>
                {/*<TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginTop: Display.w1(10)}}>{string1}</TextView>*/}
                {/* 商品类型 */}
                {
                    data ?
                        this.goodStausView({
                            productStr: productStr,
                            productImg: productImg,
                            productStrColor: productStrColor
                        })
                        : null
                }
                <View style={[styles.line, {marginTop: Display.w1(10)}]}>
                    {
                        imageArrView
                    }
                </View>
                {
                    auditReasonName && auditReasonName.length > 0 ?
                        <TextView style={{
                            fontSize: 10,
                            color: '#fb5c56',
                            marginTop: Display.w1(5)
                        }}>下架原因：{auditReasonName}</TextView> : null
                }
                <TextView style={{fontSize: 14, color: '#37424D', marginTop: Display.w1(10), width: Display.w1(322)}}
                          ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
                <View style={[styles.line, styles.bottom, {marginTop: Display.w1(10)}]}>
                    <TextView style={{fontSize: 15, color: '#FF6F00'}}>出厂价</TextView>
                    <TextView style={{fontSize: 14, color: '#FF6F00', marginLeft: Display.w1(5)}}>{'¥'}</TextView>
                    <TextView
                        style={{fontSize: 18, color: '#FF6F00', marginLeft: Display.w1(3)}}>{stringPrice}</TextView>
                    <TextView style={{
                        fontSize: 11,
                        color: '#a0a0a0',
                        marginLeft: Display.w1(10)
                    }}>建议零售¥{stringSuggestedPrice}</TextView>
                </View>
                {/* 货源标签 */}
                <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                    <View style={{flexDirection: 'row', alignItems: 'center',}}>
                        <TextView
                            style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginTop: Display.w1(10)
                            }}>{stringEndTime}</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: '#FFB74D',
                            marginTop: Display.w1(10),
                            marginLeft: Display.w1(10),
                            marginRight: Display.w1(10)
                        }}>{returnAbleStr}</TextView>
                        <TextView
                            style={{
                                fontSize: 12,
                                color: global_mainColor.mainColor,
                                marginTop: Display.w1(10)
                            }}>{autoAgentValue}</TextView>
                    </View>
                    {
                        this.props.isShowProductStatusMenus ? null :
                            <View>
                                <TextView style={{
                                    fontSize: 11,
                                    color: '#A0A0A0'
                                }}>已代理{data.agentNum ? data.agentNum : 0}人</TextView>
                            </View>
                    }

                </View>
                <View style={{width: Display.w1(325), height: 1, backgroundColor: '#eee', marginTop: Display.w1(10)}}/>
                <View style={{
                    marginTop: Display.w1(15),
                    marginBottom: Display.w1(15),
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <View style={{
                        width: Display.w1(40), height: Display.w1(16)
                    }}>
                        {
                            data && data.hidden === 0 ? null :
                                <Image style={{width: Display.w1(40), height: Display.w1(16),}}
                                       source={require('../../img/huanxinIM/Live_yinsi.png')}/>
                        }
                    </View>
                    {
                        // changeProduct
                        this.props.currentGoodStatus === '已下架' ?
                            this.removedView(productStr) : this.props.isShowProductStatusMenus ? this.optionView(productStr, strStatusOp) : this.changeProduct()
                    }

                </View>
                {
                    this.state.bShowMore ?
                        <View style={[styles.absolute, {right: 0, bottom: Display.w1(45), padding: 5}]}>
                            <View style={[{
                                width: Display.w1(75),
                                height: Display.w1(135),
                                borderRadius: 3,
                                backgroundColor: '#ffffff',
                                shadowColor: "#aaaaaa",
                                shadowOffset: {width: 0, height: 0},
                                shadowOpacity: 1,
                                shadowRadius: 3,
                                elevation: 4,
                            }]}>
                                {
                                    productStr === '房地产' ? null :
                                        <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                          onPress={press.onPress(this.btnEditProduct)}
                                        >
                                            <TextView style={{fontSize: 12}}>编辑货源</TextView>
                                        </TouchableOpacity>
                                }
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnStatus)}
                                >
                                    <TextView style={{fontSize: 12}}>{strStatusOp}</TextView>
                                </TouchableOpacity>
                                <View style={{
                                    height: 1,
                                    backgroundColor: '#fff',
                                    marginLeft: Display.w1(7),
                                    marginRight: Display.w1(7)
                                }}/>

                                <View style={{
                                    height: 1,
                                    backgroundColor: '#fff',
                                    marginLeft: Display.w1(7),
                                    marginRight: Display.w1(7)
                                }}/>
                                {/*<TouchableOpacity style={[styles.centerView, styles.flex]}*/}
                                {/*                  onPress={press.onPress(this.btnToSelf)}*/}
                                {/*>*/}
                                {/*    <TextView style={{fontSize:12, color:'#fff'}}>{'结束货源'}</TextView>*/}
                                {/*</TouchableOpacity>*/}
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnRelevantSales)}
                                >
                                    <TextView style={{fontSize: 12}}>{'查看在售'}</TextView>
                                </TouchableOpacity>
                                <View style={{
                                    height: 1,
                                    backgroundColor: '#fff',
                                    marginLeft: Display.w1(7),
                                    marginRight: Display.w1(7)
                                }}/>
                                {
                                    productStr === '房地产' ? null :
                                        <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                          onPress={press.onPress(this.btnDel)}
                                        >
                                            <TextView style={{fontSize: 12, color: 'red'}}>{'删除货源'}</TextView>
                                        </TouchableOpacity>
                                }

                            </View>
                        </View>
                        : null
                }
            </TouchableOpacity>
        )
    }

    removedView = (productStr) => {
        return (
            <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end'}}>
                <TouchableOpacity
                    style={[styles.centerView, {
                        width: Display.w1(86),
                        height: Display.w1(30),
                        borderRadius: Display.w1(15),
                        borderWidth: 1,
                        borderColor: global_mainColor.mainColor,
                        marginRight: Display.w1(10)
                    }]} onPress={press.onPress(this.btnStatus, '仅上架')}>
                    <TextView style={{fontSize: 12, color: global_mainColor.mainColor}}>上架</TextView>
                </TouchableOpacity>
                {
                    productStr === '房地产' ? null :
                        <TouchableOpacity
                            style={[styles.centerView, {
                                width: Display.w1(86),
                                height: Display.w1(30),
                                borderRadius: Display.w1(15),
                                borderWidth: 1,
                                borderColor: '#A0A0A0',
                                marginRight: Display.w1(10)
                            }]} onPress={press.onPress(this.btnDel)}>
                            <TextView style={{fontSize: 12, color: '#A0A0A0'}}>删除</TextView>
                        </TouchableOpacity>
                }

                {
                    productStr === '房地产' ? null :
                        <TouchableOpacity
                            style={[styles.centerView, {width: Display.w1(40), height: Display.w1(30)}]}
                            onPress={press.onPress(this.btnEditProduct)}>
                            <TextView style={[styles.fontTitle12]}>编辑</TextView>
                        </TouchableOpacity>
                }

            </View>
        )
    }
    // isShowProductStatusMenus
    changeProduct = () => {
        return (
            <View style={[styles.line, styles.middle, styles.right]}>
                <TouchableOpacity
                    style={[styles.centerView, {
                        width: Display.w1(86),
                        height: Display.w1(30),
                        borderRadius: Display.w1(15),
                        borderWidth: 1,
                        borderColor: global_mainColor.mainColor,
                        marginRight: Display.w1(10)
                    }]} onPress={press.onPress(this.btnSendSelf)}>
                    <TextView style={{fontSize: 12, color: global_mainColor.mainColor}}>选择发布</TextView>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.centerView, {
                    width: Display.w1(80),
                    height: Display.w1(30),
                    borderRadius: Display.w1(15),
                    borderWidth: 1,
                    borderColor: '#a0a0a0',
                    marginRight: Display.w1(10)
                }]} onPress={press.onPress(this.openDetail)}>
                    <TextView style={{fontSize: 12, color: '#a0a0a0'}}>查看详情</TextView>
                    {/* {
                        this.state.agentUnreaded > 0 ?
                            <RedBadge type={'circle'} count={1} propsStyles={{
                                top: 1,
                                right: 2,
                            }}/>
                            : null
                    } */}
                </TouchableOpacity>
            </View>
        )
    }
    optionView = (productStr, strStatusOp) => {
        const tempStyles = {
            paddingVertical: Display.w1(2)
        }

        return (
            <View style={[styles.line, styles.middle, styles.right]}>
                {
                    productStr === '房地产' ? null :
                        <View style={tempStyles}>
                            <TouchableOpacity
                                style={[styles.centerView, {
                                    width: Display.w1(86),
                                    height: Display.w1(30),
                                    borderRadius: Display.w1(15),
                                    borderWidth: 1,
                                    borderColor: global_mainColor.mainColor,
                                    marginRight: Display.w1(10)
                                }]} onPress={press.onPress(this.btnSendSelf)}>
                                <TextView style={{fontSize: 12, color: global_mainColor.mainColor}}>发布自卖</TextView>
                            </TouchableOpacity>
                        </View>
                }
                {
                    productStr === '房地产' ?
                        <View style={tempStyles}>
                            <TouchableOpacity
                                style={[styles.centerView, {
                                    width: Display.w1(86),
                                    height: Display.w1(30),
                                    borderRadius: Display.w1(15),
                                    borderWidth: 1,
                                    borderColor: global_mainColor.mainColor,
                                    marginRight: Display.w1(10)
                                }]} onPress={press.onPress(this.btnStatus)}>
                                <TextView
                                    style={{fontSize: 12, color: global_mainColor.mainColor}}>{strStatusOp}</TextView>
                            </TouchableOpacity>
                        </View>
                        : null
                }
                {
                    productStr === '房地产' ?
                        <View style={tempStyles}>
                            <TouchableOpacity
                                style={[styles.centerView, {
                                    width: Display.w1(86),
                                    height: Display.w1(30),
                                    borderRadius: Display.w1(15),
                                    borderWidth: 1,
                                    borderColor: global_mainColor.mainColor,
                                    marginRight: Display.w1(10)
                                }]} onPress={press.onPress(this.btnRelevantSales)}>
                                <TextView style={{fontSize: 12, color: global_mainColor.mainColor}}>查看在售</TextView>
                            </TouchableOpacity>
                        </View>
                        : null
                }
                {
                    this.props.currentGoodStatus === '未发布' ? null :
                        <View style={tempStyles}>
                            <TouchableOpacity style={[styles.centerView, {
                                width: Display.w1(80),
                                height: Display.w1(30),
                                borderRadius: Display.w1(15),
                                borderWidth: 1,
                                borderColor: '#a0a0a0',
                                marginRight: Display.w1(10)
                            }]} onPress={press.onPress(this.btnNavigateApply)}>
                                <TextView style={{fontSize: 12, color: '#a0a0a0'}}>代理申请</TextView>
                            </TouchableOpacity>
                            {
                                this.state.agentUnreaded > 0 ?
                                    <RedBadge type={'circle'} count={1} propsStyles={{
                                        top: 0,
                                        right: Display.w1(12),
                                    }}/>
                                    : null
                            }
                        </View>
                }
                {
                    productStr === '房地产' ? null :
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(40), height: Display.w1(30)}]}
                                          onPress={press.onPress(this.btnShowMore)}>
                            <TextView style={[styles.fontTitle12]}>更多</TextView>
                        </TouchableOpacity>
                }
            </View>
        )
    }
    goodStausView = ({productImg, productStrColor, productStr}) => {
        return (
            <View style={[styles.line, styles.middle, {marginTop: Display.w1(12), justifyContent: 'space-between'}]}>
                {
                    productStr === '房地产' ?
                        <Image style={{width: Display.w1(56), height: Display.w1(20)}}
                               source={require('../../RealEstate/images/estateIcon.png')}></Image> :
                        <View style={[styles.line, styles.middle]}>
                            {productImg}
                            <TextView
                                style={{
                                    fontSize: 12,
                                    color: productStrColor,
                                    marginLeft: Display.w1(8)
                                }}>{productStr}</TextView>
                        </View>
                }
                {
                    productStr === '房地产' ?
                        <TextView style={{fontSize: 11, color: '#D8D8D8'}}>
                            该类货源仅能在电脑后台编辑
                        </TextView> : null
                }
            </View>

        )
    }
    // data active
    isEstateHandle = () => {
        if (this.props.data.typeCode === 'estate') {
            Toast.show('房地产项目请到PC端进行相关操作', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return false
        }
        return true
    }
    btnSendSelf = () => {
        if (!this.isEstateHandle()) return
        if (this.props.data) {
            DeviceEventEmitter.emit('NavView',
                {
                    func: 'navigate', name: 'ActivityTypeSelect',
                    options: {
                        onPress: this.activityTypeSelectOnPress,
                        go_back_key: this.props.go_back_key,
                        sendSourGoodType: '货源自卖',
                        data: {
                            code: this.props.data.code
                        }
                    }
                })
        }
        this.hideShowMore();
    }
    // routers
    openDetail = () => {
        let options = {permissionCode: this.props.permissionCode}
        if (this.props.data.typeCode === 'estate') {
            options.productCode = this.props.data.code
        } else {
            options.data = this.props.data
        }

        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: 'GroupGoodsDetail',
            options: options
        })
        this.hideShowMore()
    }
    btnRelevantSales = () => {
        if (this.props.data) {
            let data = this.props.data;
            data.permissionCode = this.props.permissionCode;
            DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'MerchantsChannelRelevantOnSale',
                    options: {data: this.props.data}
                }
            )
        }
        this.hideShowMore();
    }
    btnNavigateApply = () => {
        if (this.props.data) {
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'MerchantsChannelSourceApply',
                options: {data: this.props.data, permissionCode: this.props.permissionCode, setReadFunc: this.setRead}
            });
        }
        this.hideShowMore();
    }
    btnManager = () => {
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: 'MerchantsChannelSourceAgentManagent',
            options: {permissionCode: this.props.permissionCode, data: this.props.data}
        });
        this.hideShowMore();
    }
    activityTypeSelectOnPress = (type, go_back_key) => {
        api.save('ableEditeEndTime', false)
        if (this.props.data) {
            if (this.props.merchantData) {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ProductActivityNew',
                    options: {
                        merchantData: this.props.merchantData,
                        activityType: type,
                        productData: this.props.data,
                        title: this.props.data.name,
                        description: this.props.data.description,
                        go_back_key: go_back_key,
                        sendSourGoodType: this.props.sendSourGoodType
                    }
                })
            } else {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ProductActivityNew',
                    options: {
                        activityType: type,
                        productData: this.props.data,
                        title: this.props.data.name,
                        description: this.props.data.description,
                        go_back_key: go_back_key,
                        sendSourGoodType: this.props.sendSourGoodType
                    }
                });
            }
        }
    }
}

export default ChannelSalesSourceItem;
