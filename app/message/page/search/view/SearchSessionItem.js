import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    NativeModules,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import PropTypes from "prop-types";
import IndustryConstant from "../../../../industry/IndustryConstant";
import api from "../../../../core/api";
import * as OpenNativeModule from "../../../../OpenNativeModule";
import imUtil from "../../../util/imUtil";
import press from "../../../../core/press";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import ImageCache from "../../../../component/ImageCache";
import TextView from "../../../../component/TextView";

const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
class SearchSessionItem extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {

        };
        this.messageHistory = [];
    }

    componentDidMount() {
        const { data } = this.props
        if (data && data.userId && data.userId != null && data.userId != undefined){
            this.getMessageHistory();
        }
    }

    static defaultProps = {
        data:null,
        state:null,
        refreshTheList:null,
        imageArr:[],
        businessimageArr:[],
        kfUserId:null,
        dataSource:null,
        onPress:null,
        longPress:null,
        inGroupCallBack:null,
    };

    props : {
        data:any,
        state:any,
        imageArr:any,
        refreshTheList:PropTypes.func,
        inGroupCallBack:PropTypes.func,
        businessimageArr:any,
        onPress:any,
        kfUserId:any,
        dataSource:any,
        longPress:PropTypes.func,
    };


    messagePage = (gruopdata) =>{
        // itemsource.type 区分单聊或群聊
        if(gruopdata && gruopdata.item){
            let converType = gruopdata.item.type == null ? 0 : 1;
            if (converType == 0) {
                if (gruopdata.item.userId == this.props.kfUserId) {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMSingleChatPage", options: {
                            data:gruopdata.item,messageHistory:gruopdata.messageHistory,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory();
                                // this.props.refreshTheList();
                            }),kfName:IndustryConstant.Customer_NAME,isSearch:true
                        }
                    });
                }else {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMSingleChatPage", options: {
                            data:gruopdata.item,messageHistory:gruopdata.messageHistory,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory();
                                // this.props.refreshTheList();
                            }),isSearch:true
                        }
                    });
                }
            }else if (converType == 1) {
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
                                // this.props.refreshTheList();
                            }),inGroupCallBack:((data)=>{
                                if (data) {
                                    if (this.props.inGroupCallBack){
                                        this.props.inGroupCallBack(data);
                                    }
                                }
                            }),isSearch:true
                        }
                    });
                });
            }

        }

    }

    getMessageHistory  = () =>{

        const { data } = this.props
        let type = data && data.type  ? 1 : 0;
        if(Platform.OS === "ios"){
            MessageModules.getsTheMessageHistory(data.userId,null,''+type,15)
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
            OpenNativeModule.imGetChatHistory(data.userId,'',15,succMsg=>{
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

    render() {

        let data = this.props.data;
        let dataSource = this.props.dataSource;
        if(dataSource && dataSource.count){
            let count = parseInt(dataSource.count);
            if (count > 0){
                this.getMessageHistory();
            }
        }
        let obj = null;
        let groupType = '';
        let text = '';
        let sessionName = '';
        let timestamp = null;
        let showTime = 0;
        let messageCount = 0;
        let headimg = '';
        if (!data && data == null && data == undefined){
            return  null;
        }
        try{

            if (dataSource) {
                if (dataSource.ext){
                    obj = dataSource.ext;
                }else{
                    if (dataSource.text != null && dataSource.text != undefined && dataSource.text.replace(/\s*/g,"") != "") {
                        try{
                            obj = JSON.parse(dataSource.text);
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

            sessionName = data.merchantName ? data.merchantName : data.nickname ? data.nickname : '';

            if (obj && obj.type){
                if (obj.type == 'text' || obj.type == 'joinGroup') {
                    if (obj.text) {
                        text = obj.text.replace(/∑∏/g, '%');
                    }
                }else{
                    text = imUtil.showMessageType(obj.type);
                }
            }

            if (data.type && data.type == 1){
                groupType = '企业群';
            } else if (data.type && data.type == 2){
                groupType = '代理群';
            }else if (data.type && data.type == 3){
                groupType = '业务群';
            }

            if (data.headimg && data.headimg != null && data.headimg != undefined){
                headimg = data.headimg;
            }


            if (data.userId && this.props.kfUserId && this.props.kfUserId == data.userId){
                sessionName = IndustryConstant.Customer_NAME;
            }

            if (dataSource && dataSource.timestamp){
                timestamp = parseInt(dataSource.timestamp);
            }

            if (timestamp) {
                showTime = imUtil.formatDate(timestamp);
            }

            if (dataSource && dataSource.count) {
                messageCount = parseInt(dataSource.count);
            }

        }catch(e){

        }


        return(
            <TouchableOpacity onPress={()=>{this.messagePage({item:data,itemsource:dataSource,messageHistory:this.messageHistory})}}   onLongPress={press.onPress(this.props.longPress,{userId:data.userId})}>
                <View style={[styles.center,{width:'100%',height:Display.w1(72),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(48)}]}>
                        {
                            data.userId && this.props.kfUserId && this.props.kfUserId == data.userId ?
                                <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../../../img/huanxinIM/IMKFICON.png")}></Image>
                                :
                                <ImageCache width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(headimg)} borderRadius={5}/>
                        }
                        <View style={{marginLeft:10,maxWidth:Display.w1(170)}}>
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={[{fontSize:16,color:'#323232'}]} numberOfLines={1}>{sessionName}</TextView>
                                {
                                    data.type && data.type == 1 ?
                                        <View style={[styles.centerView,{marginLeft: 5,borderWidth: 1,borderColor: global_mainColor.mainColor,borderRadius: 7, paddingLeft:4, paddingRight:4, height: Display.w1(14)}]}>
                                            <TextView style={[{fontSize:8,color:global_mainColor.mainColor}]} numberOfLines={1}>{groupType}</TextView>
                                        </View> : null
                                }
                            </View>
                        </View>
                    </View>
                </View>
                <View style={styles.flex}/>
                <View style={[styles.bottom,styles.right,{height:0.5,width:screenW,backgroundColor:'#eeeeee',marginLeft:Display.w1(16)}]}></View>
            </TouchableOpacity>
        );
    }

}

export default SearchSessionItem;
