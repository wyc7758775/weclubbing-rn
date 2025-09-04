/**
 *
 */
import React, {PureComponent} from 'react';
import {DeviceEventEmitter, Image, Platform, TouchableOpacity, View} from "react-native";
import Display from "../core/Display";
import PropTypes from 'prop-types';
import styles from "../core/styles";
import TextView from "../component/TextView";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";
import IndustryConstant from "../industry/IndustryConstant";
import productUtil from "./ProductUtil";
import {connect} from "react-redux";
/**
 * 商品详情的结束定时
 */
class ProductTopDataView extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            discountIsEnd:false,
            isEndTimeAfterYear:false,
        }
    }

    static defaultProps = {
        data:null,
        apple_event_hidden:false,
        isMineClerk:false,
        parentUserId:null,
        onPressShare:null,
    };

    props : {
        data:any,
        apple_event_hidden:PropTypes.bool,
        isMineClerk:PropTypes.bool,
        parentUserId:PropTypes.string,
        onPressShare:PropTypes.func,
    };

    render() {
        let { data, changeSkuMapReducer,isStaffArray,couPonArray } = this.props;
        let mapData =  changeSkuMapReducer[data.productCode];
        let isStaff = -1;
        if (!data || !mapData) {
            return null;
        }

        let merchantCode = data.merchant.code;
        if(isStaffArray && merchantCode && api.d.user && api.d.user.id){
            isStaff = isStaffArray[merchantCode+""+api.d.user.id];
        }
        let {minBonus, maxBonus ,minManagerBonus, maxManagerBonus, rebateeventBonus} = mapData;
        let discounts = couPonArray[data.onshelfCode]

        var infoTitle = "商品详情";
        if (data && data.title) {
            infoTitle = data.title;
        }
        var discountPrice = 0;
        if(data && data.discountPrice > 0){
            discountPrice = data.discountPrice;
            if(mapData.buyNum){
                discountPrice = data.discountPrice * mapData.buyNum;
            }
        }
        //拼接商品标签
        var infoTags = [];
        var okTipImg = <Image source={require("../img/merchant/okTip.png")}
                              style={{tintColor: "#858C96", width: Display.w1(14), height: Display.w1(14)}}></Image>
        let showTags = true;
        if (this.props.apple_event_hidden && this.props.apple_event_hidden == 1 && Platform.OS === "ios"){
            showTags = false;
        }
        if (data && data.tags) {
            if (showTags) {
                for (var i = 0; i < data.tags.length; i++) {
                    infoTags.push(
                        <View key={"tag" + i} style={[styles.line, styles.middle, {marginRight: Display.w1(12)}]}>
                            {okTipImg}
                            <TextView style={{
                                color: "#858C96",
                                fontSize: 13,
                                marginLeft: Display.w1(6)
                            }}>{data.tags[i]}</TextView>
                        </View>
                    )
                }
            }
        }
        if (data && data.product && data.product.typeCode) {
            if (data.product.typeCode == "service") {
                infoTags.push(
                    <View key={"tag_1"} style={[styles.line, styles.middle, {marginRight: Display.w1(12)}]}>
                        {okTipImg}
                        <TextView style={{color: "#858C96", fontSize: 13, marginLeft: Display.w1(6)}}>到店商品</TextView>
                    </View>
                )
            } else if (data.product.typeCode == "logistics") {
                var adreesTypeStr = '物流商品';
                if (data.addressType == 'user') {
                    adreesTypeStr = '物流商品';
                } else if (data.addressType == 'merchant') {
                    adreesTypeStr = '到店商品';
                }
                infoTags.push(
                    <View key={"tag_2"} style={[styles.line, styles.middle, {marginRight: Display.w1(12)}]}>
                        {okTipImg}
                        <TextView style={{
                            color: "#858C96",
                            fontSize: 13,
                            marginLeft: Display.w1(6)
                        }}>{adreesTypeStr}</TextView>
                    </View>
                )
            } else if (util.getTypeCodeType(data.product.typeCode) == 'VirtualProduct') {
                infoTags.push(
                    <View key={"tag_3"} style={[styles.line, styles.middle, {marginRight: Display.w1(12)}]}>
                        {okTipImg}
                        <TextView style={{color: "#858C96", fontSize: 13, marginLeft: Display.w1(6)}}>{util.getProductTypeCodeName(data.product.typeCode)}</TextView>
                    </View>
                )
            }

            if (discountPrice > 0) {
                if (showTags){
                    infoTags.push(
                        <View key={"tag_4"} style={[styles.line, styles.middle, {marginRight: Display.w1(12)}]}>
                            {okTipImg}
                            <TextView style={{color: "#858C96", fontSize: 13, marginLeft: Display.w1(6)}}>分享优惠</TextView>
                        </View>
                    )
                }
            }
        }

        var reward = util.fen2yuan(rebateeventBonus, true);
        var returnAbleStr = '';
        if(data && data.product){
            returnAbleStr = data.product.returnAble == 1 ? '支持退货' : '不可退货';
        }

        var minDamagePrice = 0;
        var maxDamagePrice = 0;
        var damagePriceStr = '';
        //sku
        var index = 0;
        let skuDataMap = productUtil.skuDataMap(data);
        for(var i in skuDataMap) {
            if (index == 0) {
                minDamagePrice = skuDataMap[i].damagePrice;
            }
            if (skuDataMap[i].damagePrice < minDamagePrice) {
                minDamagePrice = skuDataMap[i].damagePrice;
            }
            if (skuDataMap[i].damagePrice > maxDamagePrice) {
                maxDamagePrice = skuDataMap[i].damagePrice;
            }
            index++;
        }

        damagePriceStr = util.fen2yuan(minDamagePrice, true);
        if (minDamagePrice !== maxDamagePrice) {
            damagePriceStr += ' - ' + util.fen2yuan(maxDamagePrice, true);
        }
        let appleHidden = true;
        if (data && data.typeCode == 'universalRebate' && rebateeventBonus>0){
            appleHidden = true;
        }
        if(this.props.apple_event_hidden == 1 && Platform.OS === "ios"){
            appleHidden = false;
        }
        // ios为了过审，不能包含佣金字样
        let event_hiddenStr = '分享成交赚佣：¥ ';
        if (Platform.OS === "ios"){
            if(api.d.event_hidden == 1){
                event_hiddenStr = '分享成交补贴：¥ ';
            }else {
                event_hiddenStr = '分享成交赚佣：¥ ';
            }
        }else {
            event_hiddenStr = '分享成交赚佣：¥ ';
        }

        return(
            <View style={[{paddingHorizontal:Display.w1(12),backgroundColor:"#ffffff", paddingBottom:Display.w1(10), paddingTop:Display.w1(8)}]}>
                <View style={[styles.line, styles.middle]}>
                    {
                        appleHidden && data && data.typeCode == 'universalRebate' ?
                            <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(5), paddingVertical:1, marginRight:Display.w1(8), backgroundColor:'#fff8f2', borderRadius:20}]}>
                                <TextView style={{color:"#FF6F00", fontSize:10}}>{event_hiddenStr + reward}</TextView>
                            </View>
                            :null
                    }
                    {
                        data && data.totalNum ?
                            <TextView style={{fontSize:12, color:'#A0A0A0'}}>销量：{data.totalNum}</TextView>
                            :null
                    }
                    <View style={styles.flex}/>
                </View>
                <View style={[styles.line, {marginTop:Display.w1(8)}]}>
                    <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{fontSize:util.displayFontSizeLock(16), color:global_mainColor.textBlack, width:Display.w1(338), fontWeight:'500'}}>{infoTitle}</TextView>
                </View>
                {
                    data.allowCoupon == 0 && data.isVipStore == '1' && data.currentUserIsEventStoreVip == '1' ?
                        <TextView style={{fontSize:util.displayFontSizeLock(13),color:"#FF6F00", marginTop:Display.w1(8)}}>{'该商品不参与优惠券活动，不可用预充值支付'}</TextView>
                        :null
                }
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(12)}]}>
                    {infoTags}
                    <View style={{flex:1}}></View>
                    {appleHidden ? <TouchableOpacity style={[styles.line,styles.middle]}
                                                     onPress={press.onPress(
                                                         () => {
                                                             if(this.videoRef){
                                                                 this.videoRef.pause();
                                                             }
                                                             DeviceEventEmitter.emit('NavView',{func:'navigate', name:'HtmlContent', options:{content:{title:'玩法说明',url:IndustryConstant.link_playIntroduce}}});
                                                         }
                                                     )}
                    >
                        <Image source={require("../img/icon/help.png")} style={{tintColor:"#858C96",width:Display.w1(14),height:Display.w1(14)}}></Image>
                        <TextView style={[styles.paddingLeft4, {fontSize:13,color:"#858C96"}]}>玩法说明</TextView>
                    </TouchableOpacity> : null}
                </View>
                {/*分享优惠*/}
                {
                    data && data.typeCode &&  discountPrice > 0 ?
                        <TouchableOpacity style={[styles.editLine, {marginTop:Display.w1(10), paddingVertical:Display.w1(8), paddingHorizontal:Display.w1(8), backgroundColor:'#fff5f4', borderRadius:8}]}
                                          onPress={press.onLogin(this.props.onPressShare)}
                        >
                            <Image style={{width:Display.w1(42), height:Display.w1(16), resizeMode:"contain"}} source={require("../img/icon/share_discount.png")}></Image>
                            <TextView style={{fontSize:11, color:'#FF3B30', marginLeft:Display.w1(12)}}>{'购买前先分享，购买享受每单¥' + util.fen2yuan(discountPrice, true) + '优惠'}</TextView>
                            <View style={styles.flex}/>
                            {
                                discounts && discounts.length > 0 ?
                                    <TextView style={{fontSize:11, color:'#D8D8D8'}}>{'已分享'}</TextView>
                                    :
                                    <TextView style={{fontSize:11, color:'#FF3B30'}}>{'分享'}</TextView>
                            }
                        </TouchableOpacity>
                        :null
                }
                {
                    data && data.product && data.product.typeCode == 'deposit' && data.endTime ?
                        <TextView style={{fontSize:14, color:'#fe2130', marginTop:Display.w1(10)}}>结束时间：{util.format(data.endTime, "YYYY-MM-DD HH:mm")+':00'}</TextView>
                        :null
                }
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(12)}]}>
                    <View style={{paddingHorizontal:Display.w1(4), paddingVertical:0, borderRadius:4, backgroundColor:global_mainColor.backgroundColor}}>
                        <TextView style={{fontSize:10, color: '#858C96'}}>{returnAbleStr}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    {
                        data && data.product && data.product.typeCode == 'deposit' && data.product.returnAble == 1 && (minDamagePrice || maxDamagePrice) ?
                            <TextView numberOfLines={2} style={{width:Display.w1(300),fontSize:11, color: global_mainColor.textBlack, marginLeft:Display.w1(12)}}>此商品包含违约金，如需退款，将被扣除违约金：¥{damagePriceStr}</TextView>
                            :
                            data && data.eventSales && data.eventSales.totalNum ?
                                <TextView style={{fontSize:11, color: global_mainColor.textBlack, marginLeft:Display.w1(12)}}>销量：{data.eventSales.totalNum}</TextView>
                                :
                                null
                    }
                </View>

            </View>
        )
    }
}
const mapStateToProps = (state) => {
    const {ChangeSkuMapReducer, CouPonListReducer,StaffReducer } = state
    return {
        couPonArray:CouPonListReducer,
        isStaffArray:StaffReducer,
        changeSkuMapReducer:ChangeSkuMapReducer,
    }
}
export default  connect(mapStateToProps)(ProductTopDataView);
