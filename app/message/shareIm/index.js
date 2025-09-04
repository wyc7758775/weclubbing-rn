import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Keyboard,
    Platform,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../core/NavView";
import styles from "../../core/styles";
import * as Display from "../../core/Display";
import TextView from "../../component/TextView";
import TitleBar from "../../component/TitleBar";
import MultiView from "../../component/multiview";
import React from "react";
import ScrollView from "../../component/scrollview";
import press from "../../core/press";
import api from "../../core/api";
import IndustryConstant from "../../industry/IndustryConstant";
import imUtil from "../../message/util/imUtil";
import PopupWindow from "../../component/PopupWindow";
import ShareImView from "./view/ShareImView";
import ShareImItem from "./view/ShareImItem";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const dismissKeyboard = require('dismissKeyboard');
export default class shareIm extends NavView {

    constructor(props) {
        super(props)
        this.shareData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.shareData = this.props.navigation.state.params.data;
        }
        this.state = {
            status:'content',
            list:[],
            showView:false,
            keyBoardHeight:0
        }
        this.sessionData = null;
    }

    componentWillMount() {
        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow.bind(this));
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide.bind(this));
    }

    componentDidMount() {
        this.loadSessionList();
    }

    componentWillUnmount() {
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
    }

    _keyboardDidShow(e) {
        if(e && e.endCoordinates.screenY && e.endCoordinates.screenY >0){
            let h = screenH - e.endCoordinates.screenY;
            this.setState({
                keyBoardHeight: h,
            });
        }
    }

    _keyboardDidHide() {
        this.setState({
            keyBoardHeight: 0,
        });
    }

    HuanXinImUserListSuccess  = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            let arr = [];
            for(let i = 0; i<data.length;i++){
                let gdata = data[i];
                if (gdata != null && gdata != undefined && gdata.id == null) {
                    if (gdata.groupId) {
                        gdata['userId'] = gdata.groupId;
                        gdata['nickname'] = gdata.name;
                    }
                    arr.push(gdata)
                }
            }
            this.setState({list:arr,status:"content"});
        }
    }

    HuanXinImUserListError  = (status, resultCode, message, data) => {
        this.setState({status:"content"});
    }

    HuanXinImUserGetCSIDSuccess  = (status, resultCode, message, data)=>{
        if(data && data.newId){
            this.setState({kfUserId:data.newId});
        }
    }

    HuanXinImUserGetCSIDError  = (status, resultCode, message, data)=>{
        //console.warn(message,data);
    }

    loadSessionList = () => {
        api.HuanXinImUserGetCSID(this.HuanXinImUserGetCSIDSuccess, this.HuanXinImUserGetCSIDError);
        try {
            imUtil.getTheSessionList((sessionList)=>{
                if (sessionList.length > 0){
                    let userIdArr = [];
                    let dguserIdArr = [];
                    let dataSource = sessionList;
                    for (let i = 0; i < dataSource.length; i++)  {
                        let data = dataSource[i];
                        userIdArr.push(data.userId);
                        let parameter = {};
                        parameter.id = data.userId;
                        if (data.type == 0){
                            parameter.type = 0;
                        } else if (data.type == 1){
                            parameter.type = 1;
                        }
                        dguserIdArr.push(parameter);
                    }
                    this.setState({userIdArr:userIdArr}, () =>{
                        if (dguserIdArr.length > 0){
                            let jsonStr = JSON.stringify(dguserIdArr);
                            api.HuanXinImMsgChatlist(jsonStr, this.HuanXinImUserListSuccess, this.HuanXinImUserListError);
                        }
                    });
                } else {
                    this.setState({list:[],status:"content"});
                }
            });
        }catch (e) {

        }
    }

    // 长按触发
    showView = (data) => {
        if (data){
            this.sessionData = data;
            this.setState({showView:true});
        }
    }

    kfShowView = () => {
        api.HuanXinImUserInfo(this.state.kfUserId, (status, resultCode, message, data) => {
            if (data){
                this.sessionData = data;
                this.sessionData['merchantName'] = '掌创客服';
                this.setState({showView:true});
            }
        });
    }

    gotoGroupChat = () => {
        this.openView("groupList",{shareData:this.shareData,goBackKey:this.props.navigation.state.key});
    }

    cancelShow = () => {
        this.setState({showView:false});
    }

    clickOnSend = (shareText) => {
        // itemsource.type 区分单聊或群聊
        if(this.sessionData){
            this.shareData['shareTextMessage'] = shareText;
            this.setState({showView:false});
            if (this.sessionData.type == null) {
                if (this.sessionData.userId == this.state.kfUserId) {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "IMSingleChatPage",
                        options: {
                            data:this.sessionData,
                            shareData:this.shareData,
                            kfName:IndustryConstant.Customer_NAME,
                            goBackKey:this.props.navigation.state.key,
                        }
                    });
                }else {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "IMSingleChatPage",
                        options: {
                            data:this.sessionData,
                            shareData:this.shareData,
                            goBackKey:this.props.navigation.state.key,
                        }
                    });
                }
            }else if (this.sessionData.type) {
                let userDate = this.sessionData;
                api.load('groupId' + userDate.groupId,(error, clerkData) =>{
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "IMGroupChatPage",
                        options: {
                            data:userDate,
                            checkListArr:clerkData,
                            shareData:this.shareData,
                            goBackKey:this.props.navigation.state.key,
                        }
                    });
                });
            }
        }
    }

    headerOutsideView = () => {
        return(
            <View style={styles.container}>
                <TouchableOpacity key={'l'} onPress={press.onPress(this.gotoGroupChat)}>
                    <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(36),height:Display.w1(36)}} source={require("../../img/huanxinIM/IMGroupChatIcon.png")}></Image>
                        <View style={{marginLeft:10,width:Display.w1(160)}}>
                            <TextView style={[{fontSize:16,color:'#323232',marginTop:Display.w1(3)}]} numberOfLines={1}>群聊</TextView>
                            <TextView style={[{fontSize:14,color:'#a0a0a0',marginTop:10}]} numberOfLines={1}>{'我的群聊'}</TextView>
                        </View>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[styles.bottom,styles.right,{height:0.5,width:screenW,backgroundColor:'#eeeeee',marginLeft:Display.w1(16)}]}></View>
                </TouchableOpacity>
                <View style={{width:"100%",height:Display.w1(10),backgroundColor:'#f4f4f4'}}></View>
            </View>

        );
    }


    getSessionList = (sessionList) => {

        let fileArr = [];
        let kfView = <TouchableOpacity key={'g'} onPress={press.onPress(this.kfShowView)}>
            <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                <Image style={{width:Display.w1(36),height:Display.w1(36)}} source={require("../../img/huanxinIM/IMKFICON.png")}></Image>
                <View style={{marginLeft:10,width:Display.w1(160)}}>
                    <TextView style={[{fontSize:16,color:'#323232',marginTop:Display.w1(3)}]} numberOfLines={1}>{IndustryConstant.Customer_NAME}</TextView>
                </View>
            </View>
            <View style={styles.flex}/>
            <View style={[styles.bottom,styles.right,{height:0.5,width:screenW,backgroundColor:'#eeeeee',marginLeft:Display.w1(16)}]}></View>
        </TouchableOpacity>

        if (sessionList.length == 0){
            fileArr.push(kfView);
        }else if (sessionList.length > 0){
            let thereAre = false;
            for (let i = 0; i < sessionList.length; i++)  {
                if (sessionList[i].userId && this.state.kfUserId == sessionList[i].userId) {
                    thereAre = true;
                }
            }
            if (thereAre == false) {
                fileArr.push(kfView);
            }
        }

        if (sessionList.length > 0){
            let newDataArr = [];
            // 客服置顶
            for (let i = 0; i < sessionList.length; i++)  {
                let data = sessionList[i];
                if (data && data.userId && data.userId == this.state.kfUserId) {
                    newDataArr.unshift(data);
                }else {
                    newDataArr.push(data);
                }
            }

            for (let i = 0; i < newDataArr.length; i++)  {
                let data = newDataArr[i];
                fileArr.push(
                    <ShareImItem key={'shareIm'+i} data={data} showView={this.showView}/>
                );
            }
        }
        fileArr.push(<View key={'f'} style={[{height:15,width:screenW,backgroundColor:'#ffffff'}]}></View>);
        return (
            <View style={styles.container}>
                {
                    fileArr
                }
            </View>
        );
    }

    sessionListView = () => {
        return(
            <View style={[styles.container,styles.absolute,{width:'100%',height:'100%',backgroundColor:'#fff'}]}>
                <View style={[styles.container]}>
                    <ScrollView style={[styles.container,{backgroundColor:'#ffffff'}]}>
                        {
                            this.headerOutsideView()
                        }
                        {
                            this.getSessionList(this.state.list)
                        }
                    </ScrollView>
                </View>
                <PopupWindow visible={this.state.showView} mOpacity={1}
                             backgroundColor={"rgba(43,43,43,0.88)"} onClose={()=>{
                                 if (this.state.keyBoardHeight > 0){
                                     dismissKeyboard();
                                 } else {
                                     //this.setState({showView: false})
                                 }
                             }}>
                    <ShareImView data={this.sessionData} contentData={this.shareData} cancelShow={this.cancelShow} clickOnSend={this.clickOnSend} keyBoardHeight={this.state.keyBoardHeight}/>
                </PopupWindow>
            </View>

        );

    }

    renderContentView = () => {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'选择一个聊天'}/>
                <View style={[styles.container]}>
                    {this.sessionListView()}
                </View>
            </View>
        );
    };

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../img/empty/fensiEmpty.png")}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
