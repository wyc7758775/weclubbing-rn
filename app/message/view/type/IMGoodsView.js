import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    Platform,
    View
} from "react-native";
import Display from "../../../core/Display";
import styles from "../../../core/styles";
import ImageCache from "../../../component/ImageCache";
import api from "../../../core/api";
import TextView from "../../../component/TextView";
import util from "../../../core/util";
import PropTypes from "prop-types";
import MenuPopUpView from "../../component/MenuPopUpView";
import imUtil from "../../util/imUtil";

export default class IMGoodsView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
        };
    }

    openGoodsDetails = (data) => {
        let typeCode = data && data.typeCode ? data.typeCode : data && data.product && data.product.typeCode ? data.product.typeCode : null;
        if (data && typeCode && data.code){
            let externData =  typeCode === 'estate'?  {
                eventCode: data.code
            }: {}
            let options = Object.assign({data: data}, externData )
            // DeviceEventEmitter.emit('NavView', {
            //     func: 'navigate',
            //     name: util.judgeIsEstate(typeCode),
            //     options: options
            // })

            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', options);
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(typeCode),
                    options: options
                })
            }
        }
    }

    commodityProductView = ({ color, bgColor, name, value }) => {
        return (
            <View style={[styles.centerView, { borderColor: '#ffffff', borderWidth: 1, paddingHorizontal: Display.w1(4), borderRadius:12, height:Display.w1(14)}]}>
                <TextView style={{ fontSize: 10, color: '#ffffff'}}>{value}</TextView>
            </View>
        )
    }

    activeTypeView = ({ bgColor, fontColor, name }) => {
        return (
            <View style={[styles.centerView, { borderColor: '#ffffff', borderWidth: 1, paddingHorizontal: Display.w1(4), borderRadius: 12, height:Display.w1(14), marginLeft:4}]}>
                <TextView style={{ fontSize: 10, color: '#ffffff' }}>{name}</TextView>
            </View>
        )
    }

    render() {

        const { data , chatType, identity, othersData, onSelect } = this.props;

        let goodsData = null;
        try{
            if (data.text){
                if (data.text.code){
                    goodsData = data.text;
                } else {
                    goodsData  = JSON.parse(data.text);
                }
            }
        }catch(e){}

        if (goodsData == null || goodsData == undefined){
            return null;
        }
        let fileUrls = null;
        let fileImg = "";
        let merchant = '';
        let minprice = "0";
        let merchantName = "";
        let merchanUrl = "";

        let activeTypeView = null;
        let productTypeView = null;
        let typeCode = null;
        let logisticsView = null;
        let serviceView = null;
        try{
            if (goodsData.fileJson) {
                try{
                    if (goodsData.fileJson.illustration) {
                        fileUrls = goodsData.fileJson;
                    }else {
                        fileUrls  = JSON.parse(goodsData.fileJson);
                    }
                }catch(e){}
            }
            if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
                fileImg = fileUrls.illustration[0];
            }
            merchant = goodsData.merchant ? goodsData.merchant : null;
            minprice = goodsData && goodsData.minPrice ? util.fen2yuan(goodsData.minPrice):"0";
            merchanUrl = goodsData.merchant &&  goodsData.merchant.bgUrls && goodsData.merchant.bgUrls.length > 0 ? goodsData.merchant.bgUrls[0] : '';
            merchantName = merchant && merchant.name ? merchant.name : goodsData.merchantName ? goodsData.merchantName : '';
            typeCode = goodsData.product && goodsData.product.typeCode ? goodsData.product.typeCode : goodsData.productTypeCode ? goodsData.productTypeCode : goodsData && goodsData.typeCode && goodsData.typeCode != undefined  ? goodsData.typeCode : null;

            // 货源类型view
            logisticsView = this.commodityProductView({
                color: '#FF6F00', name: '邮', value: '物流商品', bgColor: '#FF6F0005'
            })

            serviceView = this.commodityProductView({
                color: global_mainColor.mainColor, name: '自', value: '到店商品', bgColor: global_mainColor.mainColorOpacityBg
            })

            if (typeCode) {
                if (typeCode == 'virtual') {
                    productTypeView = this.commodityProductView({
                        color: '#FFB74D', name: '虚', value: '虚拟商品', bgColor: '#fef7f1'
                    })
                } else if (typeCode == 'deposit') {
                    productTypeView = this.commodityProductView({
                        color: '#FFB74D', name: '定', value: '定金商品', bgColor: '#fef7f1'
                    })
                } else if (typeCode == 'logistics') {
                    productTypeView = logisticsView
                    if (goodsData.addressType && goodsData.addressType == 'merchant') {
                        productTypeView = serviceView;
                    }
                } else if (typeCode == 'service') {
                    productTypeView = serviceView;
                } else if (typeCode === 'estate') {
                    productTypeView = this.commodityProductView({
                        color: global_mainColor.mainColor, name: '定', value: '定金商品', bgColor: '#fef7f1'
                    })
                }
                // 活动类型
                let activeTypeColor = typeCode === 'original' ? '#F6F6F6' : '#FF6F0005';
                let activeFontColor = typeCode === 'original' ? '#A0A0A0' : '#FF6F00';
                let typeCodeName = typeCode === 'original' ? '原价商品' : goodsData.typeCodeName ? goodsData.typeCodeName == '原价' ? goodsData.typeCodeName + '商品' : goodsData.typeCodeName : null;
                if (typeCodeName) {
                    activeTypeView = this.activeTypeView({ bgColor: activeTypeColor, fontColor: activeFontColor, name: typeCodeName })
                }
            }

        }catch(e){}
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        return(
            <View style={[styles.line,styles.top, styles.right,
                {
                    width:Display.w1(232),
                    marginBottom:Display.w1(15),
                    marginRight:Display.w1(10),
                    marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                    marginTop: identity == 'oneself' ? 0 : 5,
                    backgroundColor:'#ffffff',
                    borderRadius:4,
                }]}>
                <View style={[{padding:Display.w1(8)}]}>
                    <View>
                        <View style={[styles.middle,styles.line]}>
                            <ImageCache width={Display.w1(18)} height={Display.w1(18)} borderRadius={9} source={api.toSource(merchanUrl)}/>
                            <TextView style={[{fontSize:11,color:"#37424D",marginLeft: 5, maxWidth: 180}]} numberOfLines={1}>{merchantName}</TextView>
                        </View>
                        <View style={[styles.center,{marginTop: 5, maxWidth: 210}]}>
                            <TextView style={[{fontSize:14,color:"#37424D"}]} numberOfLines={2}>{goodsData.title ? goodsData.title : ''}</TextView>
                        </View>
                        <View style={[{marginTop: 8, borderRadius: 4}]}>
                            <ImageCache borderRadius={4} width={Display.w1(216)} height={Display.w1(216)} source={api.toSource(fileImg)}/>
                            <View style={[styles.absolute,{borderRadius: 4}]}>
                                <Image style={{width:Display.w1(216),height:Display.w1(216),borderRadius: 4}} source={require("../../../message/image/im_share_maskbg.png")} />
                            </View>
                            <View style={[styles.absolute,{width:'100%',height:'100%',padding:Display.w1(10),borderRadius: 4}]}>
                                <View style={styles.flex}/>
                                <TextView style={[{fontSize:18,color:"#ffffff"}]} numberOfLines={1}>¥{minprice}</TextView>
                                <View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>
                                    <View style={[styles.editLine, {marginTop: Display.w1(6)}]}>
                                        {productTypeView ? productTypeView : null}
                                        {
                                            api.d.event_hidden == 1 && Platform.OS === "ios" ?
                                                null : activeTypeView ? activeTypeView : null
                                        }
                                    </View>
                                </View>
                            </View>
                        </View>
                        {
                            goodsData.isMainStore && goodsData.isMainStore != '' ?
                                <View style={[styles.line,{marginTop:12}]}>
                                    <Image style={{width:Display.w1(11),height:Display.w1(12)}} source={require("../../../message/image/icon_branchstore.png")}/>
                                    <TextView style={[{fontSize:10,color:"#D8D8D8",marginLeft: 5}]} numberOfLines={1}>{'旗舰智控推送'}</TextView>
                                </View> : null
                        }
                    </View>
                </View>
            </View>
        );
    }
}
IMGoodsView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
}
IMGoodsView.defaultProps = {
    data:null,
    identity:'',
    sessionId:'',
    onSelect:null,
}
