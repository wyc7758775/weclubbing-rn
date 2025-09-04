/**
 *
 */
import React, {PureComponent} from 'react';
import {DeviceEventEmitter, Image, TouchableOpacity, View} from "react-native";
import Display from "../core/Display";
import PropTypes from 'prop-types';
import styles from "../core/styles";
import TextView from "../component/TextView";
import constant from "../core/constant";
import Divider from "../component/Divider";
import press from "../core/press";
import Toast from "react-native-root-toast";
import api from "../core/api";
import {addToMyCollect,cancelCollect} from "../pages/myFavorite/assets/apis";
import {connect} from "react-redux";
import * as productUtil from "./ProductUtil";
import util from "../core/util";
/**
 * 商品详情底部栏View
 * 收藏、购物车、提交订单
 */
class ProductBottomView extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            isCollection:false,
            showBottom:true,
        }
    }

    componentDidMount(){
        this.props.onRef(this)
        let {data} = this.props;
        if (data && data.isFavorites == 1) {
            this.setState({isCollection: true});
        } else {
            this.setState({isCollection: false});
        }
    }

    static defaultProps = {
        data:null,
        onRef:null,
        scrollToEnd:null,
        skuSelectPopCall:null,
        videoRefPause:null,
    };

    props : {
        data:any,
        onRef:any,
        scrollToEnd:PropTypes.func,
        skuSelectPopCall:PropTypes.func,
        videoRefPause:PropTypes.func,
    };

    showBottomView = (show) =>{
        // if(show != this.state.showBottom){
        //     this.setState({showBottom:show})
        // }
    }

    render() {
        let { data, changeSkuMapReducer } = this.props;
        let mapData =  changeSkuMapReducer[data.productCode];

        if (!data || !mapData || !this.state.showBottom) {
            return null;
        }
        let underCarriage = false
        if (data && data.status != 1 || (data.product && data.product.status != 1) || (data.merchant && data.merchant.hidden == 1)) {
            underCarriage = true;
        }
        //添加统一提示
        const statusStr = productUtil.submitCheckDetail(data,mapData);
        const noticeStr = statusStr ? productUtil.statusMessage(statusStr):''
        //下架view
        var soldOutView = null;
        if (underCarriage) {
            if (data.status == 4 && api.d.user && api.d.user.merchantCode == data.merchant.code) {
                var currentAuditEventSub = data.currentAuditEventSub;
                soldOutView = <View style={[styles.centerView, {
                    backgroundColor: '#666666',
                    paddingTop: Display.w1(10),
                    paddingBottom: Display.w1(10)
                }]}>
                    <TextView style={{fontSize: 16, color: '#fff'}}>被下架</TextView>
                    {
                        currentAuditEventSub ?
                            <View>
                                <TextView style={{
                                    fontSize: 10,
                                    color: '#fff'
                                }}>下架原因：{currentAuditEventSub.reasonName}</TextView>
                                <TextView style={{
                                    fontSize: 10,
                                    color: '#fff'
                                }}>整改意见：{currentAuditEventSub.suggestion}</TextView>
                            </View>
                            : null
                    }
                </View>
            } else {
                const draft = data.draft
                soldOutView = <View style={[styles.centerView, {height: Display.w1(40), backgroundColor: '#666666'}]}>
                    <TextView style={{fontSize: 16, color: '#fff'}}>{ draft? '暂未发布该商品': '已失效' }</TextView>
                </View>
            }
        }

        return (
            <View style={[styles.absolute, {bottom:0,backgroundColor: "#ffffff", width: constant.WINDOW.width}]}>
                <View>
                    <Divider backgroundColor={"#f4f4f4"}/>
                    {
                        soldOutView
                    }
                    <View>
                    </View>
                    <View
                        style={[styles.line, styles.middle, {height: Display.w1(52), backgroundColor: "#ffffff",}]}>
                        {
                            util.checkIsShowEnter(data.merchant) ?
                                <TouchableOpacity onPress={this.openMerchant}
                                                  style={[styles.middle, styles.center, {flex: 1}]}>
                                    <View style={[styles.middle]}>
                                        <Image source={require("../img/merchant/mHomeIcon.png")} style={{
                                            tintColor: global_mainColor.textBlack,
                                            width: Display.w1(16),
                                            height: Display.w1(16)
                                        }}></Image>
                                        <TextView style={{fontSize: 10, color: global_mainColor.textBlack, marginTop: 3}}>企业</TextView>
                                    </View>
                                </TouchableOpacity>:null
                        }

                        <TouchableOpacity onPress={this.btnChatMessages}
                                          style={[styles.middle, styles.center, {flex: 1}]}>
                            <View style={[styles.middle]}>
                                <Image source={require("../img/icon/Hpmessage.png")} style={{
                                    tintColor: global_mainColor.textBlack,
                                    width: Display.w1(16),
                                    height: Display.w1(16)
                                }}></Image>
                                <TextView style={{fontSize: 10, color: global_mainColor.textBlack, marginTop: 3}}>联系</TextView>
                            </View>
                        </TouchableOpacity>
                        {
                            this.state.isCollection ?
                                <TouchableOpacity onPress={this.btnCollection}
                                                  style={[styles.middle, styles.center, {flex: 1}]}>
                                    <View style={[styles.middle]}>
                                        <Image source={require("../img/icon/icon_collect_fill.png")}
                                               style={{width: Display.w1(16), height: Display.w1(16)}}></Image>
                                        <TextView
                                            style={{fontSize: 10, color: global_mainColor.textBlack, marginTop: 3}}>已收藏</TextView>
                                    </View>
                                </TouchableOpacity>
                                :
                                <TouchableOpacity onPress={this.btnCollection}
                                                  style={[styles.middle, styles.center, {flex: 1}]}>
                                    <View style={[styles.middle]}>
                                        <Image source={require("../img/icon/icon_collect.png")}
                                               style={{width: Display.w1(16), height: Display.w1(16)}}></Image>
                                        <TextView
                                            style={{fontSize: 10, color: global_mainColor.textBlack, marginTop: 3}}>收藏</TextView>
                                    </View>
                                </TouchableOpacity>
                        }
                        <View style={{width: Display.w1(12)}}/>
                        <TouchableOpacity onPress={press.onPress(this.btnShoppingCar)}
                                          style={[styles.middle, styles.center, {
                                              borderRadius: Display.w1(36),
                                              height: Display.w1(36),
                                              width: Display.w1(96),
                                              marginRight: Display.w1(8),
                                              backgroundColor: statusStr == '' ? global_mainColor.mainColor : '#808080'
                                          }]}>
                            <View style={[styles.middle]}>
                                <TextView style={{fontSize: 12, color: "#ffffff"}}>加入购物车</TextView>
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={
                            () => {
                                if(noticeStr){
                                    Toast.show(noticeStr, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                }else{
                                    this.btnSubmit()
                                    // if(this.props.scrollToEnd){
                                    //     this.props.scrollToEnd();
                                    // }
                                }
                            }
                        } style={[styles.middle, styles.center, {
                            borderRadius: Display.w1(36),
                            height: Display.w1(36),
                            width: Display.w1(96),
                            marginRight: Display.w1(16),
                            backgroundColor: statusStr == '' ? global_mainColor.mainColor : '#808080'
                        }]}>
                            <TextView style={{fontSize: 12, color: "#ffffff"}}>立即购买</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }

    apiAddToMyCollect = () => {
        const addCollectParams = {
            contentCode: this.props.data ? this.props.data.code:'',
                type: 'event'
        }
        addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isCollection: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    cancelCollection = () => {
        const cancelParams = {
            contentCode: this.props.data ? this.props.data.code:'',
            type: 'event'
        }
        cancelCollect(cancelParams, (status, resultCode, message, data) => {
            this.setState({isCollection: false})
            Toast.show('取消成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    btnCollection = () => {
        // if (this.state.isCollection) {
        //     Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        //     return
        // }
        let user = api.d.user;
        if (user == null) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
            return;
        }
        let focus = !this.state.isCollection;
        if (focus) {
            this.apiAddToMyCollect();
        }else {
            this.cancelCollection();
        }
    }
    btnSubmit = () =>{
        //打开支付页面
        let { data } = this.props;
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "ProductOrderInputView", options: {data:data}});
    }

    btnShoppingCar = () => {
        let { data, changeSkuMapReducer } = this.props;
        let mapData =  changeSkuMapReducer[data.productCode];
        if(!data || !mapData){
            return;
        }
        //添加统一提示
        const statusStr = productUtil.submitCheckDetail(data,mapData);
        const noticeStr = statusStr ? productUtil.statusMessage(statusStr):''
        if(noticeStr){
            Toast.show(noticeStr, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else{
            this.selectSku();
        }
    }

    selectSku = () => {
        let user = api.d.user;
        if (user == null) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
            return;
        }
        if (this.props.skuSelectPopCall) {
            this.props.skuSelectPopCall();
        }
    }

    openMerchant = () => {
        if (this.props.data) {
            if (this.props.videoRefPause) {
                this.props.videoRefPause();
            }
            // DeviceEventEmitter.emit('NavView',{
            //     func:'navigate',
            //     name:'GuideRealEstate',
            //     options:{
            //         userId: this.props.data.merchant.userId,
            //         code: this.props.data.merchant.code,
            //         scene:'order',
            //         sceneDT:this.props.data.id ? this.props.data.id : '0',
            //     }});

            util.touchRouterWechat(this.props.data.merchant.code,'home',  {
                userId: this.props.data.merchant.userId,
                code: this.props.data.merchant.code,
                scene:'order',
                sceneDT:this.props.data.id ? this.props.data.id : '0',
            });
        }
    }

    btnChatMessages = () => {
        if (!this.props.data) {
            return;
        }
        let user = api.d.user;
        if (user == null) {
            if (this.props.videoRefPause) {
                this.props.videoRefPause();
            }
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
            return;
        }
        api.HuanXinImUserInfo(this.props.data.merchant.userId, this.HuanXinImUserInfoSuccess, this.HuanXinImUserInfoError);
    }


    HuanXinImUserInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            if (this.props.videoRefPause) {
                this.props.videoRefPause();
            }
           // this.openView('IMSingleChatPage', {data: data});
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'IMSingleChatPage', options:{data: data}});
        }
    }

    HuanXinImUserInfoError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
}

const mapStateToProps = (state) => {
    const { ChangeSkuMapReducer } = state
    return {
        changeSkuMapReducer:ChangeSkuMapReducer,
    }

}
export default  connect(mapStateToProps)(ProductBottomView);
