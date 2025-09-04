import React, {PureComponent} from "react";
import PropTypes
    from "prop-types";
import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    NativeModules,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import IndustryConstant from "../../../../industry/IndustryConstant";
import api from "../../../../core/api";
import * as OpenNativeModule from "../../../../OpenNativeModule";
import imUtil from "../../../util/imUtil";
import press from "../../../../core/press";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import ImageCache from "../../../../component/ImageCache";
import TextView from "../../../../component/TextView";
import RedBadge from "../../../../component/RedBadge";
import util from "../../../../core/util";

const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
class IMSessionItem extends PureComponent {
    constructor(props) {
        super(props);

        this.state = {
            data:null
        };
        this.messageHistory = [];
        this.recordTime = null;
        this.messageHistoryCount = 0; // 记录消息数
        this.timestampHistory = 0; // 记录最新一条消息的时间戳
    }

    componentDidMount() {
        const { data } = this.props
        this.setState({data:{...data}});
        this.messageHistoryCount = parseInt(data.count);
        this.timestampHistory = parseInt(data.timestamp);
        if (data && data.userId && data.userId != null && data.userId != undefined){
            this.getMessageHistory();
        }
    }

    componentWillReceiveProps(nextProps: Readonly, nextContext: any): void {
        const { data } = this.state;
        if (data) {
            let messageData = nextProps.data;
            let newCount = parseInt(messageData.count);
            //console.warn('messageHistoryCount=='+this.messageHistoryCount,'newCount=='+newCount,'Props.count==='+this.props.data.count)
            if (this.messageHistoryCount != newCount ||
                (this.timestampHistory != messageData.timestamp) ||
                (data.name && messageData.name && data.name != messageData.name) ||
                (data.headimg && messageData.headimg && data.headimg != messageData.headimg)
            ) {
                this.setState({data:{...messageData}});
                this.messageHistoryCount = parseInt(messageData.count);
                this.timestampHistory = parseInt(messageData.timestamp);
                this.getMessageHistory();
            }
        }
    }

    static defaultProps = {
        data:null,
        refreshTheList:null,
        imageArr:[],
        businessimageArr:[],
        kfUserId:null,
        onPress:null,
        longPress:null,
        inGroupCallBack:null,
    };

    props : {
        data:any,
        imageArr:any,
        refreshTheList:PropTypes.func,
        inGroupCallBack:PropTypes.func,
        businessimageArr:any,
        onPress:any,
        kfUserId:any,
        longPress:PropTypes.func,
    };


