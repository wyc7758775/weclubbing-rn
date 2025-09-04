'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    Platform,
    TouchableOpacity,
    NativeModules,
    FlatList,
    RefreshControl,
    Image,
    Dimensions,
    AlertIOS,
    Alert
} from 'react-native';

import Toast from "react-native-root-toast";
import DatePicker from "../component/DatePicker";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';
import UserView from "../core/UserView";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ButtonSubmit from "../component/ButtonSubmit";
import TextArea from "../component/TextArea";
import ImageEditor from "../component/ImageEditor";
import ShareQrcode from "../ShareQrcode";
import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import DropDownMenu from "../component/DropDownMenu";
import PopupWindow from "../component/PopupWindow";
import constant from "../core/constant";

import ScrollView from "../component/scrollview";
import TextInput from "../component/textinput";
import Display from "../core/Display";
import { SpringScrollView } from "react-native-spring-scrollview";
import * as OpenNativeModule from "../OpenNativeModule";
import ActionPrompt
    from "../component/ActionPrompt";
import MySwtich
    from "../component/MySwtich";
import AgentApplyListItem
    from "../channel/AgentApplyListIten";
import ImageCache
    from "../component/ImageCache";
import ActionBar
    from "../component/ActionBar";
import GroupPopupWindow
    from "../message/component/GroupPopupWindow";
import imApi
    from "../message/service";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

var MessageModules = NativeModules.CalendarManager;
class AgentGroupChatSettings extends NavView {

    constructor(props) {
        super(props);
        this.peopleNumber = this.props.navigation.state.params.peopleNumber
        this.groupData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.MerchantData = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.MerchantData)
        {
            this.MerchantData = this.props.navigation.state.params.MerchantData;
        }

