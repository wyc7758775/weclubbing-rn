"use strict";
import React, {PureComponent} from 'react';
import {
    View,
    Dimensions,
    NativeEventEmitter,
    NativeModules,
    Clipboard,
    Image,
    DeviceEventEmitter,
    Platform,
} from 'react-native';
import Display from "../../core/Display";
import PropTypes, {any} from 'prop-types'
import imUtil from "../util/imUtil";
import api from "../../core/api";
import styles from "../../core/styles";
import IMTextView from "./type/IMTextView";
import IMHeadImageView from "./type/IMHeadImageView";
import IMChatImageView from "./type/IMChatImageView";
import IMUrlImageView from "./type/IMUrlImageView";
import IMGoodsView from "./type/IMGoodsView";
import IMCardView from "./type/IMCardView";
import IMLearnView from "./type/IMLearnView";
import IMAudioView from "./type/IMAudioView";
import IMShareGoodsView from "./shareType/IMShareGoodsView";
import IMShareMerchantView from "./shareType/IMShareMerchantView";
import IMShareCardView from "./shareType/IMShareCardView";
import IMShareLiveView from "./shareType/IMShareLiveView";
import IMShareDynamicView from "./shareType/IMShareDynamicView";
import IMUserNameView from "./type/IMUserNameView";
import IMShareLearnView from "./shareType/IMShareLearnView";
import Toast from "react-native-root-toast";
import TextView from "../../component/TextView";
import IMVideoView from "./type/IMVideoView";
import WrapComponent from "../../component/wrap-component/WrapComponent";
import MenuPopUpView from "../component/MenuPopUpView";

import imMenuUtil from "../util/imMenuUtil";
import IMRedEnvelopeView
    from "./type/IMRedEnvelopeView";
