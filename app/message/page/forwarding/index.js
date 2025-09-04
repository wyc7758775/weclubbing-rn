import Display
    from "../../../core/Display";
import constant
    from "../../../core/constant";
import NavView
    from "../../../core/NavView";
import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    PanResponder,
    TouchableOpacity,
    View
} from "react-native";
import api from "../../../core/api";
import MerchantTypePermission from "../../../core/util/MerchantTypePermission";
import CheckinConstant from "../../../merchantCheckin/CheckinConstant";
import util from "../../../core/util";
import operaFile from "../../../huanxinim/operaFile";
import Toast from "react-native-root-toast";
import styles from "../../../core/styles";
import ImageCache from "../../../component/ImageCache";
import TextView from "../../../component/TextView";
import press from "../../../core/press";
import MerchantTypeConstant from "../../../core/util/MerchantTypeConstant";
import ActionAdd from "../../../component/ActionAdd";
import SearchBar from "../../../search/SearchBar";
import TitleBar from "../../../component/TitleBar";
import NomalEmpty from "../../../empty/NomalEmpty";
import {Header} from "react-navigation";
import MultiView from "../../../component/multiview";
import React from "react";
import ForwardingGroupItem from "./view/ForwardingGroupItem";
import imUtil from "../../util/imUtil";
import ForwardShowView from "./component/ForwardShowView";
import PopupWindow from "../../../component/PopupWindow";
import imTextUtil from "../../util/imTextUtil";
import imApi from "../../service";
import GroupMemberScreening from "../invitation/component/GroupMemberScreening";
import TextInput from "../../../component/textinput";
import InviteGroupMembersItem from "../invitation/view/InviteGroupMembersItem";
import Loading from "../../../component/multiview/Loading";

const ROWHEIGHT = Display.w1(80);
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const dismissKeyboard = require('dismissKeyboard');
const PACK_ARRAO = require('../../../img/huanxinIM/triangle_pack.png')
const PULL_ARRAO = require('../../../img/huanxinIM/triangle_pull_down.png')
export default class IMForwardingGroupList extends NavView {
    constructor(props) {
        super(props);

        this.groupData = null;
        this.currentSessionId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
            this.currentSessionId = this.groupData.userId ? this.groupData.userId : this.groupData.groupId ? this.groupData.groupId : null;
        }