        this.refreshMemberList = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.refreshMemberList)
        {
            this.refreshMemberList = this.props.navigation.state.params.refreshMemberList;
        }

        this.state = {
            status:"content",
            groupInfoData:this.groupData,
            switchStatus1:0,
            isOpengroup:0,
            isBan:0,
            showRemove:false,
            editorText:'编辑',
            userInfoList:[],
            muteList:[],
            bannedlist:[],
            groupIdArr:[],
            isDefault:0,
        };
        this.alertType = 0;
    }

    componentDidMount() {

        if (this.groupData && this.groupData != null && this.groupData != undefined) {
            this.load();
            //获取禁言列表
            api.HuanXinImGroupMuteList(this.groupData.groupId, this.HuanXinImGroupMuteListSuccess, this.HuanXinImGroupMembersError);
            // 修改群昵称监听
            this.groupNameChange = DeviceEventEmitter.addListener('groupNameChange',this.groupNameChangeRefresh);
            if(Platform.OS === "ios"){
                //获取群屏蔽状态
                MessageModules.getGroupSpecification(this.groupData.groupId)
                    .then(events =>{
                        // console.warn(events);
                        if (events == '1') {
                            this.setState({isOpengroup:1});
                        }else {
                            this.setState({isOpengroup:0});
                        }
                    }).catch(error=>{
                });
            }else{
                OpenNativeModule.imGetGroupSpecification(this.groupData.groupId,events=>{
                    if (events == '1') {
                        this.setState({isOpengroup:1});
                    }else {
                        this.setState({isOpengroup:0});
                    }
                },erro=>{});
            }
        }
    }


    componentWillUnmount(){

    }

    groupNameChangeRefresh  = () => {
        api.HuanXinImGroupInfo(this.groupData.groupId, (status, resultCode, message, data) => {
            if (data) {
                this.setState({groupInfoData:data},()=>{
                    if (this.refreshMemberList){
                        this.refreshMemberList({groupName:data.name});
                    }
                });
            }
        });
    }

    load = () => {
        //群成员
        api.HuanXinImGroupMembers(this.groupData.groupId, this.thereAreGroupMembersSuccess, this.HuanXinImGroupMembersError);
    }


    thereAreGroupMembersSuccess  = (status, resultCode, message, data) => {
        if (data) {
            let arr = [];
            for(let i = 0;i<data.length;i++){
                arr.push(data[i]);
            }
            this.setState({groupIdArr:arr});

            if (arr.length > 0) {
                let jsonStr = JSON.stringify(arr);
                api.HuanXinImUserList(jsonStr, this.HuanXinImUserListSuccess, this.HuanXinImGroupMembersError);
            }else {
                this.setState({userInfoList:[]});
            }
        }
    }

    HuanXinImGroupMuteListSuccess  = (status, resultCode, message, data) => {
        if (data){
            let arr = data;
            if (arr.length > 0){
                this.setState({muteList:arr,isBan:1});
            }
        }
    }

    HuanXinImUserListSuccess  = (status, resultCode, message, data) => {
        if (data){
            let arr = data;
            for(let i = 0; i<arr.length; i++){
                arr[i]['selected'] = this.state.showRemove;
            }
            if (this.refreshMemberList){
                this.refreshMemberList(arr);
            }
            this.setState({userInfoList:arr});
        }
    }

    HuanXinImGroupMuteAddSuccess = (status, resultCode, message, data) => {
        this.setState({isBan:1});
        Toast.show('禁言成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImGroupMuteRemoveSuccess = (status, resultCode, message, data) => {
        this.setState({isBan:0});
        Toast.show('解除禁言成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImGroupMembersError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    gotoblockGroup = () => {
        this.btnDel();
    }

    gotounblockGroup = () => {
        if(Platform.OS === "ios"){
            MessageModules.blockGroup(this.groupData.groupId,"down")
                .then(events =>{
                    if (events == 'successful') {
                        this.setState({isOpengroup:0});
                    }
                }).catch(error=>{
            });
        }else{
            OpenNativeModule.imBlockGroup(this.groupData.groupId,"down",event=>{
                if (event == 'successful') {
                    this.setState({isOpengroup:0});
                }
            },erro=>{});
        }
    }

    del = () =>{
        if(Platform.OS === "ios"){
            MessageModules.blockGroup(this.groupData.groupId,"open")
                .then(events =>{
                    // console.warn(events);
                    if (events == 'successful') {
                        this.setState({isOpengroup:1});
                    }
                }).catch(error=>{
            });
        }else{
            OpenNativeModule.imBlockGroup(this.groupData.groupId,"open",event=>{
                if (event == 'successful') {
                    this.setState({isOpengroup:1});
                }
            },erro=>{});
        }
    }

    cancel  = () =>{
        this.setState({isOpengroup:0});
    }

    btnDel = () =>{
        if (Platform.OS === 'ios'){
            AlertIOS.alert('提示', '屏蔽后将不会再收到任何群消息', [
                {
                    text: '取消',
                    onPress:this.cancel
                },
                {
                    text: '确认',
                    onPress:this.del
                },
            ])
        }else{
            Alert.alert('提示','屏蔽后将不会再收到任何群消息',
                [
                    {
                        text:"取消",
                        onPress:this.cancel
                    },
                    {
                        text:"确认",
                        onPress:this.del
                    },
                ]
            );
        }
    }

    groupPopupWindow = () => {
        return (
            <GroupPopupWindow
                ref={(ref) => {
                    this.groupPopupRef = ref
                }}
                onPressSure={() => {
                    // 1=解散，0=退出
                    if (this.alertType == 0) {
                        this.confirmExitGroup();
                    } else {
                        this.alertOnPressSure();
                    }
                }}
            />
        );
    }

    deleteGroup = () => {
        if (this.groupData && this.groupData.groupId) {
            if (this.groupPopupRef) {
                let params = {
                    title: '温馨提示',
                    cancelText: '取消',
                    content: '是否解散群聊',
                    showAlert: true,
                }
                this.alertType = 1;
                this.groupPopupRef.openAlert(params);
            }
        }
    }

    exitGroup = () => {
        if (this.groupData && this.groupData.groupId) {
            if (this.groupPopupRef) {
                let params = {
                    title: '温馨提示',
                    cancelText: '取消',
                    content: '是否退出群聊',
                    showAlert: true,
                }
                this.alertType = 0;
                this.groupPopupRef.openAlert(params);
            }
        }
    }

    confirmExitGroup = () => {
        if (api.d.user && api.d.user.id) {
            imApi.postMultipleGroupsDelMembers({ids:JSON.stringify([api.d.user.id]),groupId:this.groupData.groupId},(data) => {
                if (this.goBackKey) {
                    this.props.navigation.goBack(this.goBackKey);
                }
                DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
            },(status, resultCode, message, data)=>{
            });
        }
    }

    alertOnPressSure = () => {
        //api.ImGroupDelete(this.groupData.groupId, this.ImGroupDeleteSuccess, this.ImGroupAddmemberError);
        // 多群暂时隐藏
        imApi.postMultipleGroupsDelede({groupId:this.groupData.groupId}, this.ImGroupDeleteSuccess, this.ImGroupAddmemberError);
    }

    // exitGroup  = () => {
    //
    //     if (this.groupData && this.groupData.groupId) {
    //         // 退出群聊
    //         if(Platform.OS === "ios"){
    //             MessageModules.leaveGroupManager(this.groupData.groupId)
    //                 .then(events =>{
    //                     if (events == 'successful') {
    //                         // 退出成功，删除会话列表
    //                         MessageModules.DeleteTheSession(this.groupData.groupId)
    //                             .then(events =>{
    //                                 if (events == 'successful') {
    //                                     if (this.goBackKey) {
    //                                         this.props.navigation.goBack(this.goBackKey);
    //                                     }
    //                                     DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
    //                                 }
    //                             }).catch(error=>{
    //                         });
    //                         Toast.show('退出成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    //                     }
    //                 }).catch(error=>{
    //                 Toast.show('退出失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    //             });
    //         }else{
    //             OpenNativeModule.imLeaveGroup(this.groupData.groupId,events=>{
    //                 if (events == 'successful') {
    //                     // 退出成功，删除会话列表
    //                     OpenNativeModule.imDeleteConversation(this.groupData.groupId,events=>{
    //                         if (events == 'successful') {
    //                             if (this.goBackKey) {
    //                                 this.props.navigation.goBack(this.goBackKey);
    //                             }
    //                             DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
    //                         }
    //                     },err=>{
    //                         if (err == 'fail') {
    //                         }
    //                     })
    //                     Toast.show('退出成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    //                 }
    //             },erro=>{
    //                 Toast.show('退出失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    //             });
    //         }
    //     }
    // }

    // 禁言
    openSpeak = () => {
        let ids = JSON.stringify(this.state.groupIdArr);
        api.HuanXinImGroupMuteAdd(this.groupData.groupId,ids,100000000, this.HuanXinImGroupMuteAddSuccess, this.HuanXinImGroupMembersError);
    }

    GroupMuteListSuccess  = (status, resultCode, message, data) => {

        if (data && data.length > 0){

            let muteListArr = [];
            for(let i = 0; i<data.length; i++){
                let mutedata = data[i];
                muteListArr.push(mutedata.user)
            }
            let ids = JSON.stringify(muteListArr);
            api.HuanXinImGroupMuteRemove(this.groupData.groupId,ids,this.HuanXinImGroupMuteRemoveSuccess, this.HuanXinImGroupMembersError);
        }
    }

    // 解除禁言
    downSpeak = () => {
        api.HuanXinImGroupMuteList(this.groupData.groupId, this.GroupMuteListSuccess, this.HuanXinImGroupMembersError);
    }

    InvitedToJoin = () => {
        this.openView("IMChooseaFriend",{groupData:this.groupData,type:'join',MerchantData:this.MerchantData});
    }

    ImGroupDeleteSuccess  = (status, resultCode, message, data) => {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
        DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
        Toast.show('解散成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    ImGroupAddmemberError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    // deleteGroup = () => {
    //     api.ImGroupDelete(this.groupData.groupId, this.ImGroupDeleteSuccess, this.ImGroupAddmemberError);
    // }

    // 回调刷新
    setSelectDoctor = (data) => {
        this.load();
    }

    theAddressAgent = () => {
        this.openView("MerchantsChannelSelectAgency",{type:2,groupData:this.groupData,selectDoctorCallBack:((data)=>{this.setSelectDoctor(data)})});
    }

    RemoveMembers  = (userId) => {
        let userIdArr = [];
        userIdArr.push(userId)
        let ids = JSON.stringify(userIdArr);
        api.ImGroupRemovemembers(this.groupData.groupId,ids, this.ImGroupRemovemembersSuccess, this.ImGroupRemoveMembersError);
    }

    ImGroupRemovemembersSuccess = (status, resultCode, message, data) => {
        if (this.refreshMemberList){
            this.refreshMemberList();
        }
        Toast.show("移除成员成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }

    ImGroupRemoveMembersError = (status, resultCode, message, data) => {
        Toast.show("移除成员失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    getChannelListView = (ListData) => {

        let headimg  = 'https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3730821670,510701542&fm=26&gp=0.jpg';
        var fileArr = [];
        if (ListData.length > 0){
            for (var i = 0; i < ListData.length; i++)  {
                let view =
                    <View key={ListData[i].userId} style={[styles.centerView,{width:constant.WINDOW.width / 4,height:constant.WINDOW.width / 4,backgroundColor:'#ffffff'}]}>
                        {
                            this.groupData.owner == api.d.user.id && ListData[i].selected ?
                                ListData[i].userId == api.d.user.id ? null :
                                <TouchableOpacity style={[styles.centerView, {
                                    width:Display.w1(15),
                                    height:Display.w1(15),
                                    borderRadius:Display.w1(15)/2,
                                    marginLeft: Display.w1(35),
                                    marginTop:ListData[i].selected ? 10 : 0,
                                    zIndex:10,
                                    backgroundColor:'#000000'}]} onPress={press.onPress(this.RemoveMembers,ListData[i].userId)}>
                                    <TextView style={{color:"#ffffff", fontSize:10,marginTop:-2}}>x</TextView>
                                </TouchableOpacity> : null
                        }
                        <View style={[styles.centerView,{zIndex:9,marginTop:ListData[i].selected ? -10 : 0}]}>
                            <ImageCache thumbnailRatio={1.2}
                                        width={Display.w1(40)}
                                        height={Display.w1(40)}
                                        borderRadius={Display.w1(6)}
                                        source={ListData[i].headimg ? api.toSource(ListData[i].headimg) : headimg } />
                            <View style={[styles.centerView,{maxWidth:constant.WINDOW.width / 4 - 20,marginTop: 4}]}>
                                <TextView style={{color:"#323232", fontSize:14}} numberOfLines={1}>{ListData[i].merchantName ? ListData[i].merchantName : ''}</TextView>
                            </View>

                        </View>

                    </View>
                fileArr.push(view);
            }
        }

        if (this.groupData.owner == api.d.user.id) {
            fileArr.push(
                <TouchableOpacity key={'id'+this.groupData.owner} style={[styles.centerView,{
                    width:constant.WINDOW.width / 4,
                    height:constant.WINDOW.width / 4,
                    backgroundColor:'#ffffff',
                    marginTop:0}]} onPress={press.onPress(this.theAddressAgent)}>
                    <Image source={require("../img/huanxinIM/IMAddAgent.png")} style ={{ width:Display.w1(40),height:Display.w1(40)}}/>
                    <TextView style={{color:"#323232", fontSize:14,marginTop: 4}}>邀请代理商</TextView>
                </TouchableOpacity>
            );
        }

        return (
            <View style={[styles.line,{flexWrap:'wrap',backgroundColor:'#ffffff'}]}>
                {
                    fileArr
                }
            </View>
        );
    }

    batchRemove  =()=> {
        let showbutton = !this.state.showRemove;
        this.setState({showRemove: showbutton,editorText:showbutton ? '取消' : '编辑'});
        this.load();
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                {
                    this.state.groupIdArr.length > 0 && this.groupData.owner == api.d.user.id? <TouchableOpacity style={[styles.centerView,{width:Display.w1(40),height:Display.w1(20),marginRight:Display.w1(14)}]} onPress={press.onPress(this.batchRemove)}>
                        <TextView style={[styles.fontTitle14,{color:'#323232'}]}>{this.state.editorText}</TextView>
                    </TouchableOpacity> : null
                }

            </View>
        );
    }


    renderContentView = () => {
        let groupMembership = '群聊设置' + '（' + this.state.userInfoList.length + '人' +'）';
        //let groupMembership =  this.peopleNumber ? `群聊信息(${this.peopleNumber}人)`: '群聊信息'

        return (
            <View onLayout={this._onLayout} style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={groupMembership} rightView={this.rightView()}/>
                <View style={{marginTop:Display.w1(10)}}></View>
                <SpringScrollView>
                    <View>
                        {
                            this.getChannelListView(this.state.userInfoList)
                        }
                        {/*{*/}
                        {/*    this.groupData.owner == api.d.user.id ?*/}
                        {/*        <View>*/}
                        {/*            <View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}
                        {/*            <View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w(160)}]}>*/}
                        {/*                <ActionPrompt  padding ={15} imageWidth ={Display.w(70)} imageHeight ={Display.w(70)}  title="邀请员工加入群聊" onPress={()=>this.InvitedToJoin()} />*/}
                        {/*            </View>*/}
                        {/*        </View> : null*/}
                        {/*}*/}
                        <View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>
                        {
                            this.groupData.owner == api.d.user.id ?
                                <View
                                    style={[styles.center, {
                                        backgroundColor: '#ffffff',
                                        minHeight: Display.w(160)
                                    }]}>
                                    <ActionBar
                                        arrowLabel={this.state.groupInfoData.name}
                                        padding={15}
                                        imageWidth={Display.w(70)}
                                        imageHeight={Display.w(70)}
                                        title="群聊名称"
                                        onPress={() => {
                                            this.openView("MineNickName", {
                                                nickname: this.state.groupInfoData.name,
                                                type: 'group',
                                                groupData: this.state.groupInfoData,
                                                modifyTheImages: this.state.groupInfoData.headimg,
                                                selectIndex: this.state.groupInfoData.verify
                                            });
                                        }}/>
                                </View> : null
                        }
                        <View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>

                        {/*{*/}
                        {/*    this.groupData.owner == api.d.user.id ?*/}
                        {/*        <View style={[styles.middle,styles.line,styles.padding16,{width:constant.WINDOW.width,backgroundColor:'#ffffff'}]}>*/}
                        {/*            <TextView style={[{fontSize:16, color:'#323232'}]}>禁止成员聊天</TextView>*/}
                        {/*            <View style={styles.flex}></View>*/}
                        {/*            <MySwtich*/}
                        {/*                checkedColor={global_mainColor.mainColor}*/}
                        {/*                unCheckColor={'#f4f4f4'}*/}
                        {/*                borderColor={'#f4f4f4'}*/}
                        {/*                state={this.state.isBan}*/}
                        {/*                onCheckChangeListener={(isCheck)=>{*/}
                        {/*                    if (isCheck){*/}
                        {/*                        this.openSpeak();*/}
                        {/*                    }else{*/}
                        {/*                        this.downSpeak();*/}
                        {/*                    }*/}
                        {/*                }}*/}
                        {/*            />*/}
                        {/*        </View> : null*/}
                        {/*}*/}

                        <View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>
                        <View style={[styles.middle,styles.line,styles.padding16,{width:constant.WINDOW.width,backgroundColor:'#ffffff'}]}>
                            <TextView style={[{fontSize:16, color:'#323232'}]}>屏蔽群消息</TextView>
                            <View style={styles.flex}></View>
                            <MySwtich
                                checkedColor={global_mainColor.mainColor}
                                unCheckColor={'#f4f4f4'}
                                borderColor={'#f4f4f4'}
                                state={this.state.isOpengroup}
                                onCheckChangeListener={(isCheck)=>{
                                    if (isCheck){
                                        this.gotoblockGroup();
                                    }else{
                                        this.gotounblockGroup();

                                    }
                                }}
                            />
                        </View>
                        {/*<View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>*/}
                        {/*<View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w(160)}]}>*/}
                        {/*    <ActionPrompt  padding ={15} imageWidth ={Display.w(70)} imageHeight ={Display.w(70)} title="查找聊天记录" onPress={()=>{this.openView("MerchantClerkApplyList",{show:'show'})}} />*/}
                        {/*</View>*/}
                        {/*<View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}
                        {/*<View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w(160)}]}>*/}
                        {/*    <ActionPrompt  padding ={15} imageWidth ={Display.w(70)} imageHeight ={Display.w(70)}  title="清空聊天记录" onPress={()=>this.getMerchantAndShare()} />*/}
                        {/*</View>*/}
                        {/*<View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}

                        {
                            this.groupData.owner == api.d.user.id ?
                                <View style={styles.padding30}>
                                    <ButtonSubmit backgroundColor={'#ffffff'} textColor={'#ff0000'} onPress={this.deleteGroup} label="解散群聊"/>
                                </View>
                                :
                                <View style={styles.padding30}>
                                    <ButtonSubmit backgroundColor={'#ffffff'} textColor={'#ff0000'} onPress={this.exitGroup} label="退出群聊"/>
                                </View>
                        }
                        {this.groupPopupWindow()}
                    </View>
                </SpringScrollView>
            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    // render() {
    //     return (
    //         <UserView  view={this.renderView} />
    //     );
    // }

}


export default AgentGroupChatSettings;