    messagePage = (gruopdata) =>{
        let mesData = gruopdata.item;
        if (parseInt(mesData.count) > 0) {
            mesData.count = 0;
            this.setState({data:{...mesData}});
        }
        // 重置为0
        this.messageHistoryCount = 0;
        // itemsource.type 区分单聊或群聊
        if(gruopdata && gruopdata.itemsource){
            let converType =gruopdata.itemsource.type == null ? 0 : parseInt(gruopdata.itemsource.type);
            if (converType == 0) {
                if (gruopdata.item.userId == this.props.kfUserId) {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMSingleChatPage", options: {
                            data:gruopdata.item,messageHistory:gruopdata.messageHistory,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory()
                                this.props.refreshTheList();
                            }),kfName:IndustryConstant.Customer_NAME
                        }
                    });
                }else {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMSingleChatPage", options: {
                            data:gruopdata.item,messageHistory:gruopdata.messageHistory,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory()
                                this.props.refreshTheList();
                            })
                        }
                    });
                }
            }else{
                let userDate = gruopdata.item;
                let imageUserArr = this.props.imageArr;
                if(gruopdata.type == 3){
                    imageUserArr = this.props.businessimageArr;
                }
                api.load('groupId' + gruopdata.item.groupId,(error, clerkData) =>{
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMGroupChatPage", options: {
                            data:userDate,messageHistory:gruopdata.messageHistory,imageArr:imageUserArr, checkListArr:clerkData
                            ,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory()
                                this.props.refreshTheList(data);
                                if (data && data.type && data.type == 'modifyGroupName' && data.name && data.groupId){
                                    let modifyData = this.state.data
                                    modifyData.name = data.name;
                                    this.setState({data:{...modifyData}});
                                }
                            }),inGroupCallBack:((data)=>{
                                if (data) {
                                    if (this.props.inGroupCallBack){
                                        this.props.inGroupCallBack(data);
                                    }
                                }
                            })
                        }
                    });
                });
            }

        }

    }

    getMessageHistory  = () =>{

        const { data } = this.state

        if (data && data.userId) {
            let type = data && data.type  ? 1 : 0;
            if(Platform.OS === "ios"){
                MessageModules.getsTheMessageHistory(data.userId + '',null,''+type,15)
                    .then(events =>{
                        if (events) {
                            this.messageHistory = [];
                            for (let i = 0; i < events.length; i++)  {
                                let data = events[i];
                                this.messageHistory.push(data);
                            }
                        }
                    }).catch(error=>{});

            }else{
                OpenNativeModule.imGetChatHistory(data.userId + '','',15,succMsg=>{
                    if (succMsg !== 'error') {
                        let arr = succMsg;
                        this.messageHistory = [];
                        for (let i = 0; i < arr.length; i++)  {
                            let data = arr[i];
                            this.messageHistory.unshift(data);
                        }
                    }
                },err=>{})
            }
        }
    }

    render() {

        const { data } = this.state
        let obj = null;
        let groupType = '';
        let text = '';
        let unread = '';
        let sessionName = '';
        let timestamp = null;
        let showTime = 0;
        let messageCount = 0;
        let headimg = '';
        let mygroup = false;
        let ImgWidth = Display.w1(42);
        let ImgHeight = Display.w1(16);
        let groupTypeImg = require('../../../image/yourCommunityGroup.png');
        if (!data && data == null && data == undefined){
            return  null;
        }
        try{

            if (data) {
                if (data.ext){
                    obj = data.ext;
                }else{
                    if (data.text != null && data.text != undefined && data.text.replace(/\s*/g,"") != "") {
                        try{
                            if (data.isCustomer) {
                                obj = data;
                            }else {
                                obj = JSON.parse(data.text);
                            }
                        }catch(e){
                            return null;
                        }
                    }else {
                        if (data.userId && this.props.kfUserId && this.props.kfUserId == data.userId){
                            let kfTimestamp = new Date().getTime();
                            showTime = imUtil.formatDate(kfTimestamp);
                            text = '有问题可以咨询我哦！';
                        }
                    }
                }
            }

            sessionName = data && data.name ? data.name :  data.merchantName ? data.merchantName : data.nickname ? data.nickname : '';

            if (obj && obj.timestamp){
                this.recordTime = obj.timestamp;
            }

            if (obj && obj.type){
                if (obj.type == 'text' || obj.type == 'joinGroup') {
                    if (obj.text) {
                        text = obj.text.replace(/∑∏/g, '%');
                    }
                }else{
                    text = imUtil.showMessageType(obj.type);
                }
            }

            if (data.isCustomer) {
                text = '有问题可以咨询我哦！';
            }

            if (data.type == 1){
                if (data.owner == api.d.user.id) {
                    ImgWidth = Display.w1(62);
                    groupTypeImg = require('../../../../message/image/MyYourCommunity.png');
                }else {
                    groupType = '企业群';
                    groupTypeImg = require('../../../../message/image/YourCommunity.png');
                }
            } else if (data.type == 2){
                if (data.owner == api.d.user.id) {
                    ImgWidth = Display.w1(62);
                    groupTypeImg = require('../../../../message/image/MyGroupOfAgents.png');
                } else {
                    groupType = '代理群';
                    groupTypeImg = require('../../../../message/image/TheAgentOf.png');
                }
            }else if (data.type == 3){
                if (data.owner == api.d.user.id) {
                    ImgWidth = Display.w1(72);
                    groupTypeImg = require('../../../../message/image/MyThePartnershipCrowd.png');
                } else {
                    groupType = '合伙人群';
                    ImgWidth = Display.w1(50);
                    groupTypeImg = require('../../../../message/image/ThePartnershipCrowd.png');
                }
            }

            if (data.headimg && data.headimg != null && data.headimg != undefined){
                headimg = data.headimg;
            }

            if (data && data.timestamp){
                timestamp = parseInt(data.timestamp);
            }

            if (timestamp) {
                showTime = imUtil.formatDate(timestamp);
            }

            if (data && data.count) {
                messageCount = parseInt(data.count);
            }
            text = messageCount == 0 && obj.userName && obj.userName != undefined && data.type == 1 && obj.userName != '' ?  obj.userName + ': ' + text : text;
            unread = '['+ messageCount + '条未读' + ']';

        }catch(e){

        }

        return(
            <TouchableOpacity onPress={()=>{this.messagePage({item:data,itemsource:data,messageHistory:this.messageHistory})}}   onLongPress={press.onPress(this.props.longPress,{userId:data.userId})}>
                <View style={[styles.center,{width:'100%',height:Display.w1(72),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{width:'100%'}]}>
                        <View style={[styles.center,{width:Display.w1(62),height:Display.w1(72)}]}>
                            <ImageCache width={Display.w1(48)} height={Display.w1(48)} source={api.toSource(headimg)} borderRadius={8}/>
                            {
                                messageCount > 0 ?
                                    <RedBadge type={'number'} count={messageCount} propsStyles={{
                                        top: messageCount > 10 ? 4 : 8,
                                        right: messageCount > 10 ? 4 : 10,
                                        padding: 0
                                    }}/> : null
                            }
                        </View>
                        <View style={[styles.flex]}>
                            <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(30),marginTop: 2}]}>
                                <TextView style={[{fontSize:15,color:'#27292b',fontWeight:'700', maxWidth: Display.w1(160)}]} numberOfLines={1}>{util.filter365Name(sessionName)}</TextView>
                                {/*{*/}
                                {/*    data && data.type && data.type >= 1 ?*/}
                                {/*        <Image source={groupTypeImg} style={[{resizeMode:'contain',marginLeft:5,width:data.type && data.type == 3 ? 40 : 32,height:14, tintColor:"#2E6DFF"}]}/> : null*/}
                                {/*}*/}
                                {
                                    data && data.type && data.type >= 1 ?
                                        <View style={[styles.centerView,{padding:2}]}>
                                            <Image source={groupTypeImg} style={[{ marginLeft: 5, width: ImgWidth, height: ImgHeight, resizeMode:'contain' }]}/>
                                        </View> : null
                                }
                                {
                                    data.userId && this.props.kfUserId && this.props.kfUserId == data.userId ?
                                        <View style={[styles.centerView,{marginLeft: 5,backgroundColor: '#f1f9ff',borderRadius: 7, paddingLeft:4, paddingRight:4,paddingTop: 1,paddingBottom: 1}]}>
                                            <TextView style={[{fontSize:8,color:global_mainColor.mainColor}]} numberOfLines={1}>{'客服'}</TextView>
                                        </View> : null
                                }
                                <View style={[{
                                    top: Display.w1(5),
                                    right: Display.w1(0),
                                    position: 'absolute',
                                }]}>
                                    <TextView style={[{fontSize:12,color:'#858c96'}]}>{showTime != 0 ? showTime : ''}</TextView>
                                </View>
                            </View>
                            {/*<View style={[styles.flex]}/>*/}
                            <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(20),marginTop: 2}]}>
                                <TextView style={[{fontSize:13,color:'#858c96'}]} numberOfLines={1}>{messageCount > 0 ? unread + text :  text}</TextView>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={styles.flex}/>
                <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(80)}]}></View>
            </TouchableOpacity>
        );
    }
}
export default IMSessionItem;
