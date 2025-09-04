import React from "react";
import {
    View,
    Dimensions,
    KeyboardAvoidingView,
    NativeModules,
    NativeEventEmitter,
    Platform,
    DeviceEventEmitter,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from 'react-native'
import NavView from "../../../core/NavView";
import styles from "../../../core/styles";
import TitleBar from "../../../component/TitleBar";
import * as Display from "../../../core/Display";
import TextInput from "../../../component/textinput";
import TextView from "../../../component/TextView";
import ActionBar from "../../../component/ActionBar";
import press from "../../../core/press";
import AutoExpandingInput from "../../../component/AutoExpandingInput";
import RedPackageModal from "./redModal";
import ThirdPartyPayItem from "../../../thirdpartypay/ThirdPartyPayItem";
import Toast from "react-native-root-toast";
import ScrollView from "../../../component/scrollview";
import util from "../../../core/util";
import CheckinConstant from "../../../merchantCheckin/CheckinConstant";
import api from "../../../core/api";
import ArrowRight from "../../../component/ArrowRight";
import Loading from "../../../component/multiview/Loading";
import PopupWindow from "../../../component/PopupWindow";
import imUtil from "../../util/imUtil";
const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
export default class IMSendRedEnvelopePage extends NavView {

    constructor(props) {
        super(props);

        const { ownerCardData, sessionInfo, groupNumber, paymentSuccessfulCallback, merchantCode, setLoadingCallback, fromUserName, fromUserImg } = this.props.navigation.state.params;

        this.ownerCardData = null;
        if (ownerCardData) {
            this.ownerCardData = ownerCardData;
        }

        this.sessionInfo = null;
        if (sessionInfo){
            this.sessionInfo = sessionInfo;
        }

        this.groupNumber = 0;
        if (groupNumber) {
            this.groupNumber = groupNumber;
        }

        this.paymentSuccessfulCallback = null;
        if (paymentSuccessfulCallback) {
            this.paymentSuccessfulCallback = paymentSuccessfulCallback;
        }

        this.merchantCode = '';
        if (merchantCode) {
            this.merchantCode = merchantCode;
        }

        this.setLoadingCallback = null;
        if (setLoadingCallback) {
            this.setLoadingCallback = setLoadingCallback;
        }

        this.fromUserName = '';
        if (fromUserName) {
            this.fromUserName = fromUserName;
        }

        this.fromUserImg = '';
        if (fromUserImg) {
            this.fromUserImg = fromUserImg;
        }

        this.state = {
            redMoney:'',
            redCount:'',
            warningText:'',
            showWarning:false,
            contentText:'',
            attachedCode:'',
            attachedType:'',
            attachmentJson:null,
            selectedIndex:0,
            showAttachment:false,
            showLoading:false,
        }
        this.paySuccessData = null;
    }

    componentWillMount() {
        this.receiveMessage = calendarManagerEmitter.addListener('receiveMessage',this.receiveMessageContent);
    }

    componentDidMount() {
        if (this.sessionInfo && this.sessionInfo.owner) {
            let parameter = {};
            parameter.type = 0;
            parameter.id = this.sessionInfo.owner;
            let jsonArr = [parameter];
            let jsonStr = JSON.stringify(jsonArr);
            api.HuanXinImMsgChatlist(jsonStr, this.ImMsgChatlistSuccess);
        }
    }

    componentWillUnmount() {

    }

    receiveMessageContent = (data) => {
        if (data && data != null && data != undefined){
            let obj = {};
            if(data.type){
                obj = data;
            }else{
                try{
                    obj = JSON.parse(data);
                }catch(e){}
            }
            // 判读是否是批量推送群信息
            let arebool = false;
            if (obj.groupIds && obj.groupIds.length > 0){
                for (let i = 0; i < obj.groupIds.length; i++)  {
                    let groupId = obj.groupIds[i];
                    if (this.sessionInfo.groupId == groupId) {
                        arebool = true;
                    }
                }
            }
            if (obj.groupId && this.sessionInfo && this.sessionInfo.groupId && this.sessionInfo.groupId == obj.groupId || arebool){
                /* 监听红包消息，退出界面 */
                if (obj && obj.type && obj.type == 'redEnvelope' && obj.relationCode && this.paySuccessData && this.paySuccessData.relationCode && obj.relationCode == this.paySuccessData.relationCode){
                    // this.showLoadingTime && clearTimeout(this.showLoadingTime);
                    // this.setState({showLoading:false});
                    // this.exitView();
                    // Toast.show('发送成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            }
        }
    }

    ImMsgChatlistSuccess =(status, resultCode, message, data)=>{
        if (data && data.length > 0) {
            this.getMerchantInfo(data[0]);
        }
    }

    getMerchantInfo =(merchantData)=>{
        if(merchantData && merchantData.merchantCode){
            api.merchantInfo(merchantData.merchantCode, (status, resultCode, message, data)=>{
                if (data.merchantType=='official' || (data.merchantType == 'merchant' && data.official == 1)) {
                    this.setState({showAttachment:true});
                }
            });
        }
    }

    redEnvelopeload = (status) => {
        // if (status == 'loading') {
        //     this.setState({showLoading:true});
        // }else {
        //     this.setState({showLoading:false});
        //     this.exitView();
        // }
        // 假设10s内不返回
        // this.showLoadingTime && clearTimeout(this.showLoadingTime);
        // this.showLoadingTime = setTimeout(() => {
        //     this.setState({showLoading:false});
        //     this.exitView();
        //     this.showLoadingTime && clearTimeout(this.showLoadingTime);
        // }, 15000);
        // if(this.setLoadingCallback){
        //     this.setLoadingCallback(status);
        // }
    }

    checkOrderSuccess =(status, resultCode, message, data)=>{
        // Toast.show("支付成功!", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        if (data) {
            this.paySuccessData = data;
            if(this.paymentSuccessfulCallback){
                let backData = data;
                if (this.state.contentText != '') {
                    backData['contentText'] = this.state.contentText;
                }else {
                    backData['contentText'] = '恭喜发财';
                }
                if (this.state.attachedCode && this.state.attachedCode != '') {
                    backData['attachedCode'] = this.state.attachedCode; // 附件code
                }
                if (this.state.attachedType && this.state.attachedType != '') {
                    backData['attachedType'] = this.state.attachedType; // 附件类型
                }
                if (this.state.attachmentJson && this.state.attachmentJson != '') {
                    backData['attachmentJson'] = this.state.attachmentJson; // 附件类型
                }
                this.paymentSuccessfulCallback(backData);
            }
            this.exitView();
        }
    }

    checkOrderError =(status, resultCode, message, data)=>{
        // if(this.props.setLoading){
        //     this.props.setLoading('content');
        // }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    attachmentCallbackData = (data) => {
        if (data.item && data.attachedType){
            if (data.attachedType == 'dynamic'){
                this.setState({attachedCode:data.item.id,attachedType:'dynamic',attachmentJson:JSON.stringify(data.item),selectedIndex:data.selectedIndex});
            } else if (data.attachedType == 'goods') {
                let code = data.item && data.item.code ? data.item.code : '';
                this.setState({attachedCode:code,attachedType:'goods',attachmentJson:JSON.stringify(data.item),selectedIndex:data.selectedIndex});
            }
        }
    }

    groupPay = () => {
        if(this.thirdPay){
            let amount = parseFloat(this.state.redMoney);
            let num = parseInt(this.state.redCount);
            if ( amount < 0.1) {
                Toast.show("请输入正确金额", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }
            if (num <= 0) {
                Toast.show("请输入红包个数", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }
            if (!this.sessionInfo && !this.sessionInfo.groupId) {
                Toast.show("参数错误", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }
            let params = {};
            params.amount = util.yuan2fen(amount);
            params.num = num;
            params.title = this.state.contentText == '' ? '恭喜发财' :  this.state.contentText;
            params.frpCode = 'ORIGINAL'; //支付平台编号
            if (this.state.attachedCode && this.state.attachedCode != '') {
                params.attachedCode = this.state.attachedCode; // 附件code
            }
            if (this.state.attachedType && this.state.attachedType != '') {
                params.attachedType = this.state.attachedType; // 附件类型
            }
            params.fromUserName = this.fromUserName; // 发送人昵称
            params.fromUserImg = this.fromUserImg; // 发送人头像
            params.relationType = 'relation_type_group';
            params.relationCode = this.sessionInfo.groupId; //关联编号 群ID
            params.channel = 'channel_joinpay'; //支付渠道
            this.thirdPay.paySubmit('redEnvelope',params);
        }
    }

    redCountInput = (content) => {
        let re = /^[0-9]*$/;
        if(re.test(content)){
            let redCount = parseInt(content);
            if (this.state.redMoney != '') {
                let amount = parseFloat(this.state.redMoney);
                if (redCount > 3000) {
                    this.setState({showWarning : true, warningText:'一次最多可发3000个红包', redCount: content});
                }else {
                    if (amount > 300) {
                        this.setState({showWarning : true, warningText:'红包总金额不可超过300元', redCount: content});
                    } else {
                        if (amount < redCount * 0.1 ) {
                            this.setState({showWarning : true, warningText:'单个红包金额不低于0.1元', redCount: content});
                        }else {
                            this.setState({showWarning : false, redCount: content});
                        }
                    }
                }
            }else {
                if (redCount > 3000) {
                    this.setState({showWarning : true, warningText:'一次最多可发3000个红包', redCount: content});
                }else {
                    this.setState({showWarning : false, redCount: content});
                }
            }
        }
    }

    redMoneyInput = (content) => {
        if (this.state.redCount != '') {
            let redCount = parseInt(this.state.redCount);
            if (redCount > 3000) {
                this.setState({showWarning : true, warningText:'一次最多可发3000个红包', redMoney: content});
            }else {
                this.redMoneyCalculate(content);
            }
        }else {
            this.redMoneyCalculate(content);
        }
    }

    redMoneyCalculate = (content) => {
        if (content != undefined && content != null && content != '') {
            let amount = parseFloat(content);
            if (amount >= 0.1) {
                if (this.state.redCount != '') {
                    let redCount = parseInt(this.state.redCount);
                    if (amount < redCount * 0.1 ) {
                        this.setState({redMoney : content, showWarning : true, warningText:'单个红包金额不低于0.1元'});
                    }else {
                        if (amount > 300) {
                            this.setState({redMoney : content, showWarning : true, warningText:'红包总金额不可超过300元'});
                        } else {
                            this.setState({redMoney : content, showWarning : false});
                        }
                    }
                }else {
                    if (amount > 300) {
                        this.setState({redMoney : content, showWarning : true, warningText:'红包总金额不可超过300元'});
                    } else {
                        this.setState({redMoney : content, showWarning : false});
                    }
                }

            } else {
                this.setState({redMoney : content, showWarning : true, warningText:'单个红包金额不低于0.1元'});
            }
        } else {
            this.setState({redMoney : content, showWarning : false});
        }
    }

    render() {
        let redMoney = '0.00';
        let totalAmount = 0.00;
        try{
            redMoney = parseFloat(this.state.redMoney)
            totalAmount = redMoney.toFixed(2);
        }catch(e){}
        return (
            <View style={[styles.container,{backgroundColor:'#F8F8F8'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'发红包'}/>
                <ScrollView removeClippedSubviews={Platform.OS === 'android'}
                            showsVerticalScrollIndicator ={false}
                            style={{flex:1,backgroundColor:'#F8F8F8'}}
                >
                    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : ''} style={[styles.container, {paddingLeft: Display.w1(16), paddingRight: Display.w1(12), backgroundColor:'#F8F8F8'}]}>
                        {
                            this.state.showWarning ?
                                <View style={[styles.centerView,{width:'100%',height:Display.w1(30),marginTop:Display.w1(12),borderRadius:Display.w1(15),backgroundColor:'rgba(255, 59, 48, 0.1)'}]}>
                                    <TextView style={{fontSize: 14, color: '#FF3954', fontWeight: '700'}}>{this.state.warningText}</TextView>
                                </View> : null
                        }
                        <TextView style={[{fontSize: 16, color: '#323232', marginTop: Display.w1(14)}]}>请设置你的随机红包</TextView>
                        <View style={[styles.line, styles.middle, {
                            height: Display.w1(61),
                            marginTop: Display.w1(15),
                            backgroundColor: '#fff',
                            borderRadius: Display.w1(12),
                            // borderColor: "#eeeeee",
                            // shadowColor: "rgba(128, 128, 128, 0.5)",
                            // shadowOffset: { width: 2, height: 2},
                            // shadowOpacity: 1,
                            // shadowRadius: 3,
                            // elevation: 2,
                            // borderWidth:1,
                        }]}>
                            <TextView style={[{fontSize: 17, color: '#27292B', marginLeft: Display.w1(12), fontWeight: '500'}]}>红包个数</TextView>
                            <TextInput onChangeText={(content) => {
                                this.redCountInput(content);
                            }}
                                       keyboardType="numeric"
                                       autoFocus={false}
                                       placeholder="填写个数"
                                       underlineColor='#32323200'
                                       placeholderTextColor={'#9b9b9b'}
                                       maxLength={4}
                                // textAlignVertical={'right'}
                                       textAlign={'right'}
                                       style={[{
                                           flex:1,
                                           fontSize: 14,
                                           color:'#a0a0a0',
                                           height:Display.w1(46)
                                       }]}
                                       value={this.state.redCount}
                            />
                            <View style={[styles.centerView,{width: Display.w1(30)}]}>
                                <TextView style={[{fontSize: 16, color: '#323232'}]}>个</TextView>
                            </View>
                        </View>
                        <TextView style={[{fontSize: 12, color: '#858C96', marginTop: Display.w1(8)}]}>{'本群共' + this.groupNumber + '人'}</TextView>

                        <View style={[styles.line, styles.middle, {
                            height: Display.w1(61),
                            marginTop: Display.w1(16),
                            backgroundColor: '#fff',
                            borderRadius: Display.w1(12),
                            // borderColor: "#eeeeee",
                            // shadowColor: "rgba(128, 128, 128, 0.5)",
                            // shadowOffset: { width: 2, height: 2},
                            // shadowOpacity: 1,
                            // shadowRadius: 3,
                            // elevation: 2,
                        }]}>
                            <TextView style={[{fontSize: 17, color: '#27292B', marginLeft: Display.w1(12), fontWeight: '500'}]}>总金额</TextView>
                            <TextInput onChangeText={(content) => {
                                this.redMoneyInput(content);
                            }}
                                       keyboardType="numeric"
                                       autoFocus={false}
                                       placeholder="0.00"
                                       maxLength={6}
                                       underlineColor='#32323200'
                                       placeholderTextColor={'#9b9b9b'}
                                       textAlign={'right'}
                                       style={{
                                           flex:1,
                                           fontSize: 14,
                                           color:'#a0a0a0',
                                           height:Display.w1(46)
                                       }}
                                       value={this.state.redMoney}/>
                            <View style={[styles.centerView,{width: Display.w1(30)}]}>
                                <TextView style={[{fontSize: 16, color: '#323232'}]}>元</TextView>
                            </View>
                        </View>

                        <View style={[{
                            marginTop: Display.w1(16),
                            backgroundColor: '#fff',
                            borderRadius: Display.w1(12),
                            // borderColor: "#eeeeee",
                            // shadowColor: "rgba(128, 128, 128, 0.5)",
                            // shadowOffset: { width: 2, height: 2},
                            // shadowOpacity: 1,
                            // shadowRadius: 3,
                            // elevation: 2,
                            padding:10,
                        }]}>
                            <AutoExpandingInput onChangeText={(content) => {
                                this.setState({contentText: content});
                            }}
                                                fontSize={14}
                                                maxLength={24}
                                                autoFocus={false}
                                                placeholder="恭喜发财"
                                                multiline={true}
                                                value={this.state.contentText}
                            />
                            <View style={[styles.bottom,{bottom:8}]}>
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#858C96'
                                }}>{this.state.contentText.length + '/24'}</TextView>
                            </View>
                        </View>
                        <TouchableOpacity onPress={()=>{
                            this.openView('RedEnvelopeAddAttachment', {
                                selectedIndex:this.state.selectedIndex,
                                attachedType:this.state.attachedType,
                                merchantCode:this.merchantCode,
                                showAttachment:this.state.showAttachment,
                                attachmentCallbackData:this.attachmentCallbackData
                            });
                        }} style={[styles.middle, styles.line, {
                            height: Display.w1(61),
                            marginTop: Display.w1(16),
                            backgroundColor: '#fff',
                            paddingLeft:Display.w1(12),
                            paddingRight:Display.w1(19),
                            borderRadius: Display.w1(12)
                        }]}>
                            <TextView style={{fontSize: 17, color: '#27292B', fontWeight: '500'}}>{'添加红包附件'}</TextView>
                            <View style={styles.flex}/>
                            {
                                this.state.attachedType != '' ?
                                    <TextView style={{fontSize: 14, color: '#858C96', fontWeight: '500',marginRight: 8}}>
                                        {this.state.attachedType == 'goods' ? '已选择商品' : '已选择动态'}
                                    </TextView> : null
                            }
                            <Image
                                style={{
                                    width:Display.w1(12),
                                    height:Display.w1(12),
                                    tintColor:'#808080'}}
                                source={require("../../../product/img/icon_forward.png")}
                            ></Image>
                        </TouchableOpacity>
                        <View style={[styles.center, {
                            height: Display.w1(61),
                            marginTop: Display.w1(16),
                            backgroundColor: '#fff',
                            paddingLeft:Display.w1(12),
                            paddingRight:Display.w1(19),
                            borderRadius: Display.w1(12)
                        }]}>
                            <ThirdPartyPayItem ref={(ref)=>{this.thirdPay = ref;}}
                                               routeName={"IMSendRedEnvelopePage"}
                                               showIcon={false}
                                               bankCardCallback={()=>{}}
                                               successCallback={this.checkOrderSuccess}
                                               errorCallback={this.checkOrderError}
                                               redEnvelopeload = {this.redEnvelopeload}
                                               width={"100%"}
                            />
                        </View>
                        <View style={[styles.center,styles.bottom,styles.line,{width:'100%',marginTop:Display.w1(24)}]}>
                            <TextView style={{fontSize: 17, color: '#27292B', fontWeight: '700', bottom:5}}>{'¥'}</TextView>
                            <TextView style={{fontSize: 32, color: '#27292B', fontWeight: '700', marginLeft: 2}}>{this.state.redMoney == '' ? '0.00' : totalAmount}</TextView>
                        </View>
                        <View style={[styles.centerView,{width:'100%',marginTop:Display.w1(16)}]}>
                            <TouchableOpacity
                                onPress={this.groupPay}
                                style={[styles.centerView,{
                                    width: Display.w1(168),
                                    height: Display.w1(44),
                                    borderRadius: Display.w1(22),
                                    backgroundColor:'#2E6DFF'
                                }]}>
                                <TextView style={{fontSize: 14, color: '#ffffff', fontWeight: '700'}}>{'确认红包'}</TextView>
                            </TouchableOpacity>
                        </View>
                        <View style={[styles.centerView,{width:'100%',height:40}]}/>
                    </KeyboardAvoidingView>
                </ScrollView>
                {/*{*/}
                {/*    this.state.showLoading ?*/}
                {/*        <PopupWindow visible={this.state.showLoading} mOpacity={1}*/}
                {/*                     backgroundColor="#40404030">*/}
                {/*            <View style={{*/}
                {/*                width:Display.w1(150),*/}
                {/*                height:Display.w1(150),*/}
                {/*                position: 'absolute',*/}
                {/*            }}>*/}
                {/*                <Loading key="content_loading"*/}
                {/*                         borderRadius={5}*/}
                {/*                         width={Display.w1(150)}*/}
                {/*                         height={Display.w1(150)}*/}
                {/*                         indicatorColor={'#fff'}*/}
                {/*                         containerBgColor={'#fff'}*/}
                {/*                         backColor={'#525758aa'}*/}
                {/*                         loadingHint={''}*/}
                {/*                />*/}
                {/*            </View>*/}
                {/*        </PopupWindow> : null*/}
                {/*}*/}
            </View>
        );
    }
}