        this.messageData = null;
        this.backupGroupId = null;
        let popupData = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.messageData)
        {
            this.messageData = this.props.navigation.state.params.messageData;
            if (this.messageData && this.messageData.groupId) {
                this.backupGroupId = this.messageData.groupId;
            }
            popupData = imTextUtil.forwardingContent(this.messageData);
        }
        this.ownGroupMessagesCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.ownGroupMessagesCallback)
        {
            this.ownGroupMessagesCallback = this.props.navigation.state.params.ownGroupMessagesCallback;
        }

        this.itemHeight = constant.WINDOW.width/12 +64;
        this.state = {
            letters: [],
            scrollIndex: [],
            searchCity: null,
            groupsList: [],
            showLettersBg: false,
            status: 'content',
            cunrrentIndex: -1,
            loadIndex: 26,
            showAdd: false,
            showIndex: false,
            canCreateProxy: false,
            editor: false,
            editorText: '多选',
            editorColor: '#ffffff',
            selectEditMap: [],
            keyBoardHeight: 0,
            showPopup: false,
            sessionList: [],
            popupData: popupData,
            isAdmini: false,
            isOwner: false,
            branchGroupList:[],
            switchBranchGroup: false,
            showScreening:false,
            screeningText:'所有群',
            searchkey:'',
            groupType:0,
            downLoading:false
        };

        this.imageArr = [];
        this.count = 0;
        this.currentIndex = -1;
        this.cuType = 'all';
        this.slectedCount = 0;
        this.sendType = true;
    }

    componentWillMount(){
        this.load();
        this.loadAdmins();
    }
    componentDidMount(){

    }

    componentWillUnmount(){
        this.timer && clearInterval(this.timer);
    }

    load =()=>{
        if (api.d.user && api.d.user.id) {
            this.setState({status:'loading'});
            // 所有群
            let params = {};
            params.userId = api.d.user.id;
            if (this.state.searchkey != '') {
                params.keyword = this.state.searchkey;
            }
            if (this.state.groupType != 0 && this.state.groupType != 4) {
                params.type = this.state.groupType;
            }
            if (this.state.groupType == 4) {
                params.groupId = this.groupData.groupId;
            }
            api.huanXinImForwardGroupJoinedgroups(params,this.GroupJoinedgroupsSuccess, this.GroupJoinedgroupsError);
        }
    }

    GroupJoinedgroupsSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0){
            let selectEditMap = [];
            let tempArr = [];
            let newArr = [];
            data.forEach((item, index) => {
                if (item && item.mCode && item.mName) {
                    if (tempArr.indexOf(item.mCode) === -1) {
                        newArr.push({
                            merchantCode: item.mCode,
                            merchantName: item.mName,
                            list: [item]
                        });
                        tempArr.push(item.mCode);
                    } else {
                        newArr[tempArr.indexOf(item.mCode)].list.push(item);
                    }
                }
            });
            let groupsArr = [];
            if (newArr.length > 0) {
                newArr.forEach((item, index) => {
                    if (item && item.merchantName) {
                        groupsArr.push({sessionName:item.merchantName})
                        if (item.list && item.list.length > 0) {
                            item.list.forEach((k, index) => {
                                selectEditMap[k.id] = false;
                                groupsArr.push(k)
                            });

                        }
                    }
                });
            }
            this.setState({groupsList: groupsArr, selectEditMap: selectEditMap, showAdd: false, status: 'content'});
        }else {
            this.setState({status:'content',groupsList:[]});
        }
    };

    GroupJoinedgroupsError = (status, resultCode, message, data) => {
        this.setState({status:'content',groupsList:[]});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    loadAdmins = () => {
        if (this.groupData && this.groupData.groupId) {
            imApi.im_group_groupAdmins(this.groupData.groupId,this.groupAdminsSuccess,this.groupAdminsError);
        }
    };

    groupAdminsSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            let isAdmini = false;
            for(let i = 0; i < data.length; i++){
                if (data[i].userId && api.d.user && api.d.user.id && data[i].userId == api.d.user.id) {
                    isAdmini = true;
                }
            }
            this.setState({isAdmini:isAdmini})
        }
    }

    groupAdminsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"})
    }

    setSelectDoctor =(name)=>{
        if (name) {
            this.load();
        }
        DeviceEventEmitter.emit('MessageCallbackRefresh',null);
    }

    openSelectAll =()=> {
        //是否已全选
        let slectedAll = true;
        for(let i in this.state.selectEditMap) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }
        }

        for(let i in this.state.selectEditMap) {
            if (slectedAll) {
                this.state.selectEditMap[i] = false;
            }else {
                this.state.selectEditMap[i] = true;
            }
        }
        this.setState({allSelected: slectedAll});
    }

    // _renderListRow=(data)=> {
    //     let item = data.item;
    //     let index = data.index;
    //     let slected = this.state.selectEditMap[item.id];
    //     return (
    //         <ForwardingGroupItem
    //             key={this.cuType + item.id}
    //             data={item}
    //             editor={this.state.editor}
    //             selected={slected}
    //             onPress={this.selectedGroup}
    //         />
    //     );
    // }

    _renderListRow=(data)=> {
        let item = data.item;
        let slected = false;
        if (item.id) {
            slected = this.state.selectEditMap[item.id];
        }
        if(item.sessionName){
            return (
                <View style={[styles.center, {
                    paddingLeft: 10,
                    width: constant.WINDOW.width,
                    height:Display.w1(27),
                    backgroundColor: '#f6f6f6'}]}>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={{fontSize:12,color: styles.nomalFontColor.color}}>{item.sessionName}</TextView>
                    </View>
                </View>
            );
        }else if(item.id){
            return (
                <ForwardingGroupItem
                    key={this.cuType + item.id}
                    data={item}
                    editor={this.state.editor}
                    selected={slected}
                    onPress={this.selectedGroup}
                />
            );
        }
    }

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [ROWHEIGHT, 0, this.itemHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    _keyExtractor = (item, index) => ("item"+index);

    // 选中
    selectedGroup=(data)=> {
        if (this.state.editor){
            if (this.slectedCount >= 9 && this.state.selectEditMap[data.id] == false) {
                Toast.show('最多只能选择9个群组', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (this.state.selectEditMap[data.id] !== undefined) {
                this.state.selectEditMap[data.id] = !this.state.selectEditMap[data.id];
                if (this.state.selectEditMap[data.id]) {
                    this.slectedCount = this.slectedCount + 1;
                } else {
                    this.slectedCount = this.slectedCount - 1;
                }
                this.setState({refresh:true});
            }
        } else {
            let sessionArr = [data];
            this.setState({sessionList: sessionArr, showPopup: true})
        }
    }

    // 完成
    completeSelected = () =>{
        let sessionArr = [];
        for(let i = 0;i<this.state.groupsList.length;i++){
            let datasou = this.state.groupsList[i];
            let id = this.state.groupsList[i].id;
            if (this.state.selectEditMap[id] && datasou.id) {
                sessionArr.push(datasou);
            }
        }
        if (sessionArr.length > 0) {
            this.setState({sessionList: sessionArr, showPopup: true})
        }else {
            Toast.show('请选择至少一个群聊', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    // 确认发送
    sureSend = () =>{
        // const { sessionList } = this.state;
        // if (sessionList.length > 0 && this.messageData){
        //     this.setState({downLoading:true,showPopup:false});
        //     sessionList.map((item,index)=>{
        //         if (item){
        //             this.sendaMessageEvent(item);
        //         }
        //     });
        //     if(this.state.downLoading){
        //         /// 假设没有回调
        //         this.timer && clearTimeout(this.timer);
        //         this.timer = setTimeout(()=>{
        //             this.setState({downLoading:false});
        //             for(let i in this.state.selectEditMap) {
        //                 this.state.selectEditMap[i] = false;
        //             }
        //             this.exitView();
        //             this.timer && clearTimeout(this.timer);
        //         },15000);
        //     }
        // }
        const { sessionList } = this.state;
        if (sessionList.length > 0){
            this.setState({downLoading:true,showPopup:false});
            let callbackCount = 0;
            this.timer = setInterval(()=>{
                if(this.sendType){
                    this.sendType = false;
                    let item = sessionList[callbackCount];
                    this.sendaMessageEvent(item);
                    if (callbackCount == sessionList.length) {
                        this.timer && clearInterval(this.timer);
                        this.setState({downLoading:false});
                        for(let i in this.state.selectEditMap) {
                            this.state.selectEditMap[i] = false;
                        }
                        Toast.show('转发成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        this.exitView();
                    }
                    callbackCount = callbackCount + 1;
                }
            },500);
        }
    }

    sendaMessageEvent = (item) =>{
        let timestamp = new Date().getTime();
        let currentTime = imUtil.getCurrentDate();
        let messageBody = {};
        for (let key in this.messageData){//遍历键值对
            messageBody[key + ''] = this.messageData[key];
        }
        try{
            if (messageBody) {
                messageBody.timestamp = timestamp;
                messageBody.sendTime = currentTime;
                messageBody.from = api.d.user && api.d.user.id ? api.d.user.id : '';
                if (item.groupId){
                    messageBody.groupId = item.groupId;
                }
                if (item.name) {
                    messageBody.groupName = item.name;
                }
                if (item.headimg) {
                    messageBody.headimg = item.headimg;
                }
                messageBody.userName = '';
                let jsonStr = JSON.stringify(messageBody);
                let sessionId = item.groupId ? item.groupId : '';
                imUtil.sendaMessage(jsonStr,sessionId,1,(msgData)=>{
                    if (msgData) {
                        if (this.currentSessionId && sessionId == this.currentSessionId) {
                            if (this.ownGroupMessagesCallback) {
                                this.ownGroupMessagesCallback({text:jsonStr});
                            }
                        }
                    }else {
                        this.timer && clearInterval(this.timer);
                        Toast.show('转发失败', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        this.setState({downLoading:false});
                    }
                    this.sendType = true;
                    // this.timer && clearTimeout(this.timer);
                    // this.timer = setTimeout(()=>{
                    //     this.setState({downLoading:false});
                    //     for(let i in this.state.selectEditMap) {
                    //         this.state.selectEditMap[i] = false;
                    //     }
                    //     Toast.show('转发成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    //     this.exitView();
                    //     this.timer && clearTimeout(this.timer);
                    // },2000);
                })
            }
        }catch(e){
        }
    }

    // 编辑按钮
    editorButton = () =>{
        return(
            <TouchableOpacity style={[styles.centerView, styles.line, {width: Display.w1(62), height: Display.w1(27), backgroundColor: this.state.editorColor, marginRight: 5, borderRadius: 4}]} onPress={()=> {
                if (this.state.editor) {
                    this.setState({
                        editor: false,
                        editorText:'多选',
                        editorColor:'#ffffff',
                    },()=>{
                        this.completeSelected();
                    });
                } else {
                    this.setState({
                        editor: true,
                        editorText:'完成',
                        editorColor:global_mainColor.mainColor,
                    });
                }
            }}>
                <TextView style={[styles.fontTitle16,{color:this.state.editor ? '#ffffff' : '#323232'}]}>{this.state.editorText}</TextView>
                {
                    this.state.editor ?
                        <TextView style={[{fontSize:util.displayFontSizeLock(16), color:'#ffffff'}]}>({this.slectedCount})</TextView> : null
                }
            </TouchableOpacity>
        )
    }

    search = (txt) =>{
        if (txt && txt != null && txt != ''){
            this.setState({searchkey:txt},()=>{
                this.load();
            });
        } else {
            this.setState({searchkey:''},()=>{
                this.load();
            });
        }
    }

    searchTextInput = () => {
        return(
            <View style={[styles.editLine, styles.centerView,{width:constant.WINDOW.width,height:Display.w1(44),backgroundColor:'#fff'}]}>
                <View style={[styles.editLine,styles.centerView, styles.flex, {height:Display.w1(32),borderRadius:16, backgroundColor:'#F8F8F8', paddingHorizontal:Display.w1(12),marginLeft:10}]}>
                    <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#858C96'}} source={require('../../../img/icon/search.png')}/>
                    {/*<TextView style={{fontSize:11, color:'#fff', marginLeft:Display.w1(5)}}>搜索企业</TextView>*/}
                    <TextInput
                        onChangeText={(content) => {
                            if (content != '') {
                                this.setState({searchkey:content});
                            } else {
                                this.setState({searchkey:''},()=>{
                                    this.pageIndex = 0;
                                    this.pageLimit = 10;
                                    this.load();
                                });
                            }
                        }}
                        placeholder={'搜索关键字'}
                        placeholderTextColor={'#bfc0c0'}
                        underlineColor="transparent"
                        value={this.state.searchkey}
                        returnKeyType='search'
                        onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                        style={[styles.flex,{fontSize:12, color:'#27292B', marginLeft:Display.w1(5), marginRight:Display.w1(5), height:Display.w1(40)}]}/>
                </View>
                <View style={[styles.centerView,{backgroundColor:'#ffffff'}]}>
                    <TouchableOpacity style={[styles.line,styles.middle,{width:Display.w1(100),height:Display.w1(44),right:12}]} onPress={press.onPress(this.closePop)}>
                        <View style={styles.flex}/>
                        <TextView style={[{fontSize:14,color:'#37424D'}]}>{this.state.screeningText}</TextView>
                        <View style={{marginLeft: Display.w1(8)}}>
                            <Image
                                style={{width:Display.w1(12),height:Display.w1(7)}}
                                source={this.state.showScreening ? PACK_ARRAO : PULL_ARRAO}
                            />
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    closePop = () => {
        this.setState({showScreening:!this.state.showScreening});
    }

    classSelectedBtn = (data) => {
        this.setState({condition:data.type,showScreening:false,screeningText:data.title,groupType:data.id},()=>{
            this.load();
        });
    }

    renderView = () => {
        const { isAdmini } = this.state;
        let isOwner = false;
        if (this.groupData.owner && api.d.user && api.d.user.id && this.groupData.owner == api.d.user.id) {
            isOwner = true
        }
        let arr = [
            {id:0,type:'current',title:'所有群'},
            {id:1,type:'never',title:'企业群'},
            {id:2,type:'current',title:'代理群'},
            {id:3,type:'current',title:'合伙人群'},
        ]
        if (api.d.user && api.d.user.merchantType === 'mainStore' && this.groupData && this.groupData.type == 1) {
            arr.push({id:4,type:'current',title:'总分店群'})
        }
        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'转发消息'} rightView={this.state.groupsList.length > 0 ? this.editorButton() : null}/>
                {
                    this.searchTextInput()
                }
                <FlatList
                    ref={listView => this._listView = listView}
                    renderItem={this._renderListRow}
                    initialNumToRender={40}
                    data={this.state.groupsList}
                    // getItemLayout={this._getItemLayout}
                    style={{backgroundColor: '#FFFFFF'}}
                    keyExtractor={this._keyExtractor}
                    removeClippedSubviews={false}
                    windowSize={200}
                    ListEmptyComponent={
                        <View style={[ {flex: 1,
                            flexDirection: 'column'}]}
                        >
                            {
                                this.state.groupsList.length == 0 && this.state.status == 'content' ?
                                    <NomalEmpty noticeString={"抱歉，没有找到哦～"}/> : null
                            }
                        </View>
                    }
                />
                <PopupWindow visible={this.state.showPopup}
                             mOpacity={1}
                             backgroundColor={"rgba(43,43,43,0.88)"}
                             onClose={()=>{
                                 if (this.state.keyBoardHeight > 0){
                                     dismissKeyboard();
                                 } else {
                                     //this.setState({showView: false})
                                 }
                             }}>
                    <ForwardShowView sessionList={this.state.sessionList} popupData={this.state.popupData} cancelShow={()=>{this.setState({showPopup: false})}} clickOnSend={this.sureSend}/>
                </PopupWindow>
                {
                    this.state.showScreening ?
                        <GroupMemberScreening
                            arr={arr}
                            wrapHeight={350}
                            closePop={this.closePop}
                            selectedBtn={this.classSelectedBtn}
                        /> : null
                }
                {
                    this.state.downLoading ?
                        <View style={{backgroundColor: "transparent",
                            position: 'absolute',
                            zIndex:2,
                            justifyContent: 'center',
                            alignItems: 'center',
                            top:0, bottom:0, left:0, right:0}}>
                            <Loading key="content_loading"
                                     borderRadius={5}
                                     width={Display.w1(150)}
                                     height={Display.w1(150)}
                                     indicatorColor={'#000000'}
                                     containerBgColor={'#000000'}
                                     loadingHint={'发送中,请稍候...'}
                            />
                        </View> : null
                }
            </View>
        )
    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        );

    }
}
