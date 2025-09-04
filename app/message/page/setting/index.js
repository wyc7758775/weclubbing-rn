import {
    Alert,
    AlertIOS,
    DeviceEventEmitter,
    Dimensions,
    Image,
    NativeModules,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../core/NavView";
import api from "../../../core/api";
import * as OpenNativeModule from "../../../OpenNativeModule";
import Toast from "react-native-root-toast";
import imUtil from "../../util/imUtil";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import TitleBar from "../../../component/TitleBar";
import {SpringScrollView} from "react-native-spring-scrollview";
import IMGroupHeadList from "../../component/IMGroupHeadList";
import ActionBar from "../../../component/ActionBar";
import constant from "../../../core/constant";
import MySwtich from "../../../component/MySwtich";
import ButtonSubmit from "../../../component/ButtonSubmit";
import MultiView from "../../../component/multiview";
import React from "react";
import IMGroupApply from "../apply";
import imApi from "../../service";
import AlertPopupBox
    from "../../../component/AlertPopupBox";
import GroupPopupWindow
    from "../../component/GroupPopupWindow";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

var MessageModules = NativeModules.CalendarManager;
class IMGroupChatSettings extends NavView {

    constructor(props) {
        super(props);

        this.groupData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }

        this.peopleNumber = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.peopleNumber)
        {
            this.peopleNumber = this.props.navigation.state.params.peopleNumber;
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

        this.checkListArr = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.checkListArr)
        {
            this.checkListArr = this.props.navigation.state.params.checkListArr;
        }

        this.imageArr = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.imageArr)
        {
            this.imageArr = this.props.navigation.state.params.imageArr;
        }
        this.groupMembersList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupMembersList)
        {
            this.groupMembersList = this.props.navigation.state.params.groupMembersList;
        }
        this.refreshMemberList = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.refreshMemberList)
        {
            this.refreshMemberList = this.props.navigation.state.params.refreshMemberList;
        }
        this.lookEachOther = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.lookEachOther)
        {
            this.lookEachOther = this.props.navigation.state.params.lookEachOther;
        }
        this.image = 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        this.state = {
            status:"content",
            switchStatus1:0,
            isOpengroup:0,
            isBan:0,
            showAddGroup:false,
            modifyTheImages:null,
            headimg:this.image,
            groupInfoData:{},
            groupName:'',
            muteList:[],
            groupMembersList:this.groupMembersList,
            selectIndex:0,
            bannedlist:[],
            groupIdArr:[],
            isDefault:0,
            peopleNumber:this.peopleNumber,
            isAdmini:false,
            isAdminiList:[],
            alertData:null,
        };
        this.selectIndex = 0;
        this.alertType = 0;
    }

    componentDidMount() {
        this.groupNameChange = DeviceEventEmitter.addListener('groupNameChange',this.groupNameChangeRefresh);

        if (this.groupData && this.groupData != null && this.groupData != undefined && this.groupData.groupId) {
            this.load();
        }
    }


    componentWillUnmount(){
        this.groupNameChange && this.groupNameChange.remove();
    }

    groupNameChangeRefresh  = () => {
        this.load();
    }

    load  = () => {
        if (this.groupData && this.groupData.groupId) {
            // 群详情
            api.HuanXinImGroupInfo(this.groupData.groupId, this.HuanXinImGroupInfoSuccess, this.HuanXinImGroupMembersError);
            // 群成员
            api.HuanXinImGroupMembers(this.groupData.groupId, this.thereAreGroupMembersSuccess, this.HuanXinImGroupMembersError);
            // 管理员
            imApi.im_group_groupAdmins(this.groupData.groupId,this.groupAdminsSuccess,this.groupAdminsError);
            //获取禁言列表
            api.HuanXinImGroupMuteList(this.groupData.groupId, this.HuanXinImGroupMuteListSuccess, this.HuanXinImGroupMembersError);

            if(Platform.OS === "ios"){
                //获取群屏蔽状态
                MessageModules.getGroupSpecification(this.groupData.groupId)
                    .then(events =>{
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


    HuanXinImGroupInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            this.setState({groupInfoData:data,headimg:data.headimg,selectIndex:data.verify,groupName:data.name});
        }
    }


    thereAreGroupMembersSuccess  = (status, resultCode, message, data) => {
        if (data && this.groupData) {
            if (data.length > 0){
                let arr = [];
                for(let i = 0;i<data.length;i++){
                    if (data[i] != api.d.user.id && data[i] != this.groupData.owner) {
                        arr.push(data[i]);
                    }
                }
                this.setState({groupIdArr:arr});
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

    HuanXinImGroupMuteAddSuccess = (status, resultCode, message, data) => {
        this.setState({isBan:1});
        Toast.show('禁言成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImGroupMuteAddError = (status, resultCode, message, data) => {
        this.setState({isBan:0});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImGroupMuteRemoveSuccess = (status, resultCode, message, data) => {
        this.setState({isBan:0});
        Toast.show('解除禁言成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImGroupMembersError = (status, resultCode, message, data) => {
        this.setState({isBan:1});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    groupAdminsSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            let isAdmini = false;
            let isAdminiUserIdArr = [];
            for(let i = 0; i < data.length; i++){
                if (data[i].userId && api.d.user && api.d.user.id && data[i].userId == api.d.user.id) {
                    isAdmini = true;
                }
                isAdminiUserIdArr.push(data[i].userId);
            }
            this.setState({isAdmini:isAdmini,isAdminiList:isAdminiUserIdArr})
            if (this.state.isBan == 1) {
                if (isAdminiUserIdArr && isAdminiUserIdArr.length > 0){
                    let ids = JSON.stringify(isAdminiUserIdArr);
                    api.HuanXinImGroupMuteRemove(this.groupData.groupId,ids,()=>{
                    }, ()=>{
                    });
                }
            }
        }
    }

    groupAdminsError = (status, resultCode, message, data) => {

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

    // 禁言
    openSpeak = () => {
        // 过滤管理员
        let arr = this.state.groupIdArr.filter(items => {
            if (!this.state.isAdminiList.includes(items)) return items;
        })
        if (arr.length > 0){
            let ids = JSON.stringify(arr);
            api.HuanXinImGroupMuteAdd(this.groupData.groupId,ids,100000000, this.HuanXinImGroupMuteAddSuccess, this.HuanXinImGroupMuteAddError);
        }else {
            Toast.show('无可禁言成员', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.setState({isBan:0});
        }
    }

    GroupMuteListSuccess  = (status, resultCode, message, data) => {
        this.groupMuteRemove(data);
    }

    groupMuteRemove = (arr) => {
        if (arr && arr.length > 0){
            let muteListArr = [];
            for(let i = 0; i<arr.length; i++){
                let mutedata = arr[i];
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

    returnCallback = (callData) => {
        let mjsonStr = callData && callData.jsonName ? callData.jsonName : null;
        let peNumber = callData && callData.peopleNumber ? callData.peopleNumber : 0;
        let lastNumber = this.state.peopleNumber;
        if (callData && callData.type) {
            if (callData.type == 'add') {
                lastNumber = this.state.peopleNumber + peNumber;
            }else if (callData.type == 'remove') {
                lastNumber = this.state.peopleNumber - peNumber;
            }
        }
        if (this.groupData && this.groupData.groupId && this.groupData.type){
            if (this.groupData.type == 3){
                api.HuanXinImGroupMembersList(this.groupData.groupId, (status, resultCode, message, data) => {
                    if(data){
                        let arr = data;
                        api.save('groupId' + this.groupData.groupId, data, (error) => {});
                        api.HuanXinImGroupMembers(this.groupData.groupId,(status, resultCode, message, members) => {
                            this.groupMemberInfoList(arr,members,mjsonStr,lastNumber);
                        });
                    }
                });
            } else {
                api.HuanXinImGroupMembers(this.groupData.groupId,(status, resultCode, message, data) => {
                    // let list = imUtil.getGroupMemberInfoList(this.checkListArr,data);
                    // this.setState({groupMembersList:list,peopleNumber:lastNumber},()=>{
                    //     if (this.refreshMemberList){
                    //         this.refreshMemberList({checkList:this.checkListArr,jsonStr:mjsonStr,peopleNumber:lastNumber});
                    //     }
                    // });
                    imApi.getMultipleGroupsGroupUserPage({index:1,limit:10000,groupId:this.state.groupInfoData.groupId},(newData)=>{
                        if (newData && newData.list && newData.list.length > 0) {
                            let clerkList = this.checkListArr.concat(newData.list);
                            let deteleArr = imUtil.deteleObject(clerkList);
                            this.groupMemberInfoList(deteleArr,data,mjsonStr,lastNumber);
                        }else {
                            this.groupMemberInfoList(this.checkListArr,data,mjsonStr,lastNumber);
                        }
                    },()=>{
                        this.groupMemberInfoList(this.checkListArr,data,mjsonStr,lastNumber);
                    });
                });
            }
        }
    }

    groupMemberInfoList = (checkListArr,userIdList,mjsonStr,lastNumber) => {
        let list = imUtil.getGroupMemberInfoList(checkListArr,userIdList);
        this.setState({groupMembersList:list,peopleNumber:lastNumber},()=>{
            if (this.refreshMemberList){
                this.refreshMemberList({checkList:this.checkListArr,jsonStr:mjsonStr,peopleNumber:lastNumber});
            }
        });
    }

    InvitedToJoin = () => {
        if (this.groupData.type == 1){
            api.HuanXinImMerchantCodeGroupMembers(this.groupData.groupId,this.MerchantData.merchantCode,(status, resultCode, message, data) => {
                // IMChooseaFriend IMSelectInvitedMerchants
                this.openView("IMSelectInvitedMerchants",{
                    pageType:'invitation',
                    groupData:this.groupData,
                    type:'join',
                    checkListArr:this.checkListArr,
                    groupUserArr:data,
                    MerchantData:this.MerchantData,
                    returnCallback:this.returnCallback
                });
            });
        } else {
            // IMCreateAgroupList IMCreatePartnerGroup
            this.openView("IMCreatePartnerGroup",{
                groupData:this.groupData,
                MerchantData:this.MerchantData,
                returnCallback:this.returnCallback
            });
        }
    }

    ImGroupDeleteSuccess  = (data) => {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
        if (this.groupData.type == 1){
            api.HuanXinImGroupApplyRemoves(this.groupData.groupId);
        }
        DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
        Toast.show('解散成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    ImGroupAddmemberError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    gotoNicknameImageCardList  = () => {
        this.openView("IMNicknameImageCardList",{groupData:this.groupData,MerchantData:this.MerchantData});
    }

    alertOnPressSure = () => {
        //api.ImGroupDelete(this.groupData.groupId, this.ImGroupDeleteSuccess, this.ImGroupAddmemberError);
        // 多群暂时隐藏
        imApi.postMultipleGroupsDelede({groupId:this.groupData.groupId}, this.ImGroupDeleteSuccess, this.ImGroupAddmemberError);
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
        // 多群暂时隐藏
        imApi.postMultipleGroupsDelMembers({ids:JSON.stringify([api.d.user.id]),groupId:this.groupData.groupId},(data) => {
            if (this.goBackKey) {
                this.props.navigation.goBack(this.goBackKey);
            }
            DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
        },(status, resultCode, message, data)=>{
        });

        // 退出群聊
        // if(Platform.OS === "ios"){
        //     MessageModules.leaveGroupManager(this.groupData.groupId)
        //         .then(events =>{
        //             if (events == 'successful') {
        //                 // 退出成功，删除会话列表
        //                 MessageModules.DeleteTheSession(this.groupData.groupId)
        //                     .then(events =>{
        //                         if (events == 'successful') {
        //                             if (this.goBackKey) {
        //                                 this.props.navigation.goBack(this.goBackKey);
        //                             }
        //                             DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
        //                         }
        //                     }).catch(error=>{
        //                 });
        //                 Toast.show('退出成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //             }
        //         }).catch(error=>{
        //         Toast.show('退出失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     });
        // }else{
        //     OpenNativeModule.imLeaveGroup(this.groupData.groupId,events=>{
        //         if (events == 'successful') {
        //             // 退出成功，删除会话列表
        //             OpenNativeModule.imDeleteConversation(this.groupData.groupId,events=>{
        //                 if (events == 'successful') {
        //                     if (this.goBackKey) {
        //                         this.props.navigation.goBack(this.goBackKey);
        //                     }
        //                     DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
        //                 }
        //             },err=>{
        //                 if (err == 'fail') {
        //                 }
        //             })
        //             Toast.show('退出成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //         }
        //     },erro=>{
        //         Toast.show('退出失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     });
        // }
    }

    changeGruopNameError = (status, resultCode, message, data) => {
        Toast.show('修改失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    theGroupMembers  = (namePage) => {
        if (this.groupData.type == 1){
            api.HuanXinImMerchantCodeGroupMembers(this.groupData.groupId,this.MerchantData.merchantCode,(status, resultCode, message, data) => {
                this.openView(namePage,{
                    groupData:this.groupData,
                    type:'check',
                    MerchantData:this.MerchantData,
                    checkListArr:this.checkListArr,
                    groupUserArr:data,
                    imageArr:this.imageArr,
                    groupMembersList:this.state.groupMembersList,
                    lookEachOther:this.lookEachOther,
                    returnCallback:this.returnCallback,
                    peopleNumber:this.peopleNumber,
                    isAdmini:this.state.isAdmini
                });
            });
        } else if (this.groupData.type == 3) {
            api.HuanXinImGroupMembers(this.groupData.groupId,(status, resultCode, message, data) => {
                api.load('groupId' + this.groupData.groupId,(error, clerkData) =>{
                    this.openView(namePage,{
                        groupData:this.groupData,
                        type:'check',
                        MerchantData:this.MerchantData,
                        checkListArr:clerkData,
                        groupUserArr:data,
                        imageArr:this.imageArr,
                        groupMembersList:this.state.groupMembersList,
                        returnCallback:this.returnCallback
                    });
                });
            });
        }
    }

    selectAddGroupClick  = (index) => {
        const { groupName } = this.state;
        if (this.state.groupInfoData){
            let gruopData = {
                groupId:this.state.groupInfoData.groupId,
                tags:"未设置",//群标签1
                headimg:this.state.modifyTheImages ? this.state.modifyTheImages : this.state.groupInfoData.headimg,
                maxusers:this.state.groupInfoData.maxusers,
                name:groupName,
                description:this.state.groupInfoData.description,
                pbl:true, //是否公开群
                verify:index
            };
            api.HuanXinImGroupUpdate(gruopData,this.selectIndexSuccess,this.changeGruopNameError);
        }
        this.selectIndex = index;
    }

    selectIndexSuccess = (status, resultCode, message, data) => {
        this.setState({selectIndex:this.selectIndex});
    }

    selectAddGroupView  = () => {
        return (
            <View>
                <TouchableOpacity onPress={()=> {this.selectAddGroupClick(0);}}>
                    <View style={[styles.line,styles.middle,{padding:Display.w1(16)}]}>
                        {
                            this.state.selectIndex == 0 ?
                                <Image source={require('../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                :
                                <Image source={require('../../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                        }
                        <View style={{marginLeft:Display.w1(10)}}>
                            <TextView numberOfLines={1} style={[styles.fontTitle14,{color:'#a0a0a0',marginRight:Display.w1(10)}] }>{'通过名片申请后自动加入'}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={()=> {this.selectAddGroupClick(1);}}>
                    <View style={[styles.line,styles.middle,{padding:Display.w1(16)}]}>
                        {
                            this.state.selectIndex == 1 ?
                                <Image source={require('../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                :
                                <Image source={require('../../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                        }
                        <View style={{marginLeft:Display.w1(10)}}>
                            <TextView numberOfLines={1} style={[styles.fontTitle14,{color:'#a0a0a0',marginRight:Display.w1(10)}] }>{'名片用户需主动加入'}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }


    renderContentView = () => {
        const { groupName,  alertData, showAlert } = this.state;
        // let groupNum = '群聊信息';
        // if (this.state.groupMembersList && this.state.groupMembersList.length > 0){
        //     groupNum = '群聊信息'+'（'+this.state.groupMembersList.length+'人'+')';
        // }
        // let groupNum =  this.state.peopleNumber ? `群聊信息(${this.state.peopleNumber}人)`: '群聊信息'
        let groupNum =  this.state.peopleNumber ? `群聊信息(${this.state.groupMembersList.length}人)`: '群聊信息'
        return (
            <View
                onLayout={this._onLayout}
                style={[styles.container, {backgroundColor: '#f4f4f4'}]}>
                <TitleBar
                    leftView={this.getBackView()}
                    titleView={groupNum}/>
                <SpringScrollView>
                    <IMGroupHeadList groupMembersList={this.state.groupMembersList} groupInfo={this.groupData} callbackCheckMore={this.theGroupMembers} addMembers={this.InvitedToJoin} removeMembers={this.theGroupMembers} type={'set'} lookEachOther={this.lookEachOther} isAdmini={this.state.isAdmini}/>
                    <View style={{marginTop: Display.w1(10)}}></View>
                    <View>
                        {
                            this.groupData.owner == api.d.user.id  || this.state.isAdmini ?
                                <View
                                    style={[styles.center, {
                                        backgroundColor: '#ffffff',
                                        minHeight: Display.w(160)
                                    }]}>
                                    <ActionBar
                                        arrowLabel={groupName}
                                        padding={15}
                                        imageWidth={Display.w(70)}
                                        imageHeight={Display.w(70)}
                                        title="群聊名称"
                                        onPress={() => {
                                            this.openView("MineNickName", {
                                                nickname: groupName,
                                                type: 'group',
                                                groupData: this.state.groupInfoData,
                                                modifyTheImages: this.state.modifyTheImages,
                                                selectIndex: this.state.selectIndex,
                                                modifyTheSccess: (data) => {
                                                    if (data && data.name) {
                                                        this.setState({groupName:data.name})
                                                        if (this.refreshMemberList){
                                                            this.refreshMemberList(data);
                                                        }
                                                    }
                                                }
                                            });
                                        }}/>
                                </View> : null
                        }
                        <View style={{width: constant.WINDOW.width, height: 10, backgroundColor: '#f4f4f4'}}></View>
                        {
                            this.groupData.owner == api.d.user.id && this.groupData && this.groupData.type == 1 ?
                                <View
                                    style={[styles.center, {
                                        backgroundColor: '#ffffff',
                                        minHeight: Display.w(160)
                                    }]}>
                                    <ActionBar
                                        padding={15}
                                        imageWidth={Display.w(70)}
                                        imageHeight={Display.w(70)}
                                        title="管理员"
                                        onPress={() => {
                                            // api.HuanXinImMerchantCodeGroupMembers(this.groupData.groupId,this.MerchantData.merchantCode,(status, resultCode, message, data) => {
                                            //     this.openView("IMAdministratorList",{groupData:this.groupData,type:'join',checkListArr:this.checkListArr,groupUserArr:data,MerchantData:this.MerchantData,returnCallback:this.returnCallback});
                                            // });
                                            this.openView("IMAdministratorList",{groupData:this.groupData,type:'join',checkListArr:this.checkListArr,MerchantData:this.MerchantData,groupMembersList:this.state.groupMembersList,administratorChangeCallback:()=>{
                                                    imApi.im_group_groupAdmins(this.groupData.groupId,this.groupAdminsSuccess,this.groupAdminsError);
                                                }});
                                        }}/>
                                </View> : null
                        }
                        <View style={{width: constant.WINDOW.width, height: 10, backgroundColor: '#f4f4f4'}}></View>
                        {/*{*/}
                        {/*    this.groupData.owner != api.d.user.id && this.groupData.type == 3 ?*/}
                        {/*        <View>*/}
                        {/*            <View*/}
                        {/*                style={{*/}
                        {/*                    width: constant.WINDOW.width,*/}
                        {/*                    height: 0.5,*/}
                        {/*                    backgroundColor: '#eeeeee',*/}
                        {/*                    marginLeft: 16*/}
                        {/*                }}></View>*/}
                        {/*            <View*/}
                        {/*                style={[styles.center, {*/}
                        {/*                    backgroundColor: '#ffffff',*/}
                        {/*                    height: Display.w(160)*/}
                        {/*                }]}>*/}
                        {/*                <ActionPrompt*/}
                        {/*                    padding={15}*/}
                        {/*                    imageWidth={Display.w(70)}*/}
                        {/*                    imageHeight={Display.w(70)}*/}
                        {/*                    title="修改在本群的昵称与头像"*/}
                        {/*                    onPress={() => this.gotoNicknameImageCardList()}/>*/}
                        {/*            </View>*/}
                        {/*        </View> : null*/}
                        {
                            this.state.showAddGroup ?
                                <View>
                                    {this.selectAddGroupView()}
                                </View> : null
                        }
                        <View style={{width: constant.WINDOW.width, height: 0.5, backgroundColor: '#eeeeee', marginLeft: 16}}></View>
                        {
                            this.groupData.owner == api.d.user.id || this.state.isAdmini ?
                                <View
                                    style={[styles.middle, styles.line, styles.padding16, {
                                        width: constant.WINDOW.width,
                                        backgroundColor: '#ffffff'
                                    }]}>
                                    <TextView
                                        style={[{
                                            fontSize: 16,
                                            color: '#323232'
                                        }]}>禁止成员聊天</TextView>
                                    <View
                                        style={styles.flex}></View>
                                    <MySwtich
                                        checkedColor={global_mainColor.mainColor}
                                        unCheckColor={'#f4f4f4'}
                                        borderColor={'#f4f4f4'}
                                        state={this.state.isBan}
                                        onCheckChangeListener={(isCheck) => {
                                            if (isCheck) {
                                                this.openSpeak();
                                            } else {
                                                this.downSpeak();

                                            }
                                        }}
                                    />
                                </View> : null
                        }

                        <View
                            style={{
                                width: constant.WINDOW.width,
                                height: 0.5,
                                backgroundColor: '#eeeeee',
                                marginLeft: 16
                            }}></View>
                        <View
                            style={[styles.middle, styles.line, styles.padding16, {
                                width: constant.WINDOW.width,
                                backgroundColor: '#ffffff'
                            }]}>
                            <TextView
                                style={[{
                                    fontSize: 16,
                                    color: '#323232'
                                }]}>屏蔽群消息</TextView>
                            <View
                                style={styles.flex}></View>
                            <MySwtich
                                checkedColor={global_mainColor.mainColor}
                                unCheckColor={'#f4f4f4'}
                                borderColor={'#f4f4f4'}
                                state={this.state.isOpengroup}
                                onCheckChangeListener={(isCheck) => {
                                    if (isCheck) {
                                        this.gotoblockGroup();
                                    } else {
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
                                <View
                                    style={styles.padding30}>
                                    <ButtonSubmit
                                        backgroundColor={'#ffffff'}
                                        textColor={'#ff0000'}
                                        onPress={this.deleteGroup}
                                        label="解散群聊"/>
                                </View>
                                :
                                <View
                                    style={styles.padding30}>
                                    <ButtonSubmit
                                        backgroundColor={'#ffffff'}
                                        textColor={'#ff0000'}
                                        onPress={this.exitGroup}
                                        label="退出群聊"/>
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
export default IMGroupChatSettings;
