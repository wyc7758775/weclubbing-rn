/**
 *
 */
import React, {PureComponent} from 'react';
import {DeviceEventEmitter, Image, TouchableOpacity, View, ScrollView} from "react-native";
import Display from "../core/Display";
import PropTypes from 'prop-types';
import styles from "../core/styles";
import TextView from "../component/TextView";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";
import TextInput from "../component/textinput";
import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";
import Toast from "react-native-root-toast";
import ProductLogistics from "./components/ProductLogistics";
import {connect} from "react-redux";
import productUtil from "./ProductUtil";
import productApi from "./api/index";
import {changeSku, couponListSuccess, logisticsChange} from "./redux/action/DetailDataAction";
import ProductSkus from "./components/ProductSkus";
import SkuItem from "./components/SkuItem";
import MemberCoupons from "./components/MemberCoupons";
import MermberCouponsSelect from "./components/MermberCouponsSelect";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import PopupTips from "../component/PopupTips";
import constant from "../core/constant";
import PayPasswordPopup from "../component/PayPasswordPopup";
import MultiView from "../component/multiview";
import MySwtich from "../component/MySwtich";

/**
 * 商品详情的sku部分，购买数量，收货地址，支付方式，备注，价格计算
 */
class ProductOrderInputView extends NavView {
    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            this.data = this.props.navigation.state.params.data;
        }

        this.state={
            memo:'',
            linkman: api.d.user && api.d.user.nickname ? api.d.user.nickname : '',
            phone: api.d.user && api.d.user.phone ? api.d.user.phone : '',
            XXAddress: "",
            switchAdrrStatus: true,
            address: null,
            status: 'content',
            logisticCheck: false,

        }
        this.initCoupon();
    }

    componentDidMount(){
        this.loginListener = DeviceEventEmitter.addListener("onLoginSuccess", this.refresh);
        this.shareCoupons = DeviceEventEmitter.addListener("shareCoupons", this.refresh);
        //this.props.onRef(this);
    }
    componentWillUnmount(): void {
        this.loginListener && this.loginListener.remove();
        this.shareCoupons && this.shareCoupons.remove();
    }

    getMemo = () =>{
        let { changeSkuMapReducer } = this.props;
        let data = this.data;
        let mapData =  changeSkuMapReducer[data.productCode];
        let selectArr = mapData.otherSelectMap;
        let memo = '';
        try{
            if(selectArr){
                for(let i in selectArr){
                    let str = i + ':'+ selectArr[i].value;
                    if(memo){
                        memo = memo + "&" + str;
                    }else{
                        memo = str;
                    }
                }
            }
        }catch (e) {

        }
        memo = memo ? memo + "&"+ this.state.memo:this.state.memo;
        return memo;
    }

    getAddress = () =>{
        if(this.data && this.data.product && (this.data.product.typeCode == 'deposit' || this.data.product.typeCode == 'virtual')){
            return {
                phone:this.state.phone,
                linkman:this.state.linkman,
            }
        }

        if(this.logistics){
           return  this.logistics.getCurrentAddress();
        }else{
            return null;
        }
    }

    // submitPay = (params,totalPay) => {
    //     //调用支付第三方
    //     if (this.thirdPay) {
    //         if (this.thirdPay) {
    //             this.thirdPay.setPrice(totalPay);
    //             this.thirdPay.paySubmit('product', params);
    //         } else {
    //             Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    //         }
    //     }
    //
    // }

    refresh = () =>{
        this.getCoupon();
    }

    static defaultProps = {
        data:null,
        submit:null,
        checkOrderSuccess:null,
        checkOrderError:null,
        setLoadStatus:null,
    };

    props : {
        data:any,
        submit:PropTypes.func,
        checkOrderError:PropTypes.func,
        setLoadStatus:PropTypes.func,
    };

    render (){
        return(
            <View style={{flex:1}}>
                <TitleBar leftView={this.getBackView()} titleView={'填写订单'} />
                <MultiView status={this.state.status}
                           renderContentView={this.renderContentView}/>
            </View>

        )
    }

    renderContentView = () => {
        let {  specListArray, changeSkuMapReducer,couPonArray, couponCountReducer, logisticsReducer, logisticsReducerTemple, useBalanceReducer } = this.props;
        let data = this.data;
        let specList = specListArray[data.productCode];
        let mapData =  changeSkuMapReducer[data.productCode];
        if (!data || !specList || !mapData) {
            return null;
        }

        let selectPropertiesStr = this.getSelectPropertiesStr();
        let discounts =  couPonArray[data.onshelfCode];
        let skuDataMap = productUtil.skuDataMap(data);
        let buyNum = 1;
        if(mapData && mapData.buyNum != null){
            buyNum = mapData.buyNum;
        }

        var dashLen = [];
        for (var i = 0; i < 6; i++) {
            dashLen.push(i);
        }
        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        var minDamagePrice = 0;
        var maxDamagePrice = 0;
        var referencePrice = 0;
        var stringPrice = '';
        var productPrice = '';
        var damagePriceSkuStr = '';
        var damagePriceTotalStr = '';
        var imgUrl = null;
        if (data) {
            //sku
            var index = 0;
            for (var i in skuDataMap) {
                if (index == 0) {
                    minPrice = skuDataMap[i].price;
                    minDamagePrice = skuDataMap[i].damagePrice;
                }
                stockTotalNum += skuDataMap[i].stock;
                if (skuDataMap[i].price < minPrice) {
                    minPrice = skuDataMap[i].price;
                }
                if (skuDataMap[i].price > maxPrice) {
                    maxPrice = skuDataMap[i].price;
                }
                if (skuDataMap[i].damagePrice < minDamagePrice) {
                    minDamagePrice = skuDataMap[i].damagePrice;
                }
                if (skuDataMap[i].damagePrice > maxDamagePrice) {
                    maxDamagePrice = skuDataMap[i].damagePrice;
                }
                index++;
            }

            var totalPrice = minPrice;
            var productPrice = minPrice;
            //已经选完规格
            if (skuDataMap[selectPropertiesStr]) {
                var skuItemData = skuDataMap[selectPropertiesStr];
                minPrice = skuItemData.price;
                maxPrice = skuItemData.price;
                minDamagePrice = skuItemData.damagePrice;
                maxDamagePrice = skuItemData.damagePrice;
                totalPrice = skuItemData.price * buyNum;
                productPrice = skuItemData.price * buyNum;
                stockTotalNum = skuItemData.stock;
                imgUrl = skuItemData.url;
                if (skuItemData.referencePrice) {
                    referencePrice = skuItemData.referencePrice;
                }
            }

            stringPrice = util.fen2yuan(minPrice, true);
            if (minPrice !== maxPrice) {
                stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
            }

            damagePriceSkuStr = util.fen2yuan(minDamagePrice, true);
            if (minDamagePrice !== maxDamagePrice) {
                damagePriceSkuStr += ' - ' + util.fen2yuan(maxDamagePrice, true);
            }
            damagePriceTotalStr = util.fen2yuan(minDamagePrice * buyNum, true);
            if (minDamagePrice !== maxDamagePrice) {
                damagePriceTotalStr += ' - ' + util.fen2yuan(maxDamagePrice * buyNum, true);
            }

            try {
                //取默认图
                if (data.fileJson && !imgUrl) {
                    var fileUrls = JSON.parse(data.fileJson).illustration;
                    if (fileUrls[0] && util.isImage(fileUrls[0])) {
                        imgUrl = fileUrls[0];
                    }
                }
            } catch (e) {

            }

        }

        //商品折扣
        var coupon = 0.00;
        var zekou = this.getShareDiscountPrice();
        coupon = util.fen2yuan(zekou);
        var isLogistic = this.bUserInputAddress();
        let code = data.onshelfCode + selectPropertiesStr;
        let couponCountPrice = couponCountReducer[code]
        && couponCountReducer[code].couponPrice != undefined
        && couponCountReducer[code].couponPrice != null ? couponCountReducer[code].couponPrice:0;

        var isEmail = true;
        var logisticsFee = 0;
        var logisticsPrice = 0;
        var decribe = null;
        let logisticsData = null;
        let addressProvinceCode = null;
        if (isLogistic) {
            var skus = null;
            if (data && data.product && data.product.skus && data.product.skus.length > 0) {
                var skus = data.product.skus;
                for (var i = 0; i < skus.length; i++) {
                    if (skus[i].properties && skus[i].properties == selectPropertiesStr) {
                        skus = skus[i];
                        break;
                    }
                }
            }
            if (data && data.product && data.product.code && logisticsReducerTemple && logisticsReducer) {
                logisticsData = logisticsReducerTemple[data.product.code];
                if (logisticsData && logisticsReducer.provinceCode) {
                    addressProvinceCode = logisticsReducer.provinceCode;
                    var logistics = util.logisticsCharging(logisticsData, addressProvinceCode, buyNum, skus);
                    if (logistics && logistics.logistic) {
                        logisticsFee = this.state.logisticCheck ? 0 : util.fen2yuan(logistics.price);
                        logisticsPrice = this.state.logisticCheck ? 0 :logistics.price;
                        decribe = this.state.logisticCheck ? "" :logistics.decribe;
                    } else {
                        isEmail = false;
                    }
                }
            }
        }

        //未抵扣预充值金额的价格
        var finalPriceNoBalance = totalPrice - zekou + logisticsPrice - couponCountPrice;
        //最终价格
        var finalPrice = totalPrice - zekou + logisticsPrice - couponCountPrice;
        let balance = 0;
        if (data && couponCountReducer) {
            let code = data.onshelfCode + selectPropertiesStr;
            let vipCoupon = couponCountReducer[code];
            if (vipCoupon) {
                balance = vipCoupon.allowDeductionBalance;
            }
        }

        let bUseBalance = false;
        if(useBalanceReducer && useBalanceReducer[data.code]){
            //是否选择抵扣
            bUseBalance = useBalanceReducer[data.code];
        }
        if (bUseBalance && balance && data.isVipStore == '1' && data.currentUserIsEventStoreVip == '1' && data.allowCoupon != 0) {
            finalPrice -= balance;
        }

        if (productPrice) {
            productPrice = util.fen2yuan(productPrice);
        }

        var discountPrice = 0;
        if (mapData && mapData.discountPrice > 0) {
            discountPrice = mapData.discountPrice * buyNum;
        }

        var returnAble = 0;
        if (data && data.product) {
            returnAble = data.product.returnAble;
        }

        //已选的sku
        var selectSkuStr = '';
        let selectArr = mapData.selectMap;
        for (var i = 0; i < specList.length; i++) {
            var item = specList[i];
            for (var j = 0; j < item.productSpecs.length; j++) {
                var bIsSelect = false;
                for (var k = 0; k < selectArr.length; k++) {
                    if (selectArr[k] && selectArr[k].code == item.productSpecs[j].code) {
                        if (selectSkuStr.length > 0) {
                            selectSkuStr += '-' + item.productSpecs[j].value;
                        } else {
                            selectSkuStr += item.productSpecs[j].value;
                        }
                        bIsSelect = true;
                        break;
                    }
                }
                if (bIsSelect) {
                    break;
                }
            }
        }

        let freePostageStr = '';
        if (logisticsData && logisticsData.chargerDetailList && logisticsData.chargerDetailList[0].freePostageNum > 0) {
            if (logisticsData.chargeType == 1) {
                freePostageStr = '商品设置单次购买满' + util.g2kg(logisticsData.chargerDetailList[0].freePostageNum, true) + '公斤包邮';
            }else if (logisticsData.chargeType == 2) {
                freePostageStr = '商品设置单次购买满' + logisticsData.chargerDetailList[0].freePostageNum + '件包邮';
            }
        }

        const statusText = productUtil.submitCheck(data,mapData);
        const checkIs365Store = util.checkIs365Store(data.merchant);

        let merchantName = data.merchant && data.merchant.name ? data.merchant.name : '';

        return (
            <View style={{marginTop:Display.w1(12), backgroundColor: '#ffffff'}}
                  >
                <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={[styles.editLine, {marginLeft: Display.w1(12), marginTop: Display.w1(15)}]}>
                        {
                            imgUrl && imgUrl.length > 0 ?
                                <Image style={{width: Display.w1(90), height: Display.w1(90), borderRadius: 4}}
                                       source={api.toSource(imgUrl)}/>
                                : null
                        }
                        <View style={{marginLeft: Display.w1(8)}}>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={{fontSize: 18, color: '#FF3B30'}}>¥{stringPrice}</TextView>
                                {
                                    referencePrice && parseFloat(stringPrice) < parseFloat(util.fen2yuan(referencePrice, true))?
                                        <TextView style={{fontSize: 10, color: '#a0a0a0', marginLeft:Display.w1(10), textDecorationLine:'line-through'}}>¥{util.fen2yuan(referencePrice, true)}</TextView>
                                        :null
                                }
                                {
                                    this.data && this.data.product && this.data.product.typeCode == 'deposit' && returnAble == 1 && (minDamagePrice || maxDamagePrice) ?
                                        <TextView style={{
                                            fontSize: 10,
                                            color: '#fe2130',
                                            marginLeft: Display.w1(10)
                                        }}>违约金¥{damagePriceSkuStr}</TextView>
                                        : null
                                }
                            </View>
                            <TextView style={{
                                fontSize: 10,
                                color: '#a0a0a0',
                                marginTop: Display.w1(4)
                            }}>库存{stockTotalNum}</TextView>
                            <View style={styles.flex}/>
                            <View style={styles.editLine}>
                                <View style={[styles.centerView, {paddingHorizontal:Display.w1(8), paddingVertical:1, backgroundColor:'#F8F8F8', borderRadius:4}]}>
                                    <TextView style={{fontSize: 12, color: '#323232'}}>{selectSkuStr}</TextView>
                                </View>
                                <View style={styles.flex}/>
                            </View>
                        </View>
                    </View>
                    {
                        this.getSpecView()
                    }
                    <View style={[styles.line, styles.middle, {
                        marginTop:Display.w1(20),
                        height: Display.w1(40),
                        paddingHorizontal: Display.w1(12),
                    }]}>
                        <TextView style={{fontSize: 14, color: '#323232'}}>购买数量</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.editLine, {borderWidth:1, borderColor:'#F1F2F5', height:'100%'}]}>
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(30), height:'100%'}]}
                                              onPress={press.onPress(this.btnSubNum, -1)}
                            >
                                <Image source={require("./img/icon_minus.png")}
                                       style={{width: Display.w1(24), height: Display.w1(24), tintColor:'#323232'}}></Image>
                            </TouchableOpacity>
                            <View style={[styles.centerView, {width:Display.w1(43), height: '100%', backgroundColor: "#F1F2F5"}]}>
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#323232',
                                }}>{buyNum}</TextView>
                            </View>
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(30), height:'100%'}]}
                                              onPress={press.onPress(this.btnSubNum, 1)}
                            >
                                <Image source={require("./img/icon_plus.png")}
                                       style={{width: Display.w1(24), height: Display.w1(24), tintColor:'#323232'}}></Image>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <ProductLogistics onRef={(ref)=>{this.logistics = ref;}} logisticCheck={this.state.logisticCheck} selectPropertiesStr={selectPropertiesStr} data={this.data} AddressChangeFunc={this.selectAddress}/>
                    <View style={[styles.line, styles.middle, {
                        height: Display.w1(40),
                        paddingHorizontal: Display.w1(12)
                    }]}>
                        <TextView
                            style={{fontSize: 14, color: '#323232'}}>{returnAble == 1 ? '支持退货退款' : '不支持退货退款'}</TextView>
                        <View style={styles.flex}/>
                        {
                            this.data && this.data.product && this.data.product.typeCode == 'deposit' && returnAble == 1 && (minDamagePrice || maxDamagePrice) ?
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#a0a0a0'
                                }}>违约金：¥{damagePriceTotalStr}</TextView>
                                : null
                        }
                    </View>

                    {
                        isLogistic ?
                            <View style={[styles.line,styles.middle,{
                                height: Display.w1(40),
                                paddingHorizontal: Display.w1(12)}]}>
                                <View>
                                    <TextView style={{fontSize:14,color:'#323232'}}>无需物流</TextView>
                                    <TextView style={{fontSize:12,color:'#FF3B30'}}>开启后该商品将不以物流形式发货，需到店自提</TextView>
                                </View>
                                <View style={{flex:1}}></View>
                                <MySwtich state={this.state.logisticCheck}
                                          onCheckChangeListener={(isCheck)=>{
                                             this.setState({logisticCheck:isCheck});
                                          }}
                                />
                            </View>:null
                    }


                    {
                        this.data && this.data.product && (this.data.product.typeCode == 'deposit' || this.data.product.typeCode == 'virtual') ?
                            <View>
                                <View style={[styles.line, styles.middle, {
                                    height: Display.w1(40),
                                    paddingHorizontal: Display.w1(12)
                                }]}>
                                    <TextView style={{fontSize: 14, color: '#323232'}}>姓名</TextView>
                                    <View style={styles.flex}/>
                                    <TextInput onChangeText={(content) => {
                                        this.setState({linkman: content})
                                    }}
                                               placeholder="购买人姓名"
                                               style={[{
                                                   textAlign: 'right',
                                                   width: Display.w1(200),
                                                   fontSize: 14,
                                                   color: '#323232'
                                               }]}
                                               value={this.state.linkman}
                                               multiline={true}
                                               secureTextEntry={false}
                                               blurOnSubmit={true}
                                    />
                                </View>
                                <View style={[styles.line, styles.middle, {
                                    height: Display.w1(40),
                                    paddingHorizontal: Display.w1(12),
                                }]}>
                                    <TextView style={{fontSize: 14, color: '#323232'}}>手机号码</TextView>
                                    <View style={styles.flex}/>
                                    <TextInput onChangeText={(content) => {
                                        this.setState({phone: content})
                                    }}
                                               placeholder="仅限大陆手机号码"
                                               keyboardType="numeric"
                                               style={[{
                                                   textAlign: 'right',
                                                   width: Display.w1(200),
                                                   fontSize: 14,
                                                   color: '#323232'
                                               }]}
                                               value={this.state.phone}
                                               multiline={true}
                                               secureTextEntry={false}
                                               blurOnSubmit={true}
                                    />
                                </View>
                            </View>
                            : null
                    }
                    <View style={[styles.line, styles.middle, {height:Display.w1(40),paddingHorizontal: Display.w1(12)}]}>
                        <TextView style={{fontSize: 14, color: '#323232'}}>{'备注'}</TextView>
                        <View style={styles.flex}/>
                        <TextInput onChangeText={(content) => {
                            this.setState({memo: content})
                        }}
                                   placeholder="可填写你对商品的要求（选填）"
                                   style={[{
                                       textAlign: 'right',
                                       width: Display.w1(300),
                                       fontSize: 14,
                                       color: '#323232',
                                   }]}
                                   value={this.state.memo}
                                   multiline={true}
                                   secureTextEntry={false}
                                   blurOnSubmit={true}
                        />
                    </View>
                    <View style={{paddingHorizontal: Display.w1(12)}}>
                        <View style={{height:Display.w1(40)}}>
                            <ThirdPartyPayItem ref={(ref) => {
                                this.thirdPay = ref;
                            }} routeName={"MerchantProductInputView"} showIcon={false} width={Display.w1(351)}
                                               successCallback={this.checkOrderSuccess}
                                               errorCallback={this.checkOrderError}
                                               setLoadStatus={(status) => {
                                                   this.setState({status:status})
                                               }}
                            />
                        </View>

                        <View style={{height: 1, backgroundColor: '#eee', width: Display.w1(351)}}/>
                        <View>
                            {
                                data && data.product && data.product.autoFinishTime && data.product.typeCode === 'service' ?
                                    <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                        <View style={[styles.flex]}>
                                            <TextView style={{fontSize: 14, color: '#323232'}}>核销截止时间</TextView>
                                        </View>
                                        <TextView style={{fontSize: 14, color: "#808080"}}>{data.product.autoFinishTime + '天内'}</TextView>
                                    </View> : null
                            }
                            <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                <View style={[styles.flex]}>
                                    <TextView style={{fontSize: 14, color: '#323232'}}>商品总价</TextView>
                                </View>
                                <TextView style={{fontSize: 14, color: "#808080"}}>¥{productPrice}</TextView>
                            </View>
                            {
                                this.data && this.data.typeCode && discountPrice > 0 ?
                                    <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                        <View style={[styles.flex]}>
                                            <TextView style={{fontSize: 14, color: '#323232'}}>商品折扣</TextView>
                                        </View>
                                        <TextView style={{fontSize: 14, color: "#808080"}}>-¥{coupon}</TextView>
                                    </View> : null
                            }
                            <MemberCoupons
                                onRef={(ref) => {
                                    this.memberCoupons = ref
                                }}
                                data={data} number={buyNum} properties={selectPropertiesStr}
                                priceYuan={((totalPrice - zekou) / 100)} provinceCode={addressProvinceCode}/>
                            {
                                isLogistic ?
                                    <View>
                                        <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                            <View style={[styles.flex]}>
                                                <TextView style={{fontSize: 14, color: '#323232'}}>物流计费</TextView>
                                            </View>
                                            <TextView style={{fontSize: 14, color: "#a0a0a0"}}>¥{logisticsFee}</TextView>
                                        </View>
                                        {
                                            decribe ?
                                                <TextView style={[styles.fontRed10, {
                                                    alignSelf: "flex-end",
                                                    marginTop: Display.w1(2)
                                                }]}>{decribe}</TextView> : null
                                        }
                                    </View>
                                    : null
                            }
                            <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                <TextView style={{fontSize: 14, color: '#323232'}}>订单总价</TextView>
                                <View style={[styles.flex]}/>
                                <TextView style={{fontSize: 16, color: "#FF3B30"}}>¥{util.fen2yuan(finalPrice)}</TextView>
                            </View>
                        </View>
                    </View>
                    {
                        freePostageStr ?
                            <View style={[styles.line, styles.middle, {
                                marginLeft: Display.w1(15),
                                marginTop: Display.w1(10)
                            }]}>
                                <View style={[styles.centerView, {
                                    paddingHorizontal:2,
                                    paddingVertical: 1,
                                    backgroundColor: "rgba(255,244,246,1)",
                                    borderRadius: 8
                                }]}>
                                    <TextView style={[{fontSize: Display.w1(12), color: "#FF2D55"}]}>满件包邮</TextView>
                                </View>
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#FF2D55',
                                    marginLeft: Display.w1(15)
                                }}>{freePostageStr}</TextView>
                            </View> : null
                    }
                    {
                        this.data && this.data.product && this.data.product.typeCode == 'deposit' ?
                            <View>
                                <View style={{
                                    width: Display.w1(375),
                                    height: Display.w1(10),
                                    marginTop: Display.w1(15),
                                    backgroundColor: '#f4f4f4'
                                }}/>
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#a0a0a0',
                                    width: Display.w1(345),
                                    marginTop: Display.w1(15),
                                    marginLeft: Display.w1(15)
                                }}>您本次购买的商品不需要填写收货地址，请仔细确定每个商品所需的购买信息，如姓名、手机号码等。</TextView>
                                <View style={{height: Display.w1(15)}}/>
                            </View>
                            : null
                    }
                    {
                        !checkIs365Store ?
                            <MermberCouponsSelect data={data} finalPrice={finalPriceNoBalance} properties={selectPropertiesStr}/>:null
                    }

                    <View style={{height: Display.w1(20), backgroundColor:'#f4f4f4'}}/>
                    <View style={[styles.centerView,{backgroundColor:'#f4f4f4'}]}>
                        <TextView style={{fontSize:12,color:'#A0A0A0',margin:Display.w1(4)}}>{productUtil.statusMessage(statusText)}</TextView>
                        {
                            api.d.user && isLogistic && !isEmail && logisticsReducer && addressProvinceCode && !this.state.logisticCheck ?
                                <View style={[styles.centerView]}>
                                    <View style={[styles.centerView, {
                                        marginBottom: Display.w1(15),
                                        borderRadius: Display.w1(44),
                                        backgroundColor: "#A0A0A0",
                                        height: Display.w1(44),
                                        width: Display.w1(345)
                                    }]}>
                                        <TextView style={{fontSize: 18, color: "#ffffff"}}>立即支付</TextView>
                                    </View>
                                    <TextView
                                        style={[styles.fontRed12, {paddingBottom: Display.w1(6)}]}>无法配送至收货地址所在地区</TextView>
                                </View> :
                                <TouchableOpacity onPress={()=>{
                                    if(statusText === ''){
                                        this.submit();
                                    }else{
                                        Toast.show(productUtil.statusMessage(statusText), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

                                    }
                                }} style={[styles.centerView, {
                                    marginBottom: Display.w1(15),
                                    borderRadius: Display.w1(44),
                                    backgroundColor: statusText === '' ? global_mainColor.mainColor : "#A0A0A0",
                                    height: Display.w1(44),
                                    width: Display.w1(345)
                                }]}>
                                    <TextView style={{fontSize: 18, color: "#ffffff"}}>立即支付</TextView>
                                </TouchableOpacity>
                        }

                    </View>
                </ScrollView>
                {/*<TextView style={{fontSize: 16, color: '#323232', fontWeight:'500', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>填写订单</TextView>*/}


                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordPopup
                        ref={(ref) => {
                            this.passwordPopup = ref;
                        }}
                        onPressSetState={(state) => {
                            this.setState({status: state})
                        }}
                        cancelInputFunc={()=>{
                            if (this.reloadCouponAfterPsw) {
                                this.reloadCouponAfterPsw = false;
                                //重新获取优惠券
                                this.getCoupon();
                            }
                        }}
                        onPressCheckPinSuccess={this.submitPay}
                        onPressPswErr={this.showPswErrPopup}
                        payType={'向掌创人生平台'+ merchantName +'商家购买支付'}
                        scenesRouteName={'ProductOrderInputView'}
                    />
                </View>

                <PopupTips ref={(ref) => {
                    this.noticeTip = ref
                }}></PopupTips>

            </View>
        );
    }

    getSpecView = () => {
        let data = this.data;
        return (
            <View>
                <ProductSkus data={data} btnSpecSelect={this.btnSpecSelect} />
                <SkuItem data={data} btnSpecSelect={this.btnSpecSelectOther}/>
            </View>
        );
    }

    productSpecListSuccess = (status, resultCode, message, data) => {
        if (data != null && data != undefined) {
            this.setState({productSpecList: data});
            //是否默认选择sku
            var defaultSelectItem = null;
            var selectArr = [null, null]
            for (var i = 0; i < data.length; i++) {
                defaultSelectItem = data[i].productSpecs[0];
                selectArr[i] = defaultSelectItem;
            }
            this.setState({selectArr: selectArr}, () => {
                var selectPropertiesStr = this.getSelectPropertiesStr();
                if (this.state.skuDataMap[selectPropertiesStr]) {
                    let selectStockNum = this.state.skuDataMap[selectPropertiesStr].stock;
                    this.setState({selectStockNum: selectStockNum})
                }
                if (api.d.user) {
                    this.getCoupon();
                }
            });
        }
    };

    productSpecListError = (status, resultCode, message, data) => {
        Toast.show('获取规格详情失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    sort = (a, b) => {  //自定义函数排序
        var minLength = a.length;
        if (minLength > b.length) {
            minLength = b.length;
        }
        for (var i = 0; i < minLength; i++) {
            if (a.charCodeAt(i) !== b.charCodeAt(i)) {
                var q = a.charCodeAt(i);
                var w = b.charCodeAt(i);
                var aa = a.charCodeAt(i) - b.charCodeAt(i)
                return aa;
            }
        }
        if (a.length < b.length) {
            return -1;
        } else {
            return 1;
        }
    }

    //选中sku的PropertiesStr
    getSelectPropertiesStr = (specArray , selectArray) => {
        let { specListArray,changeSkuMapReducer } = this.props;
        let data = this.data;
        //所有规格列表
        let specList = specArray ? specArray : specListArray[this.data.productCode];
        let mapData =  changeSkuMapReducer[this.data.productCode];
        if((!specList || !mapData) && (!specArray || !selectArray) ){
            return '';
        }
        //选中的sku数组
        let selectArr = selectArray ? selectArray : mapData.selectMap;
        let skuDataMap = productUtil.skuDataMap(data);

        var selectLength = 0;
        var selectPropertiesArr = [];
        //按规则拼接选中的sku str，并存到selectPropertiesArr里面
        for (var i = 0; i < selectArr.length; i++) {
            if (selectArr[i]) {
                selectLength++;
                var str = selectArr[i].specCode + '=' + selectArr[i].value;
                selectPropertiesArr.push(str);
            }
        }

        var selectPropertiesStr = '';
        if (specList.length == selectLength) {
            //对selectPropertiesArr进行排序
            selectPropertiesArr.sort(this.sort);
            for (var i = 0; i < selectPropertiesArr.length; i++) {
                selectPropertiesStr += selectPropertiesArr[i];
                if (i + 1 < selectPropertiesArr.length) {
                    selectPropertiesStr += '&';
                }
            }

            //假设排序后还不能匹配,不匹配的原因可能是后台和我们的排序规则不一样，则尝试所有组合匹配
            if (!(selectPropertiesStr && skuDataMap[selectPropertiesStr])) {
                if (selectPropertiesArr.length >= 2) {
                    var tempPropertiesStr = '';
                    var bFind = false;
                    for (var i = 0; i < selectPropertiesArr.length; i++) {
                        for (var j = 0; j < selectPropertiesArr.length; j++) {
                            if (i == j) {
                                continue;
                            } else {
                                tempPropertiesStr = selectPropertiesArr[i] + '&' + selectPropertiesArr[j];
                                if (tempPropertiesStr && skuDataMap[tempPropertiesStr]) {
                                    bFind = true;
                                    break;
                                }
                            }
                        }
                        if (bFind) {
                            selectPropertiesStr = tempPropertiesStr;
                            break;
                        }
                    }
                }
            }
        }

        return selectPropertiesStr;
    }

    //初始化优惠券
    // 1、先获取分享优惠券
    // 2、如果是物流商品的话获取默认收货地址省份code
    // 3、获取vip优惠券
    initCoupon = async () => {
        let propsData = this.data;
        if (!propsData) {
            return;
        }

        //初始化分享优惠券，vip优惠券
        if(api.d.user){
            let { dispatch } = this.props;
            var selectPropertiesStr = this.getSelectPropertiesStr();
            if (propsData.onshelfCode && selectPropertiesStr && selectPropertiesStr.length > 0) {
                // 1、分享优惠券
                var params = {};
                params.onshelfCode = propsData.onshelfCode;
                params.skuProperties = selectPropertiesStr;
                let pCouPonList = await productApi.couPonListAsync(params)
                if (pCouPonList) {
                    const {status, resultCode, message, data, success} = pCouPonList;
                    if (success) {
                        dispatch(couponListSuccess({data:data,code:propsData.onshelfCode}));
                    }
                }

                // 2、默认收货地址省份code
                if (propsData.addressType == 'user') {
                    let pDefaultAddress = await api.customer_address_defaultAsync({})
                    if (pDefaultAddress) {
                        const {status, resultCode, message, data, success} = pDefaultAddress;
                        if (success && data) {
                            let {dispatch} = this.props;
                            let params = {};
                            params.provinceCode = data.provinceCode ? data.provinceCode : "";
                            dispatch(logisticsChange(params));
                        }
                    }
                }

                // 3、vip优惠券
                //加载会员劵
                if(this.memberCoupons){
                    this.memberCoupons.loadCoupon({properties:selectPropertiesStr});
                }else {
                    console.warn('null')
                }
            }
        }
    }

    getAddressSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({address: data, provinceCode: data.provinceCode});
            this.setAdrress(data);
            this.dispatchAddress(data);
            if (data && data.provinceCode) {
                this.checkLogisticsInfo(data.provinceCode);
            }
        }
    }


    getShareDiscountPrice = () => {
        let { couPonArray, changeSkuMapReducer } = this.props;
        let mapData =  changeSkuMapReducer[this.data.productCode];
        let discounts = couPonArray[this.data.onshelfCode];
        if(!discounts){
            return 0;
        }
        let zekou = 0;
        if (discounts.length > 0) {
            for (var i = 0; i < discounts.length; i++) {
                var item = discounts[i]
                var num = 1;
                if (item.operation && item.operation == "add") {
                    num = 1;
                } else if (item.operation && item.operation == "add_and_multiply") {
                    num = mapData.buyNum;
                }
                zekou = zekou + item.value * num;
            }
        }
        return zekou;
    }

    //判断用户是否需要填地址
    bUserInputAddress = () => {
        if (this.data && this.data.product && this.data.product.typeCode == "logistics") {
            if (this.data.addressType == 'user') {
                return true;
            } else if (this.data.addressType === null) {
                //问题数据，暂时按user处理
                return true;
            }
        }
        return false;
    }

    //获取优惠券
    getCoupon = () => {
        if(api.d.user){
            let { dispatch } = this.props;
            var selectPropertiesStr = this.getSelectPropertiesStr();
            if (this.data && this.data.onshelfCode && selectPropertiesStr && selectPropertiesStr.length > 0) {
                productApi.couPonList(this.data.onshelfCode, selectPropertiesStr, dispatch, (data) => {
                    //加载会员劵
                    if(this.memberCoupons){
                        this.memberCoupons.loadCoupon({properties:selectPropertiesStr, discountsData:data});
                    }
                });
            }
        }
    }

    selectAddress = (addressData) => {
        //加载会员劵
        if(this.memberCoupons && addressData){
            this.memberCoupons.loadCoupon(addressData);
        }
    }

    loadVipCoupon = (paramsData) => {
        //加载会员劵
        if(this.memberCoupons && paramsData){
            this.memberCoupons.loadCoupon(paramsData);
        }
    }

    //购买数量
    btnSubNum = (subNum) => {
        let { changeSkuMapReducer,dispatch } = this.props;
        let data = this.data;
        let mapData =  changeSkuMapReducer[data.productCode];
        //限制虚拟商品购买数量
        if(data && data.product && data.product.typeCodeEnum && data.product.typeCodeEnum == "VIRTUAL" && subNum>0){
            Toast.show('虚拟类型商品单次只能购买一个商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var num = mapData.buyNum + subNum;
        if (num < 1) {
            Toast.show('购买数量不能小于1！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (mapData.selectStockNum < num) {
            Toast.show('库存不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        let params = {};
        params.buyNum = num;
        params.selectMap = mapData.selectMap;
        params.discountPrice = mapData.discountPrice;
        params.selectStockNum = mapData.selectStockNum;
        params.selectPropertiesStr = mapData.selectPropertiesStr;
        params.code = data.productCode;

        params.otherSelectMap = mapData.otherSelectMap;
        params.rebateeventBonus = mapData.rebateeventBonus;
        params.minBonus = mapData.minBonus;
        params.maxBonus =  mapData.maxBonus;
        params.minManagerBonus = mapData.minManagerBonus;
        params.maxManagerBonus = mapData.maxManagerBonus;
        dispatch(changeSku(params));
        //重新加载会员劵
        if(this.memberCoupons){
            this.memberCoupons.loadCoupon({number:num});
        }
    }

    //其他的sku选择
    btnSpecSelectOther = (indexData) => {
        let { changeSkuMapReducer, dispatch } = this.props;
        let data = this.data;
        let mapData =  changeSkuMapReducer[data.productCode];
        let selectArr = mapData.otherSelectMap;
        //选中规格的库存

        let params = {};
        let otherSelectMap  = productUtil.otherSkuSelect(data,selectArr,indexData)
        params.otherSelectMap = otherSelectMap;
        params.buyNum = mapData.buyNum;
        params.selectMap = mapData.selectMap;
        params.discountPrice = mapData.discountPrice;
        params.selectStockNum = mapData.selectStockNum;
        params.selectPropertiesStr = mapData.selectPropertiesStr;
        params.code = data.productCode;

        params.otherSelectMap = mapData.otherSelectMap;
        params.rebateeventBonus = mapData.rebateeventBonus;
        params.minBonus = mapData.minBonus;
        params.maxBonus =  mapData.maxBonus;
        params.minManagerBonus = mapData.minManagerBonus;
        params.maxManagerBonus = mapData.maxManagerBonus;
        dispatch(changeSku(params));
    }

    btnSpecSelect = (data) => {
        let { specListArray, changeSkuMapReducer, dispatch } = this.props;
        let specList = specListArray[this.data.productCode];
        let mapData =  changeSkuMapReducer[this.data.productCode];
        let selectArr = mapData.selectMap;

        var selectItem = specList[data.mIndex].productSpecs[data.sIndex];
        //选中规格的库存
        var selectStockNum = this.stockTotalNum;
        //已选中的index
        var discountPrice = 0;
        let skuDataMap = productUtil.skuDataMap(this.data);
        var selectIndex = -1;
        var selectPropertiesStr = this.getSelectPropertiesStr();
        for (var i = 0; i < selectArr.length; i++) {
            if (i == data.mIndex) {
                if (selectArr[i] && selectArr[i].code == selectItem.code) {
                    selectIndex = i;
                    break;
                } else {
                    selectArr[i] = selectItem;
                    selectPropertiesStr = this.getSelectPropertiesStr(specList,selectArr);
                    if (skuDataMap[selectPropertiesStr]) {
                        selectStockNum = skuDataMap[selectPropertiesStr].stock;
                        discountPrice = skuDataMap[selectPropertiesStr].discountPrice;

                    }
                }
            }
        }

        var buyNum = mapData.buyNum;
        // if (buyNum > selectStockNum) {
        //     buyNum = selectStockNum;
        // }

        let params = {};
        params.buyNum = buyNum;
        params.selectMap = selectArr;
        params.discountPrice = discountPrice;
        params.selectStockNum = selectStockNum;
        params.selectPropertiesStr = selectPropertiesStr;
        params.code = this.data.productCode;

        params.otherSelectMap = mapData.otherSelectMap;
        params.rebateeventBonus = mapData.rebateeventBonus;
        params.minBonus = mapData.minBonus;
        params.maxBonus =  mapData.maxBonus;
        params.minManagerBonus = mapData.minManagerBonus;
        params.maxManagerBonus = mapData.maxManagerBonus;
        dispatch(changeSku(params));
        //切换后重新拿一次优惠券
        this.getCoupon()
    }


    /////支付部分
    /***
     * 先直接搬过来，实在太多
     *
     */


        //提交地址
    saveAddress = () => {
        let addressData = this.getAddress();
        if(!addressData){
            Toast.show("物流地址信息错误！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var provinceCode = "";
        var cityCode = "";
        var areaCode = "";
        if (addressData.areaArrId && addressData.areaArrId.length > 0) {
            provinceCode = addressData.areaArrId[0] ? addressData.areaArrId[0] : "";
            cityCode = addressData.areaArrId[1] ? addressData.areaArrId[1] : "";
            areaCode = addressData.areaArrId[2] ? addressData.areaArrId[2] : "";
        }
        var provinceName = "";
        var cityName = "";
        var areaName = "";
        if (addressData.areaArr && addressData.areaArr.length > 0) {
            provinceName = addressData.areaArr[0] ? addressData.areaArr[0] : "";
            cityName = addressData.areaArr[1] ? addressData.areaArr[1] : "";
            areaName = addressData.areaArr[2] ? addressData.areaArr[2] : "";
        }

        if (addressData.linkman == '') {
            Toast.show("请输入收货人姓名！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (addressData.phone == '') {
            Toast.show("请输入11位手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (provinceName == '' || provinceName == null) {
            Toast.show("请选择省！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (cityName == '' || cityName == null) {
            Toast.show("请选择市！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (areaName == '' || areaName == null) {
            Toast.show("请选择区！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (addressData.XXAddress == '') {
            Toast.show("请输入详细地址！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!util.isRealPhone(addressData.phone)) {
            Toast.show("请输入正确手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({status: "loading"});
        api.saveAddress("", addressData.linkman, addressData.phone, provinceName, provinceCode, cityName, cityCode, areaName, areaCode, addressData.XXAddress, 1, this.saveAddressSuccess, this.saveAddressError);
    };
    saveAddressSuccess = (status, resultCode, message, data) => {
        api.customer_address_default(this.addAddressSuccess, this.getAddressError);
    };

    saveAddressError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    addAddressSuccess = (status, resultCode, message, data) => {
        if (data) {
            //this.setState({address: data});
            this.newAddress = data;
            this.submitOrder();
        }
    }

    //提交购物车
    setLoadStatus = (status) => {
        if (status) {
            this.setState({status: status});
        }
    }

    submitCheck = () => {
        // 2. 商品已下架/过期/失效 都可以购买
        let { changeSkuMapReducer } = this.props;
        let data = this.data;
        let mapData =  null;
        if(data){
            mapData =  changeSkuMapReducer[data.productCode];
        }
        if(!data || !mapData){
            return ''
        }
        return productUtil.submitCheck(data,mapData);
    }

    //提交订单
    submit = () => {
        // 1. 判断是否已经登录
        let user = api.d.user;
        let { changeSkuMapReducer } = this.props;
        let data = this.data;
        let addressData = this.getAddress();
        let skuDataMap = productUtil.skuDataMap(data);
        let mapData = null;

        if(data){
            mapData =  changeSkuMapReducer[data.productCode];
        }
        if (user == null) {
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
            return;
        }

        const statusText = this.submitCheck();

        if (statusText !== '') {
            if (statusText === 'OutOfStock') {
                Toast.show('该商品已下架，暂不支持购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (statusText === 'pastDue') {
                Toast.show('该商品已过期，暂不支持购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (statusText === 'Invalid') {
                Toast.show('该商品已失效，暂不支持购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (statusText === 'MerchantHidden') {
                Toast.show('该商品已失效，暂不支持购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (statusText === 'lackStock') {
                Toast.show('库存数量不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (statusText === 'typeInvalid') {
                Toast.show('该商品类型只支持预览，暂不支付购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        // 3. 定金玩法 弹窗支付提醒，显示退款商家要扣除的违约金 - （房地产商品就是定金商品）
        if (data && data.product && data.product.typeCode == 'deposit' && data.product.returnAble == 1) {
            var selectPropertiesStr = this.getSelectPropertiesStr();
            if (!skuDataMap[selectPropertiesStr]) {
                return;
            }
            var damagePrice = skuDataMap[selectPropertiesStr].damagePrice * mapData.buyNum;
            if (damagePrice) {
                if (this.noticeTip) {
                    this.noticeTip.subRedContent("截止时间：" + util.format(data.endTime, "YYYY-MM-DD HH:mm") + ':00');
                    this.noticeTip.show("支付提醒", "如需退款商家将扣除违约金¥" + util.fen2yuan(damagePrice, true), "返回", "确定", this.submitOrder, () => {
                        this.noticeTip.close();
                    })
                }
                return;
            }
        }

        if (data && data.product && data.product.typeCode === 'service' && data.product.autoFinishTime) {
            if (this.noticeTip) {
                // this.noticeTip.subRedContent(`${data.product.autoFinishTime}天`)
                this.noticeTip.show(`核销期限`, `支付成功${data.product.autoFinishTime}天后，自动核销`, "取消", "确定", this.submitOrder, () => {
                    this.noticeTip.close()
                })
            }
            return
        }


        if (this.bUserInputAddress() && addressData  && !addressData.address) {
            if(!this.state.logisticCheck){
                this.saveAddress();
            }else{
                this.submitOrder();
            }
        } else {
            this.submitOrder();
        }
    }

    //判断用户是否需要填地址
    bUserInputAddress = () => {
        let data = this.data;
        if (data && data.product && data.product.typeCode == "logistics") {
            if (data.addressType == 'user') {
                return true;
            } else if (data.addressType === null) {
                //问题数据，暂时按user处理
                return true;
            }
        }
        return false;
    }
    // 计算物流费用
    submitExpress = (skuProperties) => {
        let { changeSkuMapReducer } = this.props;
        let data = this.data;
        let mapData = null;
        if(data){
            mapData =  changeSkuMapReducer[data.productCode];
        }
        let addressData = this.getAddress();
        if (mapData && addressData && data && data.product && data.product.skus && data.product.skus.length > 0) {
            var skus = data.product.skus;
            for (var i = 0; i < skus.length; i++) {
                if (skus[i].properties && skus[i].properties == skuProperties) {
                    skus = skus[i];
                    var l = util.logisticsCharging(addressData.logistics, addressData.provinceCode, mapData.buyNum, skus);
                    if (l && l.price) {
                        return l.price;
                    } else {
                        return 0;
                    }

                }
            }
        }
        return 0;
    }

    submitOrder = () => {
        let { changeSkuMapReducer, couPonArray, couponCountReducer } = this.props;
        let data = this.data;
        let addressData = this.getAddress();
        let mapData =  changeSkuMapReducer[data.productCode];
        let discounts = couPonArray[data.onshelfCode];

        var param = {};
        let skuDataMap = productUtil.skuDataMap(data);
        // 收货地址，如果是物流服务
        if ((this.bUserInputAddress() && !addressData) || (this.bUserInputAddress() && addressData && (!addressData.address && !this.newAddress))) {
            if(!this.state.logisticCheck){
                Toast.show('请选择收货地址！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

        }

        // 实体商品
        if (data && data.product && util.getTypeCodeType(data.product.typeCode) == "EntityProduct") {
            //货源到店，则用户需要到渠道商去取货源，地址填渠道商地址
            if (data && data.product && data.product.typeCode == "service") {
                if (data.product.store) {
                    param.address = data.product.store.addr;
                    param.lng = data.product.store.lng;
                    param.lat = data.product.store.lat;
                }
                // param.address = data.address ? data.address:'';
                // param.lng = data.lng ? data.lng :'';
                // param.lat = data.lat ? data.lat :'';
                param.provinceName = data.provinceName ? data.provinceName : "";
                param.provinceCode = data.provinceCode ? data.provinceCode : "";
                param.cityName = data.cityName ? data.cityName : "";
                param.cityCode = data.cityCode ? data.cityCode : "";
                param.areaName = data.areaName ? data.areaName : "";
                param.areaCode = data.areaCode ? data.areaCode : "";

                //这个添加的是用户的信息
                param.phone = api.d.user ? api.d.user.phone:'';
                param.linkman = api.d.user ? api.d.user.nickname:'';
            }

            //货源是物流类型，活动可能是到店或物流，到店传活动地址，物流则让用户自己填地址
            if (data && data.product && data.product.typeCode == "logistics") {
                if (data.addressType == 'user' && !this.state.logisticCheck) {
                    //用户自己填地址
                    if (addressData && addressData.address) {
                        var province = addressData.address.provinceName ? addressData.address.provinceName : "";
                        var city = addressData.address.cityName ? addressData.address.cityName : "";
                        var area = addressData.address.areaName ? addressData.address.areaName : "";
                        var ad = addressData.address.address ? addressData.address.address : "";
                        param.address = province + city + area + ad;
                        param.phone = addressData.address.phone;
                        param.linkman = addressData.address.linkman;
                        param.provinceName = addressData.address.provinceName ? addressData.address.provinceName : "";
                        param.provinceCode = addressData.address.provinceCode ? addressData.address.provinceCode : "";
                        param.cityName = addressData.address.cityName ? addressData.address.cityName : "";
                        param.cityCode = addressData.address.cityCode ? addressData.address.cityCode : "";
                        param.areaName = addressData.address.areaName ? addressData.address.areaName : "";
                        param.areaCode = addressData.address.areaCode ? addressData.address.areaCode : "";
                        //param.userCode = addressData.address.userCode;
                    } else if (this.newAddress) {
                        var province = this.newAddress.provinceName ? this.newAddress.provinceName : "";
                        var city = this.newAddress.cityName ? this.newAddress.cityName : "";
                        var area = this.newAddress.areaName ? this.newAddress.areaName : "";
                        var ad = this.newAddress.address ? this.newAddress.address : "";
                        param.address = province + city + area + ad;
                        param.phone = this.newAddress.phone;
                        param.linkman = this.newAddress.linkman;

                        param.provinceName = this.newAddress.provinceName ? this.newAddress.provinceName : "";
                        param.provinceCode = this.newAddress.provinceCode ? this.newAddress.provinceCode : "";
                        param.cityName = this.newAddress.cityName ? this.newAddress.cityName : "";
                        param.cityCode = this.newAddress.cityCode ? this.newAddress.cityCode : "";
                        param.areaName = this.newAddress.areaName ? this.newAddress.areaName : "";
                        param.areaCode = this.newAddress.areaCode ? this.newAddress.areaCode : "";
                        //param.userCode =  this.newAddress.userCode;
                    } else {
                        Toast.show('生成地址失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        return;
                    }
                } else if (data.addressType == 'merchant' || this.state.logisticCheck) {
                    //用商家自己的地址（活动地址）
                    param.address = data.address;
                    param.lng = data.lng;
                    param.lat = data.lat;
                    param.phone = data.phone;
                    param.linkman = data.linkman;

                    param.provinceName = data.provinceName ? data.provinceName : "";
                    param.provinceCode = data.provinceCode ? data.provinceCode : "";
                    param.cityName = data.cityName ? data.cityName : "";
                    param.cityCode = data.cityCode ? data.cityCode : "";
                    param.areaName = data.areaName ? data.areaName : "";
                    param.areaCode = data.areaCode ? data.areaCode : "";
                } else if (data.addressType === null) {
                    //用户自己填地址
                    if (addressData && addressData.address) {
                        var province = addressData.address.provinceName ? addressData.address.provinceName : "";
                        var city = addressData.address.cityName ? addressData.address.cityName : "";
                        var area = addressData.address.areaName ? addressData.address.areaName : "";
                        var ad = addressData.address.address ? addressData.address.address : "";
                        param.address = province + city + area + ad;
                        param.phone = addressData.address.phone;
                        param.linkman = addressData.address.linkman;
                        param.provinceName = addressData.address.provinceName ? addressData.address.provinceName : "";
                        param.provinceCode = addressData.address.provinceCode ? addressData.address.provinceCode : "";
                        param.cityName = addressData.address.cityName ? addressData.address.cityName : "";
                        param.cityCode = addressData.address.cityCode ? addressData.address.cityCode : "";
                        param.areaName = addressData.address.areaName ? addressData.address.areaName : "";
                        param.areaCode = addressData.address.areaCode ? addressData.address.areaCode : "";
                        //param.userCode = addressData.address.userCode;
                    } else if (this.newAddress) {
                        var province = this.newAddress.provinceName ? this.newAddress.provinceName : "";
                        var city = this.newAddress.cityName ? this.newAddress.cityName : "";
                        var area = this.newAddress.areaName ? this.newAddress.areaName : "";
                        var ad = this.newAddress.address ? this.newAddress.address : "";
                        param.address = province + city + area + ad;
                        param.phone = this.newAddress.phone;
                        param.linkman = this.newAddress.linkman;
                        param.provinceName = this.newAddress.provinceName ? this.newAddress.provinceName : "";
                        param.provinceCode = this.newAddress.provinceCode ? this.newAddress.provinceCode : "";
                        param.cityName = this.newAddress.cityName ? this.newAddress.cityName : "";
                        param.cityCode = this.newAddress.cityCode ? this.newAddress.cityCode : "";
                        param.areaName = this.newAddress.areaName ? this.newAddress.areaName : "";
                        param.areaCode = this.newAddress.areaCode ? this.newAddress.areaCode : "";
                        //param.userCode =  this.newAddress.userCode;
                    } else {
                        Toast.show('生成地址失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        return;
                    }
                } else {
                    return;
                }
            }
        } else if (data && data.product && util.getTypeCodeType(data.product.typeCode) == "VirtualProduct") {
            // 定金填写联系方式
            if (data.product.typeCode == 'deposit' || data.product.typeCode == 'virtual') {
                if (!addressData || !addressData.linkman || addressData.linkman.length == 0) {
                    Toast.show('请填写购买人姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
                if (!addressData || !addressData.phone || addressData.phone.length == 0) {
                    Toast.show('请填写手机号码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }

                if(!addressData || !addressData.phone || !util.isPhone(addressData.phone)){
                    Toast.show('请正确填写手机号码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
                param.phone = addressData.phone;
                param.linkman = addressData.linkman;
            }
        }

        if (!data || !data.productCode) {
            Toast.show('获取产品信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (data) {
            param.productCode = data.productCode;
        }
        //备注
        param.customerOrderMemo = this.getMemo();

        var selectPropertiesStr = this.getSelectPropertiesStr();
        if (!skuDataMap[selectPropertiesStr]) {
            Toast.show('请选择产品规格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        //获取价格
        if (!data.product) {
            Toast.show('获取价格信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        //价格和数量
        param.price = skuDataMap[selectPropertiesStr].price;
        if (mapData.buyNum <= 0) {
            Toast.show('购买数量不能少于1', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (mapData.buyNum > mapData.selectStockNum) {
            Toast.show('库存数量不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        param.num = mapData.buyNum;

        //优惠券代码
        var zekou = 0;
        if (discounts && discounts.length > 0) {
            var arr = []
            for (var i = 0; i < discounts.length; i++) {
                var item = discounts[i]
                arr.push(item.id);
                var num = 1;
                if (item.operation && item.operation == "add") {
                    num = 1;
                } else if (item.operation && item.operation == "add_and_multiply") {
                    num = mapData.buyNum;
                }
                zekou = zekou + item.value * num;
            }

            param.couponIds = JSON.stringify(arr);
        }

        //计算物流价格
        var expressPrice = 0;
        if (this.bUserInputAddress()) {
            //如果用户选了到店的话，就不算物流费了
            if(this.state.logisticCheck){
                param.isToShop = true;
            }else{
                param.isToShop = false;
                expressPrice = this.submitExpress(selectPropertiesStr);
            }
        }

        let code = data.onshelfCode + selectPropertiesStr;
        let vipCoupon = couponCountReducer[code];
        let couponCountPrice = vipCoupon ? vipCoupon.couponPrice:0;
        //会员系统优惠券
        param.vipCouponCodes = vipCoupon ? JSON.stringify(vipCoupon.couponCodes):null;

        //总价
        this.totalPay = param.price * param.num - zekou + expressPrice - couponCountPrice;

        if (data.product && !data.product.name) {
            param.productName = data.title;
        }

        if (data && data.code && data.typeCode && api.d.user) {
            param.eventCode = data.code;
            param.onshelfCode = data.onshelfCode;
            param.skuProperties = selectPropertiesStr;
            if (data.typeCode == "universalRebate") {
                this.setState({status: "loading"});
                api.rebateEventNewSkuOrder(param, this.submitOrderSuccess, this.submitOrderError);
            } else if (data.typeCode == "original") {
                this.setState({status: "loading"});
                api.originalEventNewSkuOrder(param, this.submitOrderSuccess, this.submitOrderError);
            } else if (data.typeCode == "inreward") {
                this.setState({status: "loading"});
                param.inviteCode = this.clerk_code ? this.clerk_code : api.d.user.code;
                api.internalRewardSkuOrderNew(param, this.submitOrderSuccess, this.submitOrderError);
            } else {
                this.setState({status: "loading"});
                api.customer_order_new(param, this.submitOrderSuccess, this.submitOrderError);
            }
        }
    }

    submitOrderSuccess = (status, resultCode, message, orderCode) => {
        this.setState({status: "content"});
        let bShowPsw = false;
        if (orderCode) {
            //通知刷新列表
            DeviceEventEmitter.emit('merchantTaskNew');
            this.orderCode = orderCode;
            let { useBalanceReducer, couponCountReducer } = this.props;
            let balance = 0;
            let data = this.data;
            if (data && couponCountReducer) {
                var selectPropertiesStr = this.getSelectPropertiesStr();
                let code = data.onshelfCode + selectPropertiesStr;
                let vipCoupon = couponCountReducer[code];
                if (vipCoupon && data.isVipStore == '1' && data.currentUserIsEventStoreVip == '1' && data.allowCoupon != 0) {
                    balance = vipCoupon.allowDeductionBalance;
                }
            }

            let bUseBalance = false;
            if(useBalanceReducer && useBalanceReducer[data.code] && balance){
                //是否选择抵扣
                bUseBalance = useBalanceReducer[data.code];
            }
            if(bUseBalance){
                if (this.passwordPopup) {
                    bShowPsw = true;
                    this.passwordPopup.InputPassWordOnly(balance);
                } else {
                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
            }else{
                this.submitPay();
            }
        }

        this.reloadCouponAfterPsw = false;
        //重新获取优惠券
        if (api.d.user) {
            if (bShowPsw) {
                this.reloadCouponAfterPsw = true;
            }else {
                this.getCoupon();
            }
        }
    }

    submitOrderError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        Toast.show('提交失败！' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    submitPay = (pin) => {
        //调用支付第三方
        var params = {};
        params.orderCode = this.orderCode;
        if(pin){
            params.password = pin ? api.encryPt(pin) : null;
            params.deductBalance = 1;
        }else{
            params.deductBalance = 0;
        }

        //调用支付第三方
        if (this.thirdPay) {
            if (this.thirdPay) {
                this.thirdPay.setPrice(this.totalPay);
                this.thirdPay.paySubmit('product', params);
            } else {
                Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }

    //支付成功跳转
    checkOrderSuccess = (status, resultCode, message, d) => {
        if (this.reloadCouponAfterPsw) {
            this.reloadCouponAfterPsw = false;
            //重新获取优惠券
            this.getCoupon();
        }
        // MessagePushServiceReceive.messageReq();
        let data = this.data;
        let merchantCode = data.merchant ? data.merchant.code : null;
        if (this.goBackKey) {
            if (data && data.product && data.product.typeCode) {
                this.changeView("EventOrderPaySuccess", {
                    data: this.orderCode,
                    typeCode: data.product.typeCode,
                    tagCode: data.tagCode,
                    merchantCode:merchantCode,
                    scene:this.scene,
                    sceneDT:this.sceneDT,
                });
            } else {
                this.changeView("EventOrderPaySuccess", {
                    data: this.orderCode,
                    merchantCode:merchantCode,
                    scene:this.scene,
                    sceneDT:this.sceneDT,
                });
            }

        } else {
            if (data && data.product && data.product.typeCode) {
                this.changeView("EventOrderPaySuccess", {
                    data: this.orderCode,
                    typeCode: data.product.typeCode,
                    tagCode: data.tagCode,
                    merchantCode:merchantCode,
                    scene:this.scene,
                    sceneDT:this.sceneDT,
                });
            } else {
                this.changeView("EventOrderPaySuccess", {
                    data: this.orderCode,
                    merchantCode:merchantCode,
                    scene:this.scene,
                    sceneDT:this.sceneDT,
                });
            }

        }
    }

    checkOrderError = (status, resultCode, message, data) => {
        //Toast.show('支付失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
}

const mapStateToProps = (state) => {
    const {StaffReducer, SpecListReducer, CouPonListReducer, ChangeSkuMapReducer, CouponCountReducer, LogisticsReducer, LogisticsReducerTemple, UseBalanceReducer } = state
    return {
        isStaffArray:StaffReducer,
        specListArray:SpecListReducer,
        couPonArray:CouPonListReducer,
        changeSkuMapReducer:ChangeSkuMapReducer,
        couponCountReducer:CouponCountReducer,
        logisticsReducer:LogisticsReducer,
        logisticsReducerTemple:LogisticsReducerTemple,
        useBalanceReducer:UseBalanceReducer,
    }
}
export default connect(mapStateToProps)(ProductOrderInputView);
