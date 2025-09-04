/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    AppRegistry,
    Text,
    View,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    FlatList,
    Easing,
    Dimensions,
    RefreshControl
} from "react-native";

import * as Animatable from 'react-native-animatable';
import Toast from "react-native-root-toast";
import LinearGradient from "react-native-linear-gradient";

import NavView from "../core/NavView";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import ButtonText from "../component/ButtonText";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import constant from "../core/constant";
import DatePicker from "../component/DatePicker";
import MultiView from "../component/multiview";
import Divider from "../component/Divider";
import MessageNoticeSet from "./MessageNoticeSet";
import ArrowDown from "../component/ArrowDown";
import ArrowUp from "../component/ArrowUp";
import DropDownMenu from "../component/DropDownMenu";
import PopupWindow from "../component/PopupWindow";
import MessageServiceItem from "./MessageServiceItem";
import MainIMMessageMgr from "./MainIMMessageMgr";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('screen').width;

class MessageService extends NavView {
    constructor(props) {
        super(props);

        //是否取权限消息 参数：0,1
        this.permission = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.permission)
        {
            this.permission = this.props.navigation.state.params.permission;
        }
        this.state = {
            status: "content",
            conditionTypeList:[],       //条件筛选列表(类型)
            conditionRoleList:[],       //条件筛选列表(权限)
            list:[],                      //消息列表
            listMap:{},                    //防止消息重复获取
            typeConditionSelectIndex:-1,        //已选完成的消息分类 index
            typeConditionSelectIndexTemp:-1,    //正在选择的消息分类 index
            roleConditionSelectIndex:-1,
            roleConditionSelectIndexTemp:-1,
            showTimeSelectView:false,
            showManagerView:false,
            showDeleteTipsPopView:false, //删除提示弹框
            showDeleteMsgItemLine:false, //删除消息item
            startSelected:true,
            startTime:null,                 //格式new Date()
            endTime:null,
            curMsgDelId:null,
        }

        this.pageIndex = 0;
        this.pageLimit = 20;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.more = false;

        this.scrollY = 0;
        this.wHeight = constant.WINDOW.height;
        this.selectionHeight = 0;
        this.titleHeight = 0;

