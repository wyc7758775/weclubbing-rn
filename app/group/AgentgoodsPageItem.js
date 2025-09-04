/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Linking} from "react-native";

import Toast from "react-native-root-toast";

import press from "../core/press";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import Display from "../core/Display";

import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";

import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
//import AnalyticsUtil from "../AnalyticsUtil";

class AgentgoodsPageItem extends Component<{}> {

    constructor(props) {
        super(props);
        var priceChanged = 0;
        if (this.props.data && this.props.data.onshelf) {
            if (this.props.data.onshelf.priceChanged === 1) {
                priceChanged = 1;
            }
        }

        this.state = {
            bShowMore:false,
            data:this.props.data ? this.props.data : null,
            priceChanged:priceChanged,
        };
    }

    static defaultProps = {
        data:null,
        bHaveHead:false,
        bHaveFoot:false,
        onPressShowMore:null,
        merchantData:null,
    };

    props : {
        data:any,
        bHaveHead:PropTypes.bool,
        bHaveFoot:PropTypes.bool,
        onPressShowMore:PropTypes.func,
        merchantData:any,
    };

    componentDidMount() {
    }

    openProductStore = () => {
        if (api.d.user && this.state.data && this.state.data.product && this.state.data.product.store) {
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'GuideRealEstate',
                options: {code: this.state.data.product.storeCode, userId:api.d.user.id},
            });
            //util.touchRouterWechat(this.state.data.product.storeCode,'home',  {code: this.state.data.product.storeCode, userId:api.d.user.id});

        }
        this.hideShowMore();
    }

    openDetail = () => {
        if (this.state.data && this.state.data.onshelf) {
            //操作埋点
            //AnalyticsUtil.eventCount('agent_todetails');

            //设置已读
            this.setState({priceChanged:0});
            var params = {
                onshelfCode:this.state.data.onshelf.code,
            };
            api.setPriceChangedReaded(params,
                (status, resultCode, message, data) => {
                    MessagePushServiceReceive.messageReq();
                },
                (status, resultCode, message, data) => {
                }
            );
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'MerchantProduct',
                options: {data: this.state.data}
            });
        }
        this.hideShowMore();
    }

    hideShowMore = () => {
        this.setState({bShowMore:false});
    }

    btnShowMore = () => {
        if (!this.state.bShowMore && this.props.onPressShowMore) {
            this.props.onPressShowMore();
        }
        this.setState({bShowMore:!this.state.bShowMore});
    }

    btnEdit = () => {
        if (this.state.data) {
            //操作埋点
            //AnalyticsUtil.eventCount('agent_edit');

            // if (this.state.data.status == 1) {
            //     Toast.show('需要下架商品才能进行编辑', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //     return;
            // }
            if (this.state.data.product.status == 2 || this.state.data.product.status == 4) {
                Toast.show('该商品的货源已下架', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else if (this.state.data.product.status == 3) {
                Toast.show('该商品的货源已过期', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ActivityEdit',
                    options: {data: this.state.data}
                });
            }
        }
        this.hideShowMore();
    }

    btnStatus = () => {
        if (this.state.data) {
            var status = (this.state.data.status == 2 || this.state.data.status == 4) ? 1 : 2;
            api.eventUpdateStatus(this.state.data.code, status, this.eventCodeStatusSuccess, this.eventCodeStatusError);
            this.btnShowMore();

            if (status == 2) {
                //操作埋点
                //AnalyticsUtil.eventCount('agent_lower');
            }
        }
    };

    eventCodeStatusSuccess = (status, resultCode , message, data) => {
        if(this.state.data.status == 2 || this.state.data.status == 4){
            Toast.show('上架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            var data = this.state.data;
            data.status = 1;
            this.setState({data:data});
        }else {
            var data = this.state.data;
            data.status = 2;
            this.setState({data:data});
            Toast.show('下架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    };
    eventCodeStatusError = (status, resultCode , message, data) => {
        if (this.state.data.status == 2 || this.state.data.status == 4) {
            var reason = '';
            if (resultCode == 'update_event_status_error') {
                reason = message;
            }
            Toast.show('上架失败 '+reason, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('下架失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    btnDel = (data) => {
        //操作埋点
        //AnalyticsUtil.eventCount('agent_del');

        util.AlertDialog('提示','是否删除此商品', ()=>{this.deldete(data)});
    }

    deldete = (data) => {
        if (data.typeCode == 'original') {
            api.originalEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'inreward') {
            api.inrewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'universalRebate') {
            api.rebateEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'reward') {
            //删除旧版活动
            api.rewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'discount') {
            //删除旧版活动
            api.discountEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }
        this.hideShowMore();
    }

    btnCopyProductNew = () => {
        if (this.state.data) {
            //操作埋点
            //AnalyticsUtil.eventCount('agent_copy_send');

            if (this.state.data.status == 2 || this.state.data.status == 4) {
                Toast.show('请先上架再发布', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else if (this.state.data.product.status == 2 || this.state.data.product.status == 4) {
                Toast.show('该商品的货源已下架', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else if (this.state.data.product.status == 3) {
                Toast.show('该商品的货源已过期', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ActivityTypeSelect', options:{onPress:this.activityTypeSelectOnPress}});
            this.btnShowMore();
        }
    };

    activityTypeSelectOnPress = (type) => {
        if (this.state.data) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductActivityNew', options:{merchantData:this.props.merchantData,activityType:type, productData:this.state.data.product}});
        }
    }

    eventCancelSuccess = (status, resultCode , message, data) => {
        if (this.props.onPress){
            this.props.onPress();
        }
        Toast.show('删除成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    eventCancelError = (status, resultCode , message, data) => {
        Toast.show('删除失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getProductTypeView = (data) => {
        if (!data || !data.product) {
            return null;
        }

        //货源类型view
        var productTypeView = null;
        var logisticsView = <View style={[styles.editLine, { borderColor: "#ff6f00", borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: "#ff6f00", paddingHorizontal:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>邮</TextView>
            </View>
            <TextView style={{fontSize:10, color: "#ff6f00", marginRight:4, marginLeft:2}}>物流商品</TextView>
        </View>;

        var serviceView = <View style={[styles.editLine, { borderColor: global_mainColor.mainColor, borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, paddingHorizontal:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>自</TextView>
            </View>
            <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:4, marginLeft:2}}>到店商品</TextView>
        </View>;

        if (data.product.typeCode == 'virtual') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingHorizontal:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>虚</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:4, marginLeft:2}}>虚拟商品</TextView>
            </View>;

        }else if (data.product.typeCode == 'deposit') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingHorizontal:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>订</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:4, marginLeft:2}}>定金商品</TextView>
            </View>;
        }else if (data.product.typeCode == 'logistics') {
            productTypeView = logisticsView;
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        }else if (data.product.typeCode == 'service') {
            productTypeView = serviceView;
        }

        return productTypeView;
    }

    render() {
        var data = this.state.data;
        if (!data || !data.product) {
            return null;
        }
        var image = null;
        if(data.fileJson && data.fileJson.length > 0){
            var file = JSON.parse(data.fileJson);
            image = api.toSource(file.illustration[0]);
        }

        var minPrice = 0;
        var maxPrice = 0;
        if (data.onshelf && data.onshelf.onshelfSkus) {
            for(var i = 0; i < data.onshelf.onshelfSkus.length; i++) {
                var item = data.onshelf.onshelfSkus[i];
                if (minPrice == 0 || item.price < minPrice) {
                    minPrice = item.price;
                }
                if (item.price > maxPrice) {
                    maxPrice = item.price;
                }
            }
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }

        var minChannelPrice = 0;
        var maxChannelPrice = 0;
        if (data.product && data.product.skus) {
            for(var i = 0; i < data.product.skus.length; i++) {
                var item = data.product.skus[i];
                if (minChannelPrice == 0 || item.price < minChannelPrice) {
                    minChannelPrice = item.price;
                }
                if (item.price > maxChannelPrice) {
                    maxChannelPrice = item.price;
                }
            }
        }

        var stringChannelPrice = util.fen2yuan(minChannelPrice, true);
        if (minChannelPrice !== maxChannelPrice) {
            stringChannelPrice += ' - ' + util.fen2yuan(maxChannelPrice, true);
        }

        var strEndTime = "";
        var nowTime = new Date().getTime();
        if(data.endTime){
            var days=Math.floor((data.endTime - nowTime)/(24*3600*1000));

            //计算出小时数
            var leave1=(data.endTime - nowTime)%(24*3600*1000);//计算天数后剩余的毫秒数
            var hours=Math.floor(leave1/(3600*1000));
            //计算相差分钟数
            var leave2=leave1%(3600*1000);        //计算小时数后剩余的毫秒数
            var minutes=Math.floor(leave2/(60*1000));
            //计算相差秒数
            var leave3=leave2%(60*1000);      //计算分钟数后剩余的毫秒数
            var seconds=Math.round(leave3/1000);
            var dayStr = days > 0 ? days+'天 ' : '';
            var hourStr = hours < 10 ? '0'+hours : hours;
            var minStr = minutes < 10 ? '0'+minutes : minutes;
            var secStr = seconds < 10 ? '0'+seconds : seconds;
            if (days > 365) {
                strEndTime = '长期有效';
            } else if (days > 0) {
                strEndTime = days+'天后结束';
            }else {
                strEndTime = hourStr+" : "+minStr+" : "+secStr+'后结束';
            }
            // strEndTime = dayStr+hourStr+" : "+minStr+" : "+secStr+'后结束';
        }
        //审核状态
        var currentAuditEventSub = data.currentAuditEventSub;

        var strStatusOp = "";
        var auditReasonName = '';
        if (data.status == 1) {
            strStatusOp = "下架";
        }else if (data.status == 2) {
            strStatusOp = "上架";
        }else if (data.status == 4) {
            strStatusOp = "上架";
        }

        var strStatus = "";
        if (data.status == 1) {
        }else if (data.status == 2) {
            strStatus = "已下架";
        }else if (data.status == 3) {
            strStatus = "已过期";
        }else if (data.status == 4) {
            strStatus = "商品被下架";
            if (currentAuditEventSub) {
                auditReasonName = currentAuditEventSub.reasonName;
            }
        }

        var productState = data.product.status;
        if (productState == 1) {
        }else if (productState == 2) {
            strStatus = "货源已下架";
        }else if (productState == 3) {
            strStatus = "货源已过期";
        }else if (productState == 4) {
            strStatus = "货源被下架";
        }

        var bHaveHead = this.props.bHaveHead;
        var bHaveFoot = this.props.bHaveFoot;
        var topRadius = !bHaveHead ? 6 : 0;
        var bottomRadius = !bHaveFoot ? 6 : 0;

        var productImg = null;
        var productStr = '';
        var productStrColor = "#71b7ff";
        if (data.product) {
            if (util.getTypeCodeType(data.product.typeCode) == 'EntityProduct') {
                productImg = <Image style={{width:Display.w1(15), height:Display.w1(15)}} source={require('../img/merchant/group/productE.png')}/>
                productStr = '实体商品';
            }else if (util.getTypeCodeType(data.product.typeCode) == 'VirtualProduct') {
                productImg = <Image style={{width:Display.w1(15), height:Display.w1(15)}} source={require('../img/merchant/group/productV.png')}/>
                if (data.product.typeCode == 'deposit') {
                    productStr = '虚拟商品·定金';
                }else {
                    productStr = '虚拟商品';
                }
                productStrColor = "#ffd971";
            }
        }

        var productTypeView = this.getProductTypeView(data);

        return (
            <TouchableOpacity style={[{width:Display.w1(343), marginLeft:Display.w1(16), paddingHorizontal:Display.w1(12), paddingTop:Display.w1(12), backgroundColor:"#ffffff",
                borderTopLeftRadius:topRadius, borderTopRightRadius:topRadius, borderBottomLeftRadius:bottomRadius, borderBottomRightRadius:bottomRadius
            }]}
                              onPress={press.onPress(this.openDetail)} activeOpacity={0.9}
            >
                {/*商家信息*/}
                {
                    !bHaveHead && data.product && data.product.store ?
                        <TouchableOpacity style={[styles.line, styles.middle, {marginBottom:Display.w1(12)}]} onPress={press.onPress(this.openProductStore)}>
                            <Image style={{width:Display.w1(18), height:Display.w1(18), borderRadius:Display.w1(9)}} source={api.toSource(data.product.store.bgUrls[0])}/>
                            <TextView style={{fontSize:12, color:'#323232', width:Display.w1(140), marginLeft:Display.w1(10)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.product.store.name}</TextView>
                            <View style={styles.flex}/>
                            <Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('../img/icon/location.png')}/>
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(5)}}>{data.product.store.merchantCity.name}</TextView>
                        </TouchableOpacity>
                        :null
                }
                {
                    data.product ?
                        <View style={[styles.line, styles.middle, {marginBottom:Display.w1(8)}]}>
                            {productImg}
                            <TextView style={{fontSize:12, color:productStrColor, marginLeft:Display.w1(8)}}>{productStr}</TextView>
                            <View style={styles.flex}/>
                            {
                                data.product.orderLogisticsTemple ?
                                    <TextView style={{maxWidth:Display.w1(160), fontSize: 12, color: "#a0a0a0"}}>运费模板：{data.product.orderLogisticsTemple.name}</TextView>
                                    :null
                            }
                        </View>
                        :null
                }
                <View style={[styles.line, {maxHeight:Display.w1(100)}]}>
                    <View>
                        {
                            image ?
                                <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={4} source={image} />
                                :
                                <View style={{width:Display.w1(90),height:Display.w1(90),borderRadius:4,backgroundColor:"#eeeeee"}}/>
                        }
                        {
                            strStatus.length > 0 ?
                                <View style={[styles.centerView, styles.absolute, {backgroundColor:'#00000040', borderRadius:4, width:Display.w1(90), height:Display.w1(90)}]}>
                                    <TextView style={{fontSize:16, color:'#fff'}}>{strStatus}</TextView>
                                </View>
                                :null
                        }
                    </View>
                    <View style={{marginLeft:Display.w1(12), height:'100%'}}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:16, color:'#202020', fontWeight:'600', width:Display.w1(215)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.title}</TextView>
                            {
                                this.state.priceChanged == 1 ?
                                    <View style={{width:6, height:6, borderRadius:3, backgroundColor:'#FF0000'}}/>
                                    :null
                            }
                        </View>
                        {
                            data.description && data.description.length > 0 ?
                                <TextView style={{width:Display.w1(215), fontSize:12, color:'#a0a0a0', marginTop:Display.w1(4)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.description}</TextView>
                                :null
                        }
                        <View style={[styles.line, styles.bottom, {marginTop:Display.w1(5)}]}>
                            <TextView style={{fontSize:12, color:'#ff6f00'}}>¥</TextView>
                            <TextView style={{fontSize:16, color:'#ff6f00', marginLeft:2}}>{stringPrice}</TextView>
                            {/*<TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(8)}}>出厂价格¥</TextView>*/}
                            {/*<TextView style={{fontSize:16, color:'#a0a0a0'}}>{stringChannelPrice}</TextView>*/}
                        </View>
                        <View style={[styles.line,styles.middle, {marginTop:Display.w1(4)}]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{strEndTime}</TextView>
                            <View style={{flex:1}}></View>
                            {productTypeView}
                            <View style={[styles.centerView,{borderRadius: 4, borderWidth:1, borderColor:'#ff6f00', marginLeft:Display.w1(4), paddingHorizontal:Display.w1(4)}]}>
                                <TextView style={{fontSize:10, color:'#ff6f00'}}>{data.typeCodeName}</TextView>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={{height:Display.w1(24)}}>
                    {
                        auditReasonName.length > 0 ?
                            <TextView style={{fontSize:10, color:'#fb5c56', marginTop:Display.w1(5)}}>下架原因：{auditReasonName}</TextView>
                            :null
                    }
                    {/*物流模板变动被下架原因*/}
                    {
                        this.state.data.status == 2 && this.state.data.memo && this.state.data.memo.length > 0 ?
                            <TextView style={{fontSize:10, color:'#fb5c56', marginTop:Display.w1(5)}}>{this.state.data.memo}</TextView>
                            :null
                    }
                </View>
                <View style={[styles.line, styles.middle]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>参与人数：{data.attendNum}</TextView>
                    <View style={{flex:1}}/>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(28), marginLeft:Display.w1(20), borderRadius:14, borderWidth:1, borderColor:"#a0a0a0"}]}
                                      onPress={press.onPress(this.btnEdit)}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>编辑商品</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView,{paddingHorizontal:Display.w1(7),height:Display.w1(28),marginLeft:Display.w1(13)}]} onPress={press.onPress(this.btnShowMore)}>
                        <TextView style={{fontSize:12, color:'#202020'}}>更多</TextView>
                    </TouchableOpacity>
                    {/*<ButtonSubmitTask onPress={press.onPress(this.btnEdit)} tWidth={Display.w1(80)} backgroundColor={"#a0a0a0"} borderColor={"#a0a0a0"} colorType={true} other={true} label={"编辑商品"} />*/}
                    {/*<TouchableOpacity style={[styles.centerView,{width:Display.w1(40),height:Display.w1(30),marginLeft:Display.w1(20)}]} onPress={press.onPress(this.btnShowMore)}>*/}
                        {/*<TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{color:'#323232'}]}>更多</TextView>*/}
                    {/*</TouchableOpacity>*/}
                </View>
                {
                    bHaveFoot ?
                        <View style={{width:Display.w1(319), height:1, backgroundColor:'#eeeeee', marginTop:Display.w1(12)}}/>
                        :<View style={{height:Display.w1(12)}}/>
                }
                {
                    this.state.bShowMore ?
                        <View style={[styles.absolute, {right:0, bottom:Display.w1(35), padding:5}]}>
                            <View style={[{width:Display.w1(75), backgroundColor:'#fff', borderRadius:3, borderColor: "#eeeeee",
                                shadowColor: "rgba(128, 128, 128, 0.5)",
                                shadowOffset: { width: 2, height: 2},
                                shadowOpacity: 1,
                                shadowRadius: 3,
                                elevation: 2,
                            }]}>
                                <TouchableOpacity style={[styles.centerView, {height:Display.w1(40)}]}
                                                  onPress={press.onPress(this.btnCopyProductNew)}
                                >
                                    <TextView style={{fontSize:12, color:'#202020'}}>复制发布</TextView>
                                </TouchableOpacity>
                                <View style={{height:1, backgroundColor:'#eeeeee', marginLeft:Display.w1(12), marginRight:Display.w1(12)}}/>
                                <TouchableOpacity style={[styles.centerView, {height:Display.w1(40)}]}
                                                  onPress={press.onPress(this.btnStatus)}
                                >
                                    <TextView style={{fontSize:12, color:'#202020'}}>{strStatusOp}</TextView>
                                </TouchableOpacity>
                                <View style={{height:1, backgroundColor:'#eeeeee', marginLeft:Display.w1(12), marginRight:Display.w1(12)}}/>
                                <TouchableOpacity style={[styles.centerView, {height:Display.w1(40)}]}
                                                  onPress={press.onPress(this.btnDel, {typeCode:data.typeCode, eventCode:data.code})}
                                >
                                    <TextView style={{fontSize:12, color:'#202020'}}>{'删除商品'}</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        :null
                }
            </TouchableOpacity>
        );
    }
}

export default AgentgoodsPageItem;