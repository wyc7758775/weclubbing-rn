import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    Platform,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import PropTypes from "prop-types";
import util from "../../../core/util";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import ImageCache from "../../../component/ImageCache";
import api from "../../../core/api";
import TextView from "../../../component/TextView";
import imUtil from "../../util/imUtil";
import {comStyle} from "../../../RealEstate/styles/comStyle";
import MenuPopUpView from "../../component/MenuPopUpView";

export default class IMShareGoodsView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {

        };
    }

    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.sendGoodMessage(data);
        }
    }

    sendGoodMessage = (messageData) => {
        const { data, chatType, othersData, shareSuccess, sessionId, sendMsgCallback } = this.props;
        let goodsData = null;
        try{
            if (data.text){
                if (data.text.imgUrl){
                    goodsData = data.text;
                } else {
                    goodsData  = JSON.parse(data.text);
                }
            }
        }catch(e){}
        if (messageData && messageData != null && messageData != undefined){
            let mesBody = null;
            if(chatType == 0){
                mesBody = messageData;
            }else {
                mesBody = Object.assign(messageData,{groupId:sessionId});
            }
            if (mesBody && mesBody.messageLoad) {
                delete mesBody.messageLoad;
                let jsonStr = JSON.stringify(mesBody);
                imUtil.sendaMessage(jsonStr,sessionId,chatType,(msgData)=>{
                    if (msgData) {
                        if (sendMsgCallback) {
                            sendMsgCallback(msgData);
                        }
                        // 分享成功的同时判断有没有想说的话
                        if (goodsData && goodsData.shareTextMessage && goodsData.shareTextMessage != '') {
                            mesBody.type = 'text';
                            mesBody.text = goodsData.shareTextMessage;
                            mesBody.sendTime = imUtil.getCurrentDate();
                            mesBody.timestamp = new Date().getTime();
                            let jsonStr = JSON.stringify(mesBody);
                            let jsonTxt = {text:jsonStr};
                            shareSuccess(jsonTxt);
                            this.timer = setTimeout(()=>{
                                imUtil.sendaMessage(jsonStr,sessionId,chatType,(value)=>{})
                                this.timer && clearTimeout(this.timer);
                            },1000);

                        }
                    }else {
                        if (sendMsgCallback) {
                            sendMsgCallback(false);
                        }
                    }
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

    openGoodsDetails = (data) => {
        if (data && data.product && data.product.typeCode && data.product.typeCode && data.code){
            let externData = data.product.typeCode === 'estate'?  {
                eventCode: data.code
            }: {clerk_node:data.clerkCode?data.clerkCode:''}
            let options = Object.assign({data: data}, externData )
            // DeviceEventEmitter.emit('NavView', {
            //     func: 'navigate',
            //     name: util.judgeIsEstate(data.product.typeCode),
            //     options: options
            // })

            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', options);
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(data.product.typeCode),
                    options: options
                })
            }
        }
    }

    render() {

        const { data , identity, longShare, onSelect } = this.props;

        let goodsData = null;
        try{
            if (data.text){
                if (data.text.imgUrl){
                    goodsData = data.text;
                }else {
                    goodsData  = JSON.parse(data.text);
                }
            }
        }catch(e){}

        if (goodsData == null || goodsData == undefined){
            return null;
        }
        let goodsTitle = '';
        let imageUrl = '';
        let originalPrice = '0';
        let merchanTitle = '';
        let merchanUrl = '';
        let goodPrice = 0;
        let activeTypeView = null;
        let productTypeView = null;
        let typeCode = null;
        let logisticsView = null;
        let serviceView = null;
        try{
            imageUrl = goodsData.imgUrl  ? goodsData.imgUrl : '';
            merchanTitle = goodsData.name ? goodsData.name : goodsData.merchant && goodsData.merchant.name ? goodsData.merchant.name : '';
            goodsTitle = goodsData.title ? goodsData.title : '';
            goodPrice = goodsData.minPrice ? goodsData.minPrice : 0;
            originalPrice = util.fen2yuan(goodPrice);
            merchanUrl = goodsData.merchant &&  goodsData.merchant.bgUrls && goodsData.merchant.bgUrls.length > 0 ? goodsData.merchant.bgUrls[0] : '';
            typeCode = goodsData.product && goodsData.product.typeCode ? goodsData.product.typeCode : goodsData && goodsData.typeCode && goodsData.typeCode != undefined ? goodsData.typeCode : null;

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
                    borderRadius: 4
                }]}>
                <View style={[{padding:Display.w1(8)}]}>
                    <View>
                        <View style={[styles.middle,styles.line]}>
                            <ImageCache width={Display.w1(18)} height={Display.w1(18)} borderRadius={9} source={api.toSource(merchanUrl)}/>
                            <TextView style={[{fontSize:11,color:"#37424D",marginLeft: 5, maxWidth: 170}]} numberOfLines={1}>{merchanTitle}</TextView>
                        </View>
                        <View style={[styles.center,{marginTop: 5, maxWidth: 210}]}>
                            <TextView style={[{fontSize:14,color:"#37424D"}]} numberOfLines={2}>{goodsTitle}</TextView>
                        </View>
                        <View style={[{marginTop: 8, borderRadius: 4}]}>
                            <ImageCache borderRadius={4} width={Display.w1(216)} height={Display.w1(216)} source={api.toSource(imageUrl)}/>
                            <View style={[styles.absolute,{borderRadius: 4}]}>
                                <Image style={{width:Display.w1(216),height:Display.w1(216),borderRadius: 4}} source={require("../../../message/image/im_share_maskbg.png")} />
                            </View>
                            <View style={[styles.absolute,{width:'100%',height:'100%',padding:Display.w1(10),borderRadius: 4}]}>
                                <View style={styles.flex}/>
                                <TextView style={[{fontSize:18,color:"#ffffff"}]} numberOfLines={1}>¥{originalPrice}</TextView>
                                <View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>
                                    {/*{*/}
                                    {/*    goodsData.type && goodsData.type == 'estateProject' ?*/}
                                    {/*        <View style={[comStyle.flexRow]}>*/}
                                    {/*            <View style={[comStyle.flexRow]}>*/}
                                    {/*                <TextView style={[currentStyles.priceFont, { marginTop: Display.w1(3), fontSize: 12 }]}>¥</TextView>*/}
                                    {/*                <TextView style={[currentStyles.priceFont]}>{goodsData.depositPrice ? goodsData.depositPrice : ''}</TextView>*/}
                                    {/*            </View>*/}
                                    {/*            <View style={[comStyle.flexRow]}>*/}
                                    {/*                <View style={[currentStyles.DingBox]}>*/}
                                    {/*                    <TextView style={currentStyles.DingFont}>定</TextView>*/}
                                    {/*                </View>*/}
                                    {/*                <TextView style={currentStyles.DingNameFont}>定金商品</TextView>*/}
                                    {/*            </View>*/}
                                    {/*        </View>*/}
                                    {/*        :*/}
                                    {/*        <TextView style={[{fontSize:14,color:"#FF2D55"}]}>¥{originalPrice}</TextView>*/}
                                    {/*}*/}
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
IMShareGoodsView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    backTextData:PropTypes.object,
    longShare:PropTypes.func,
    shareSuccess:PropTypes.func,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
    sendMsgCallback:PropTypes.func,
}
IMShareGoodsView.defaultProps = {
    identity:'',
    data:null,
    chatType:0,
    othersData:null,
    backTextData:null,
    longShare:null,
    shareSuccess:null,
    sessionId:'',
    onSelect:null,
    sendMsgCallback:null,
}

const currentStyles = StyleSheet.create({
    priceFont: {
        fontSize: util.displayFontSizeLock(18),
        color: '#FF6F00',
        fontWeight: '600'
    },
    DingFont: {
        fontSize: util.displayFontSizeLock(10),
        color: 'white',
        lineHeight: Display.w1(16),
        textAlign: 'center'
    },
    DingNameFont: {
        color: '#FEC673',
        fontSize: util.displayFontSizeLock(10)
    },
    DingBox: {
        width: Display.w1(16),
        height: Display.w1(16),
        borderRadius: Display.w1(16),
        backgroundColor: '#FEC673',
        marginRight: Display.w1(2),
        marginLeft: Display.w1(8)
    },
})