        //删除消息操作类型 0:删除item 1:当前屏幕 2:所有
        this.deleteMsgOperationType = 0;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
    };

    componentDidMount() {
        api.messageConditionList(
            (status, resultCode, message, data)=>{
                if (data) {
                    this.setState({conditionTypeList:data.types, conditionRoleList:data.roles});
                }
            },
            (status, resultCode, message, data)=>{
            },
        );
        this.load();
    }

    componentWillUnmount() {
        this.btnMsgAllRead();
    }

    load =()=>{
        if (this.isRefreshing){
            return;
        }
        this.pageIndex = 0;

        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.permission = this.permission;
        if (this.state.typeConditionSelectIndex >= 0 && this.state.conditionTypeList[this.state.typeConditionSelectIndex] && this.state.conditionTypeList[this.state.typeConditionSelectIndex].type) {
            params.types = JSON.stringify([this.state.conditionTypeList[this.state.typeConditionSelectIndex].type]);
        }
        if (this.state.roleConditionSelectIndex >= 0 && this.state.conditionRoleList[this.state.roleConditionSelectIndex] && this.state.conditionRoleList[this.state.roleConditionSelectIndex].role) {
            params.roles = JSON.stringify([this.state.conditionRoleList[this.state.roleConditionSelectIndex].role]);
        }
        if (this.state.startTime) {
            params.startDT = this.state.startTime.getTime();
        }
        if (this.state.endTime) {
            params.endDT = this.state.endTime.getTime()+24*60*60*1000-1;
        }
        // params.timeline = new Date().getTime();
        api.messagePageFilter(params, this.loadSuccess, this.loadError);
        this.setState({status:'loading'});
    }

    loadMore =()=>{
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.permission = this.permission;
        if (this.state.typeConditionSelectIndex >= 0 && this.state.conditionTypeList[this.state.typeConditionSelectIndex] && this.state.conditionTypeList[this.state.typeConditionSelectIndex].type) {
            params.types = JSON.stringify([this.state.conditionTypeList[this.state.typeConditionSelectIndex].type]);
        }
        if (this.state.roleConditionSelectIndex >= 0 && this.state.conditionRoleList[this.state.roleConditionSelectIndex] && this.state.conditionRoleList[this.state.roleConditionSelectIndex].role) {
            params.roles = JSON.stringify([this.state.conditionRoleList[this.state.roleConditionSelectIndex].role]);
        }
        if (this.state.startTime) {
            params.startDT = this.state.startTime.getTime();
        }
        if (this.state.endTime) {
            params.endDT = this.state.endTime.getTime()+24*60*60*1000-1;
        }
        // params.timeline = new Date().getTime();
        api.messagePageFilter(params, this.loadSuccess, this.loadError);
        this.setState({status:'loading'});
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    var listMore = [];
                    // 防止重复获取数据
                    for (var i = 0; i < data.list.length; i++) {
                        var item = data.list[i];
                        if (!this.state.listMap[item.id]) {
                            listMore.push(item);
                        }
                    }
                    list = list.concat(listMore);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            var listMap = {};
            for (var i = 0; i < list.length; i++) {
                var item = list[i];
                listMap[item.id] = true;
            }
            this.setState({list:list, status:'content', listMap:listMap});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        Toast.show('获取消息列表失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    btnScreenMsgAllDel= () => {
        if (this.state.list.length == 0) {
            Toast.show('没有可删除的消息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.deleteMsgOperationType = 1;
        this.setState({showManagerView:false, showDeleteTipsPopView:true});
    }

    btnMsgAllRead = () => {
        // this.setState({status:'loading', showManagerView:false});
        //是否有未读消息
        let msgPermissonUnread = MainIMMessageMgr.getPermissonMessageCount();
        let msgSystemUnread = MainIMMessageMgr.getSystemMessageCount();
        var isUnRead = false;
        if (this.permission == 1 && msgPermissonUnread) {
            isUnRead = true;
        }else if (this.permission == 0 && msgSystemUnread) {
            isUnRead = true;
        }
        if (isUnRead) {
            var params = {};
            params.permission = this.permission;
            let type = this.permission == 1 ? 'permisson' : 'system';
            MainIMMessageMgr.sysMessageReadAll(type);
            api.messagesCenterRead(params,
                ()=>{
                    // let type = this.permission == 1 ? 'permisson' : 'system';
                    // MainIMMessageMgr.sysMessageReadAll(type);
                },
                (status, resultCode, message, data)=>{
                    // this.setState({status:'content'});
                    Toast.show('设置消息已读失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
        }
    }

    btnMsgAllDel = () => {
        this.deleteMsgOperationType = 2;
        this.setState({showManagerView:false, showDeleteTipsPopView:true});
    }

    deleteMsgAll = () => {
        if (this.deleteMsgOperationType == 1) {
            var idsArr = [];
            for (var i = 0; i < this.state.list.length; i++) {
                idsArr.push(this.state.list[i].id);
            }
            var params = {};
            params.ids = JSON.stringify(idsArr);
            api.messagesCenterDelete(params, this.deleteMsgAllSuccess, this.deleteMsgAllError);
            this.setState({status:'loading'});
        }else if (this.deleteMsgOperationType == 2) {
            var params = {};
            api.messagesCenterDelete(params, this.deleteMsgAllSuccess, this.deleteMsgAllError);
            this.setState({status:'loading'});
        }
    }

    deleteMsgAllSuccess =(status, resultCode, message, data)=> {
        // this.load();
        //退出页面设置全部已读后,这里不需要再设置已读
        // if (this.deleteMsgOperationType == 1) {
        //     let type = this.permission == 1 ? 'permisson' : 'system';
        //     var readCount = 0;
        //     for (var i = 0; i < this.state.list.length; i++) {
        //         if (this.state.list[i].isRead == 0) {
        //             readCount++;
        //         }
        //     }
        //     MainIMMessageMgr.sysMessageReadCount(readCount, type);
        // }else if (this.deleteMsgOperationType == 2) {
        //     let type = this.permission == 1 ? 'permisson' : 'system';
        //     MainIMMessageMgr.sysMessageReadAll(type);
        // }

        this.setState({list:[], listMap:{}});
        this.setState({status:'content'});
        Toast.show('删除消息成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    deleteMsgAllError =(status, resultCode, message, data)=> {
        this.setState({status:'content'});
        Toast.show('删除消息失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    deleteMsgItem = () => {
        if (this.state.curMsgDelId) {
            this.setState({status:'loading'});
            var params = {id:this.state.curMsgDelId};
            api.messagesCenterDelete(params,
                (status, resultCode, message, data)=>{
                    Toast.show('删除消息成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    var list = [];
                    var listMap = {};
                    for (var i = 0; i < this.state.list.length; i++) {
                        if (this.state.list[i].id !== this.state.curMsgDelId) {
                            list.push(this.state.list[i]);
                            listMap[this.state.list[i].id] = true;
                        }
                    }
                    this.setState({curMsgDelId:null, list:list, listMap:listMap, status:'content'});
                },
                (status, resultCode, message, data)=>{
                    Toast.show('删除消息失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    this.setState({curMsgDelId:null, status:'content'});
                },
            );
        }
    }

    closePop = (showType) => {
        var bShowManagerView = false;
        var bShowConditionView = false;
        if (showType == 'showManagerView') {
            bShowManagerView = true;
        }else if (showType == 'showConditionView') {
            bShowConditionView = true;
        }
        if (bShowManagerView == this.state.showManagerView && bShowConditionView == this.state.showConditionView) {
            return;
        }
        this.setState({showManagerView:bShowManagerView, showConditionView:bShowConditionView});
    }

    showDropDownMenu = (line) => {
        if (line == 0) {
            this.deleteMsgOperationType = 0;
            this.setState({showDeleteMsgItemLine:false, showDeleteTipsPopView:true});
        }else {
            this.setState({showDeleteMsgItemLine:false});
        }
    }

    deleteMsgItemOnPress = (id) => {
        this.setState({showDeleteMsgItemLine:true, curMsgDelId:id});
    }

    startSelectTime = (d) =>{
        if(this.state.endTime && d.getTime() > this.state.endTime.getTime()){
            this.setState({startTime: this.state.endTime, endTime:d});
        } else {
            this.setState({startTime: d});
        }
    }

    endSelectTime = (d) =>{
        if(this.state.startTime && d.getTime() < this.state.startTime.getTime()){
            this.setState({startTime: d, endTime:this.state.startTime});
        } else {
            this.setState({endTime: d});
        }
    }

    //测量高度
    selectLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.selectionHeight = y+Display.w1(45) +this.titleHeight;
    }

    titleLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.titleHeight = height;
    }
    mainLyout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    makeZoomInTranslation = (translationType, pivotPoint)=> {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }

    //上拉刷新
    _onRefresh(){
        if(this.isRefreshing || this.isLoadMore){
            return;
        }

        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;

        this.scrollY = y;
        this.closePop();
        if(this.isRefreshing || this.isLoadMore || !this.more){
            return;
        }
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    popMine = (mode) =>{
        this.popMainMine(mode)
    }

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View>
                    <MessageServiceItem data={item} popMainMine={this.popMine} onPressDel={this.deleteMsgItemOnPress} onPress={this.closePop}/>
                </View>
            )
        }
    }

    _keyExtractor = (item, index) => {
        return '' + item.id + item.modifiedTime;
    }

    typeConditionSelect = (index) => {
        this.setState({typeConditionSelectIndexTemp:index});
    }

    roleConditionSelect = (index) => {
        this.setState({roleConditionSelectIndexTemp:index});
    }

    conditionBtnView = (text, index, onPressFunc, bSelect, marginRight) => {
        return (
            <TouchableOpacity key={'' + index} onPress={press.onPress(onPressFunc, index)} style={[styles.centerView, {
                borderRadius: Display.w1(14),
                width: Display.w1(72),
                height: Display.w1(28),
                marginRight: marginRight,
                backgroundColor: bSelect ? global_mainColor.mainColorOpacityBg : '#F8F8F8'
            }]}>
                <TextView style={{fontSize:12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>{text}</TextView>
            </TouchableOpacity>
        );
    }

    //筛选的框
    conditionView =()=>{
        var top = this.selectionHeight-this.scrollY;
        if(top<this.titleHeight + Display.w1(44)){
            top = this.titleHeight + Display.w1(44);
        }

        let messageLineArr = [];
        let mArr = [];
        mArr.push(this.conditionBtnView('全部消息', -1, this.typeConditionSelect, this.state.typeConditionSelectIndexTemp == -1, mArr.length < 3 ? Display.w1(16) : 0))
        for (let i = 0; i < this.state.conditionTypeList.length; i++) {
            if (mArr.length == 4) {
                messageLineArr.push(
                    <View style={[styles.line, {marginTop:Display.w1(12), width:'100%'}]} key={''+messageLineArr.length}>
                        {mArr}
                    </View>
                )
                mArr = [];
            }
            mArr.push(this.conditionBtnView(this.state.conditionTypeList[i].typeName, i, this.typeConditionSelect, this.state.typeConditionSelectIndexTemp == i, mArr.length < 3 ? Display.w1(16) : 0))
        }
        if (mArr.length > 0) {
            messageLineArr.push(
                <View style={[styles.line, {marginTop:Display.w1(12), width:'100%'}]} key={''+messageLineArr.length}>
                    {mArr}
                </View>
            )
        }

        let permissionLineArr = [];
        let pArr = [];
        pArr.push(this.conditionBtnView('不限身份', -1, this.roleConditionSelect, this.state.roleConditionSelectIndexTemp == -1, pArr.length < 3 ? Display.w1(16) : 0))
        for (let i = 0; i < this.state.conditionRoleList.length; i++) {
            if (pArr.length == 4) {
                permissionLineArr.push(
                    <View style={[styles.line, {marginTop:Display.w1(12), width:'100%'}]} key={''+permissionLineArr.length}>
                        {pArr}
                    </View>
                )
                pArr = [];
            }
            pArr.push(this.conditionBtnView(this.state.conditionRoleList[i].roleName, i, this.roleConditionSelect, this.state.roleConditionSelectIndexTemp == i, pArr.length < 3 ? Display.w1(16) : 0))
        }
        if (pArr.length > 0) {
            permissionLineArr.push(
                <View style={[styles.line, {marginTop:Display.w1(12), width:'100%'}]} key={''+permissionLineArr.length}>
                    {pArr}
                </View>
            )
        }

        return(
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)} style={[styles.absolute, {top:top}]}>
                <View style={{backgroundColor:"#ffffff", width:screenW, borderBottomLeftRadius:12, borderBottomRightRadius:12, overflow:'hidden'}}>
                    <View style={{paddingLeft:Display.w1(20)}}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>消息分类</TextView>
                        {
                            messageLineArr
                        }
                        <TextView style={{fontSize:12, marginTop:Display.w1(20), color:'#a0a0a0'}}>权限身份</TextView>
                        {
                            permissionLineArr
                        }
                    </View>
                    <View style={{height:Display.w1(24)}}/>
                    <View style={[styles.line,{height:Display.w1(44)}]}>
                        <TouchableOpacity onPress={
                            ()=>{
                                this.setState({showConditionView:false, typeConditionSelectIndex:-1, roleConditionSelectIndex:-1}, this.load);
                            }
                        } style={[styles.centerView,{flex:1, height:'100%'}]}>
                            <TextView style={[styles.fontDeep16]}>重置</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={
                            ()=>{
                                this.setState({
                                    showConditionView:false,
                                    typeConditionSelectIndex:this.state.typeConditionSelectIndexTemp,
                                    roleConditionSelectIndex:this.state.roleConditionSelectIndexTemp,
                                }, this.load)
                            }
                        } style={styles.flex}>
                            <LinearGradient colors={["#31B7F9", global_mainColor.mainColor]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                            style={[styles.centerView,{flex:1, height:'100%'}]}
                            >
                                <TextView style={[styles.fontWhite16]}>完成</TextView>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Animatable.View>
        )
    }

    renderContentView = () => {
        var rightView = <TouchableOpacity style={{marginRight:Display.w1(15)}} onPress={press.onPress(() => {
            this.closePop();
            this.openView('MessageNoticeSet');
        })}>
            <Image style={{width: Display.w1(20), height: Display.w1(20)}} source={require('../img/noticemessege/btnSetting.png')}/>
        </TouchableOpacity>

        var conditionView = this.conditionView();

        var statT =this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD'):'起始日期';
        var endT =this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD'):'结束日期';

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(15)}}/>;

        var deletePopTitle = '';
        var deletePopContent = '';
        if (this.deleteMsgOperationType == 0) {
            deletePopTitle = '删除信息';
            deletePopContent = '此操作无法撤回，是否删除此条消息';
        }else if (this.deleteMsgOperationType == 1) {
            deletePopTitle = '删除当前信息列表';
            deletePopContent = '此操作无法撤回，是否删除当前界面信息列表';
        }else if (this.deleteMsgOperationType == 2) {
            deletePopTitle = '一键删除全部消息';
            deletePopContent = '此操作无法撤回，是否一键删除全部信息';
        }

        let title = '';
        if (this.permission == 0) {
            title = '系统通知';
        }else if (this.permission == 1) {
            title = '权限消息通知';
        }

        return (
            <View onLayout={this.mainLyout} style={[styles.container, {backgroundColor: "#f4f4f4"}]}>
                <View onLayout={this.titleLayout}>
                    <TitleBar leftView={this.getBackView()} titleView={title} rightView={rightView}/>
                </View>
                <View style={[styles.line, styles.middle, {height: Display.w1(44), paddingLeft: Display.w1(20), paddingRight:Display.w1(8), backgroundColor:'#fff'}]}>
                    <TouchableOpacity style={[styles.line, styles.middle]} onPress={
                        () => {
                            if (!this.state.showConditionView) {
                                this.closePop('showConditionView');
                            }
                            this.setState({
                                showConditionView:!this.state.showConditionView,
                                typeConditionSelectIndexTemp:this.state.typeConditionSelectIndex,
                                roleConditionSelectIndexTemp:this.state.roleConditionSelectIndex,
                            });
                        }}
                    >
                        <TextView style={{fontSize: 12, color: '#37424D', marginRight: Display.w1(8), fontWeight:'500'}}>消息筛选</TextView>
                        {
                            !this.state.showConditionView ?
                                <Image style={{width: Display.w1(8), height: Display.w1(8), tintColor:'#D3D3D4'}} source={require('../img/noticemessege/triangle_pulldown.png')}/>
                                :
                                <Image style={{width: Display.w1(8), height: Display.w1(8), tintColor:'#D3D3D4'}} source={require('../img/noticemessege/triangle_pulldown.png')}/>
                        }
                    </TouchableOpacity>
                    <View style={styles.flex}/>
                    <TouchableOpacity style={{padding:Display.w1(12)}} onPress={
                        () => {
                            this.closePop();
                            this.setState({showTimeSelectView:!this.state.showTimeSelectView});
                        }}
                    >
                        <TextView style={{fontSize:12, color:"#808080"}}>{statT} 至 {endT}</TextView>
                    </TouchableOpacity>
                    <View style={{width:1, height:Display.w1(17), backgroundColor:'#E1E1E1'}}/>
                    <TouchableOpacity style={{padding:Display.w1(12)}} onPress={
                        () => {
                            if (!this.state.showManagerView) {
                                this.closePop('showManagerView');
                            }
                            this.setState({showManagerView:!this.state.showManagerView});
                        }
                    }>
                        <TextView style={{fontSize:12, color:'#808080'}}>管理</TextView>
                    </TouchableOpacity>
                </View>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={more}
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                            :
                            null
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
                {/*消息筛选框*/}
                {
                    this.state.showConditionView ?
                        <TouchableOpacity onPress={()=>{
                            this.setState({showConditionView:false});
                        }} style={[styles.absolute,{width:'100%', height:'100%', backgroundColor:'transparent'}]} activeOpacity={1}>
                            {conditionView}
                        </TouchableOpacity> :null
                }
                {/*时间筛选框*/}
                {
                    this.state.showTimeSelectView ?
                        <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#80808060'}]}>
                            <View style={[styles.centerView, {width:Display.w1(330), borderRadius:3, backgroundColor:"#ffffff"}]}>
                                <View style={[styles.centerView, {height:Display.w1(50)}]}>
                                    <TextView style={{fontSize:18, color:"#323232"}}>选择时间</TextView>
                                </View>
                                <View style={{width:Display.w1(260), height:1, backgroundColor:'#eeeeee'}}/>
                                <View style={[styles.line,styles.middle,styles.center,styles.padding8,{width:constant.WINDOW.width}]}>
                                    <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                                        <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:constant.WINDOW.width/3}]}>
                                            <DatePicker initText={statT} touchCallback={()=>{this.setState({startSelected:true})}} time={this.state.startTime} color={this.state.startSelected? global_mainColor.mainColor:'#323232'} fontSize={16} onSelect={this.startSelectTime}/>
                                        </View>
                                        <Divider backgroundColor={this.state.startSelected? global_mainColor.mainColor:'#f4f4f4'}/>
                                    </View>
                                    <TextView>至</TextView>
                                    <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                                        <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:constant.WINDOW.width/3}]}>
                                            <DatePicker initText={endT} touchCallback={()=>{this.setState({startSelected:false})}} time={this.state.endTime} color={this.state.startSelected? '#323232':global_mainColor.mainColor} fontSize={16} onSelect={this.endSelectTime}/>
                                        </View>
                                        <Divider backgroundColor={this.state.startSelected? '#f4f4f4':global_mainColor.mainColor}/>
                                    </View>
                                </View>
                                <View style={{height:1, width:'100%', backgroundColor:'#eeeeee'}}/>
                                <View style={[styles.line, styles.middle, {height:Display.w1(45)}]}>
                                    <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={
                                        () => {
                                            this.setState({showTimeSelectView:false, startTime:null, endTime:null});
                                        }
                                    }>
                                        <TextView style={{fontSize:14, color:"#323232"}}>取消</TextView>
                                    </TouchableOpacity>
                                    <View style={{width:1, height:'100%', backgroundColor:'#eeeeee'}}/>
                                    <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={
                                        () => {
                                            this.setState({showTimeSelectView:false});
                                            this.load();
                                        }
                                    }>
                                        <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                        :null
                }
                {
                    this.state.showManagerView ?
                        <TouchableOpacity onPress={()=>{
                            this.setState({showManagerView:false});
                        }} style={[styles.absolute,{width:'100%', height:'100%'}]} activeOpacity={1}>
                            <View style={{height:this.titleHeight + Display.w1(44), backgroundColor:'transparent'}}/>
                            <View style={{backgroundColor:'#00000030', flex:1}}>
                                <View style={[styles.absolute, {right:Display.w1(14), top:Display.w1(8), width:Display.w1(164), borderRadius:12, backgroundColor:'#FFFFFF'}]}>
                                    <TouchableOpacity style={[styles.centerView, styles.flex, {height:Display.w1(48)}]}
                                                      onPress={press.onPress(this.btnScreenMsgAllDel)}
                                    >
                                        <TextView style={{fontSize:14, color:'#37424D'}}>删除当前界面信息</TextView>
                                    </TouchableOpacity>
                                    <View style={{height:1, backgroundColor:'#EEEEEE', marginHorizontal:Display.w1(23)}}/>
                                    <TouchableOpacity style={[styles.centerView, styles.flex, {height:Display.w1(48)}]}
                                                      onPress={press.onPress(this.btnMsgAllDel)}
                                    >
                                        <TextView style={{fontSize:14, color:'#37424D'}}>一键删除全部消息</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity> :null
                }
                {
                    this.state.showDeleteTipsPopView ?
                        <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#80808060'}]}>
                            <View style={[styles.centerView, {width:Display.w1(330), height:Display.w1(214), borderRadius:3, backgroundColor:"#ffffff"}]}>
                                <View style={[styles.centerView, {height:Display.w1(50)}]}>
                                    <TextView style={{fontSize:18, fontWeight:'500', color:"#323232"}}>{deletePopTitle}</TextView>
                                </View>
                                <View style={{width:Display.w1(260), height:1, backgroundColor:'#eeeeee'}}/>
                                <View style={[styles.centerView, styles.flex]}>
                                    <TextView style={{fontSize:16, color:"#323232", width:Display.w1(260)}}>{deletePopContent}</TextView>
                                </View>
                                <View style={{height:1, width:'100%', backgroundColor:'#eeeeee'}}/>
                                <View style={[styles.line, styles.middle, {height:Display.w1(45)}]}>
                                    <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={
                                        () => {
                                            this.setState({showDeleteTipsPopView:false});
                                        }
                                    }>
                                        <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>取消</TextView>
                                    </TouchableOpacity>
                                    <View style={{width:1, height:'100%', backgroundColor:'#eeeeee'}}/>
                                    <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={
                                        () => {
                                            this.setState({showDeleteTipsPopView:false});
                                            if (this.deleteMsgOperationType == 0) {
                                                this.deleteMsgItem();
                                            }else if (this.deleteMsgOperationType == 1 || this.deleteMsgOperationType == 2) {
                                                this.deleteMsgAll();
                                            }
                                        }
                                    }>
                                        <TextView style={{fontSize:14, color:"#323232"}}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                        :null
                }
                {
                    this.state.showDeleteMsgItemLine ?
                        <PopupWindow visible={this.state.showDeleteMsgItemLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <DropDownMenu callback={this.showDropDownMenu} mText = {["删除信息"]} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    }
}

export default MessageService;