const screenW = Dimensions.get('window').width;
const calendarManagerEmitter = new NativeEventEmitter(NativeModules.HZPushManager);
class IMChatContentItem extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            opened:true,
            messageId:null,
        }
    }

    componentWillMount() {
    }

    componentWillUnmount() {
    }

    sendMsgCallback = (callbackData) => {
        const { data, listeningscallback } = this.props;
        if (data && callbackData && callbackData.messageId) {
            let backData = imUtil.parseTheMessage(callbackData);
            let itemData = imUtil.parseTheMessage(data);
            if (data && backData && callbackData && itemData && backData.timestamp){
                if (backData.timestamp && itemData.timestamp && itemData.timestamp == backData.timestamp){
                    listeningscallback && listeningscallback(callbackData);
                }
            }
        }
       // this.messageItemListening && this.messageItemListening.remove();
    }

    _viewLayout(event) {
        //获取每一个item的高度
        const { callBackItemHeight } = this.props;
        let viewHeight = event.nativeEvent.layout.height;
        if (callBackItemHeight) {
            callBackItemHeight(viewHeight);
        }
    }

    // 撤回、复制、转发
    onClose =(menuData)=>{
        const {data, sessionId, indexItem, chatType, messageRecall, shareSuccess, sessionInfo } = this.props;
        if (data){
            if (menuData && menuData.text){
                if (menuData.text == '撤回'){
                    let mesId = data && data.messageId ? data.messageId : '';
                    let messageData = imUtil.parseTheMessage(data);
                    if (messageData && messageData.messageId) {
                        mesId = messageData.messageId;
                    }
                    if (mesId && mesId != null && mesId != ''){
                        imUtil.recallRNMessageWithMessageId(sessionId,mesId,chatType,(data)=>{
                            if (data == 'suc'){
                                messageRecall && messageRecall(indexItem)
                            }else {
                                Toast.show(data, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                            }
                        });
                    }
                }else if (menuData.text == '复制'){
                    let messageData = null;
                    if (data && data != '' && data != null && data != undefined){
                        messageData = this.parsingJson(data);
                    }else {
                        return null;
                    }
                    if (messageData && messageData.type && messageData.type == 'text'){
                        Clipboard.setString(messageData.text);
                        Toast.show('复制成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    }
                }else if (menuData.text == '转发'){
                    let messageData = null;
                    if (data && data != '' && data != null && data != undefined){
                        messageData = this.parsingJson(data);
                    }else {
                        return null;
                    }
                    if (messageData){
                        // IMForwardingGroupList IMForwardSessionPage
                        DeviceEventEmitter.emit('NavView',{
                            func:'navigate',
                            name:'IMForwardSessionPage',
                            options:{
                                messageData:messageData,
                                sessionInfo:sessionInfo,
                                ownGroupMessagesCallback:(callbackData)=>{
                                    if (shareSuccess) {
                                        shareSuccess && shareSuccess(callbackData);
                                    }
                                }
                            }});
                    }
                }
            }
        }
    }

    allMessageType = (dataSource) => {

        const {
            data,
            chatType,
            sessionInfo,
            indexItem,
            audioIndex,
            AudioPlayback,
            longShare,
            shareSuccess,
            sessionId,
            imageHistoryArr,
            groupMembersDatas,
            redEnvelopeRecordData,
            recordCallbackData
        } = this.props;

        let messageData = dataSource && dataSource.messageData ? dataSource.messageData : null;
        let identity = dataSource && dataSource.identity ? dataSource.identity : '';
        if (messageData == null){
            return null;
        }
        let messageStatus = 2;
        if (data && data.status) {
            messageStatus = parseInt(data.status);
        }
        let oneselfColor = messageData.type == 'text' || messageData.type == 'audio' ? '#d5f1fe' : '#ffffff';
        if (messageData.type == 'redEnvelope') {
            oneselfColor = '#FFC637';
            let recordData = null;
            if (messageData && messageData.relationCode && redEnvelopeRecordData) {
                recordData = redEnvelopeRecordData[messageData.relationCode];
            }
            if (recordData && recordData != undefined  && recordData.status) {
                if (recordData.status != 1) {
                    oneselfColor = '#FFE8AE';
                }
            }
        }

        return(
            <View>
                {
                    identity == 'others' && messageData.type != 'image' && messageData.type != 'redEnvelope' && messageData.type != 'videos'?
                        <View style={{top: Display.w1(10), position: 'absolute'}}>
                            <Image source={require("../../message/image/witetTriangle.png")} style ={{width:Display.w1(7),height:Display.w1(12),tintColor:'#ffffff'}}/>
                        </View> : null
                }
                {/*文本消息类型*/}
                {
                    messageData.type &&  messageData.type == 'text' ?
                        <IMTextView
                            ref={ (ref)=>{
                                this.IMTextView = ref
                            }}
                            identity={identity}
                            data={messageData}
                            chatType={chatType}
                            othersData={sessionInfo}
                            sessionId={sessionId}
                            messageStatus={messageStatus}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*图片消息类型*/}
                {
                    messageData.type &&  messageData.type == 'image' ?
                        <IMChatImageView
                            imageData={messageData}
                            identity={identity}
                            chatType={chatType}
                            othersData={sessionInfo}
                            sessionId={sessionId}
                            imageHistoryArr={imageHistoryArr}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        />:null
                }
                {/*带URL的图片消息类型*/}
                {
                    messageData.type &&  messageData.type == 'shareUrl' ?
                        <IMUrlImageView
                            imageData={messageData}
                            identity={identity}
                            chatType={chatType}
                            othersData={sessionInfo}
                            sessionId={sessionId}
                            imageHistoryArr={imageHistoryArr}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        />:null
                }
                {/*视频消息类型*/}
                {
                    messageData.type &&  messageData.type == 'videos' ?
                        <IMVideoView
                            imageData={messageData}
                            identity={identity}
                            chatType={chatType}
                            othersData={sessionInfo}
                            sessionId={sessionId}
                            imageHistoryArr={imageHistoryArr}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        />:null
                }
                {/*商品消息类型*/}
                {
                    messageData.type &&  messageData.type == 'goods' ?
                        <IMGoodsView
                            identity={identity}
                            data={messageData}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                        /> : null
                }
                {/*名片消息类型*/}
                {
                    messageData.type &&  messageData.type == 'Card' ?
                        <IMCardView
                            identity={identity}
                            data={messageData}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                        /> : null
                }
                {/*学习园地卡片消息类型*/}
                {
                    messageData.type && messageData.type == 'learn' ?
                        <IMLearnView
                            data={messageData}
                            identity={identity}
                            chatType={chatType}
                            othersData={sessionInfo}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*语音消息类型*/}
                {
                    messageData.type &&  messageData.type == 'audio' ?
                        <IMAudioView
                            audioData={messageData}
                            identity={identity}
                            chatType={chatType}
                            othersData={sessionInfo}
                            indexItem={indexItem}
                            audioIndex={audioIndex}
                            AudioPlayback={AudioPlayback}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*红包消息类型*/}
                {
                    messageData.type &&  messageData.type == 'redEnvelope' ?
                        <IMRedEnvelopeView
                            redData={messageData}
                            identity={identity}
                            chatType={chatType}
                            othersData={sessionInfo}
                            sessionId={sessionId}
                            imageHistoryArr={imageHistoryArr}
                            redEnvelopeRecordData={redEnvelopeRecordData}
                            onSelect={this.onClose}
                            recordCallbackData={recordCallbackData}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*分享商品*/}
                {
                    messageData.type &&  messageData.type == 'shareGoods' ?
                        <IMShareGoodsView
                            identity={identity}
                            data={messageData}
                            chatType={chatType}
                            othersData={sessionInfo}
                            longShare={longShare}
                            shareSuccess={shareSuccess}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*分享商家*/}
                {
                    messageData.type &&  messageData.type == 'shareMerchant' ?
                        <IMShareMerchantView
                            identity={identity}
                            data={messageData}
                            chatType={chatType}
                            othersData={sessionInfo}
                            longShare={longShare}
                            shareSuccess={shareSuccess}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*分享名片*/}
                {
                    messageData.type &&  messageData.type == 'shareCard' ?
                        <IMShareCardView
                            identity={identity}
                            data={messageData}
                            chatType={chatType}
                            othersData={sessionInfo}
                            longShare={longShare}
                            shareSuccess={shareSuccess}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*分享直播*/}
                {
                    messageData.type &&  messageData.type == 'shareLive' ?
                        <IMShareLiveView
                            identity={identity}
                            data={messageData}
                            chatType={chatType}
                            othersData={sessionInfo}
                            longShare={longShare}
                            shareSuccess={shareSuccess}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*分享动态*/}
                {
                    messageData.type &&  messageData.type == 'shareDynamic' ?
                        <IMShareDynamicView
                            identity={identity}
                            data={messageData}
                            chatType={chatType}
                            othersData={sessionInfo}
                            longShare={longShare}
                            shareSuccess={shareSuccess}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {/*分享学习园地*/}
                {
                    messageData.type &&  messageData.type == 'shareLearn' ?
                        <IMShareLearnView
                            identity={identity}
                            data={messageData}
                            chatType={chatType}
                            othersData={sessionInfo}
                            longShare={longShare}
                            shareSuccess={shareSuccess}
                            sessionId={sessionId}
                            onSelect={this.onClose}
                            sendMsgCallback={this.sendMsgCallback}
                        /> : null
                }
                {
                    identity == 'oneself' && messageData.type != 'image'  && messageData.type != 'redEnvelope'  && messageData.type != 'videos'?
                        <View style={{top: Display.w1(10), right: Display.w1(5), position: 'absolute'}}>
                            <Image source={require("../../message/image/icon_triangle.png")} style ={{width:Display.w1(7),height:Display.w1(12),tintColor:oneselfColor}}/>
                        </View> : null
                }
            </View>
        )
    }

    MesMenuPopUpView = (messageData, identity) => {
        const { data, imageHistoryArr, indexItem, AudioPlayback, redEnvelopeBack, groupMembersDatas, redEnvelopeRecordData, merchantCode, sessionInfo, callbackRedEnvelope } = this.props;
        let menuPopUpArr = imMenuUtil.menuOptionsArr(data, messageData, identity);
        return(
            <MenuPopUpView
                onSelect={this.onClose}
                menuData={menuPopUpArr}
                openMenu={()=>{
                    if (this.IMTextView){
                        this.IMTextView.changeColor(true);
                    }
                }}
                onCloseMenu={()=>{
                    if (this.IMTextView){
                        this.IMTextView.changeColor(false);
                    }
                }}
                onPressMenu={()=>{
                    if (messageData && messageData.type == 'audio'){
                        AudioPlayback && AudioPlayback({item:messageData,index:indexItem});
                    }else if (messageData && messageData.type == 'redEnvelope'){
                        if (merchantCode) {
                            messageData['merchantCode'] = merchantCode;
                        }
                        if (sessionInfo && sessionInfo.owner) {
                            messageData['merchantUserId'] = sessionInfo.owner;
                        }
                        if (api.d.user && api.d.user.id) {
                            if (groupMembersDatas && groupMembersDatas[api.d.user.id] && groupMembersDatas[api.d.user.id] != undefined && groupMembersDatas[api.d.user.id].headimg  && groupMembersDatas[api.d.user.id].name) {
                                let ownInfo = groupMembersDatas[api.d.user.id];
                                messageData['toUserheadImg'] = ownInfo.headimg;
                                messageData['toUserName'] = ownInfo.name;
                            }
                        }
                        let recordData = null;
                        if (messageData && messageData.relationCode && redEnvelopeRecordData) {
                            recordData = redEnvelopeRecordData[messageData.relationCode];
                        }
                        if (messageData.attachedType) {
                            imMenuUtil.menuOptionsevent(data, messageData, identity, imageHistoryArr , (callbackData)=>{
                                callbackRedEnvelope && callbackRedEnvelope(callbackData);
                            });
                        }else {
                            if(recordData && recordData.status && (recordData.status == 2 || recordData.status == 3)) {
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"redEnvelopeReceiveList", options:{data:messageData}});
                            } else {
                                // if ( (!messageData.relationCode || messageData.relationCode == undefined) && messageData.text ) {
                                //     messageData['relationCode'] = messageData.text;
                                // }
                                redEnvelopeBack && redEnvelopeBack(messageData);
                            }
                        }
                    }else {
                        imMenuUtil.menuOptionsevent(data, messageData, identity, imageHistoryArr, indexItem);
                    }
                }}
            >
                {this.allMessageType({messageData:messageData,identity:identity})}
                {/*<View style={[styles.absolute, { width:'100%', height:'100%', backgroundColor: "rgba(191,192,192,0.88)" , borderRadius:Display.w1(10)}]}/>*/}
            </MenuPopUpView>
        );
    }

    parsingJson = (data) => {
        let messageData = null;
        try{
            if (data.text && data.text.type){
                messageData = data.text;
            } else {
                messageData = imUtil.parseTheMessage(data);
            }
        }catch(e){}
        return messageData;
    }

    headImageView = (messageData,identity) => {
        const { data, chatType, sessionInfo, imageArr, merchantCode, checkList, lookEachOther, groupInfoData, groupMembersDatas } = this.props;
        return(
            <IMHeadImageView
                identity={identity}
                chatType={chatType}
                data={messageData}
                othersData={sessionInfo}
                cardImageArr={imageArr}
                merchantCode={merchantCode}
                checkList={checkList}
                lookEachOther={lookEachOther}
                groupInfoData={groupInfoData}
                groupMembersDatas={groupMembersDatas}
            />
        );
    }

    render() {
        const { data, chatType, sessionInfo, checkList, groupMembersDatas, groupAdminsList } = this.props;
        let messageData = null;
        if (data && data != '' && data != null && data != undefined){
            messageData = this.parsingJson(data);
        }else {
            return null;
        }

        if (messageData == null){
            return null;
        }

        if (messageData && messageData.type && messageData.type == 'redEnvelope'){
            if(Platform.OS === 'android'){
                let relationData = messageData;
                if (messageData.text && messageData.text.relationCode) {
                    messageData = messageData.text;
                    if (!messageData.type && relationData.type) {
                        messageData['type'] = relationData.type;
                    }
                    if (!messageData.from && relationData.from) {
                        messageData['from'] = relationData.from;
                    }
                    if (!messageData.messageId && relationData.messageId) {
                        messageData['messageId'] = relationData.messageId;
                    }
                    if (!messageData.sendTime && relationData.sendTime) {
                        messageData['sendTime'] = relationData.sendTime;
                    }
                }
            }
        }



        // if (messageData && messageData.type && messageData.type == 'redEnvelope' && messageData.text) {
        //     if(Platform.OS === 'android'){
        //         let newData = messageData.text;
        //         newData.from = messageData.from;
        //         newData.messageId = messageData.messageId;
        //         newData.status = data.status;
        //         messageData = newData;
        //     }
        // }



        return(
            <View onLayout={this._viewLayout.bind(this)} style={[{width:screenW,backgroundColor:'#f4f4f4'}]}>
                {
                    messageData && messageData.type && messageData.type == 'joinGroup' ?
                        <View style={[styles.centerView,{width: screenW,minHeight: Display.w1(40),paddingLeft: Display.w1(16),paddingRight: Display.w1(16)}]}>
                            <TextView style={[{fontSize:14,color:'#A0A0A0',lineHeight:20}]}>{messageData && messageData.text ? messageData.text : ''}</TextView>
                        </View>
                        :
                        <View>
                        {
                            messageData.from && api.d.user && api.d.user.id && messageData.from !== api.d.user.id ?
                                <View style={[styles.line,{marginLeft:Display.w1(16),marginRight:Display.w1(16),marginTop:Display.w1(10),marginBottom:Display.w1(10)}]}>
                                    {/*对方头像*/}
                                    {this.headImageView(messageData,'others')}
                                    <View style={{marginLeft:Display.w1(10)}}>
                                        {/*对方昵称*/}
                                        <IMUserNameView identity={'others'} chatType={chatType} data={messageData} othersData={sessionInfo} checkList={checkList} groupMembersDatas={groupMembersDatas} groupAdminsList={groupAdminsList}/>
                                        {/*消息体*/}
                                        {this.MesMenuPopUpView(messageData,'others')}
                                    </View>
                                </View>
                                :
                                <View style={[styles.line, styles.top, styles.right, {width:screenW - Display.w1(32),marginLeft:Display.w1(16),marginTop:Display.w1(10),marginBottom:Display.w1(10)}]}>
                                    {/*消息体*/}
                                    {this.MesMenuPopUpView(messageData,'oneself')}
                                    {/*自己头像*/}
                                    {this.headImageView(messageData,'oneself')}
                                </View>
                        }
                    </View>
                }
            </View>
        );
    }
}

export default WrapComponent(IMChatContentItem);

IMChatContentItem.propTypes = {
    data: PropTypes.object,
    imageArr: PropTypes.array,
    merchantCode: any,
    checkList: PropTypes.array,
    sessionInfo: PropTypes.object,
    chatType: PropTypes.number,
    indexItem: PropTypes.number,
    audioIndex: PropTypes.number,
    AudioPlayback: PropTypes.func,
    openGoodsDetails: PropTypes.func,
    openLearnWeb: PropTypes.func,
    callBackItemHeight: PropTypes.func,
    longShare: PropTypes.func,
    shareSuccess: PropTypes.func,
    sessionId: PropTypes.string,
    imageHistoryArr: PropTypes.array,
    messageRecall: PropTypes.func,
    listeningscallback: PropTypes.func,
    lookEachOther: PropTypes.number,
    groupInfoData: PropTypes.object,
    groupMembersDatas: PropTypes.object,
    redEnvelopeRecordData: PropTypes.object,
    redEnvelopeBack: PropTypes.func,
    recordCallbackData: PropTypes.object,
    callbackRedEnvelope: PropTypes.func,
    groupAdminsList: PropTypes.array,
}
IMChatContentItem.defaultProps = {
    data: null,
    chatType: 0,
    indexItem: 0,
    audioIndex: -1,
    merchantCode: null,
    AudioPlayback: null,
    checkList: [],
    imageArr: [],
    sessionInfo: null,
    openGoodsDetails: null,
    openLearnWeb: null,
    callBackItemHeight: null,
    longShare: null,
    shareSuccess: null,
    sessionId: '',
    imageHistoryArr: [],
    messageRecall: null,
    listeningscallback: null,
    lookEachOther: 0,
    groupInfoData: null,
    groupMembersDatas: null,
    redEnvelopeRecordData: null,
    redEnvelopeBack: null,
    recordCallbackData: null,
    callbackRedEnvelope: null,
    groupAdminsList: [],
}
