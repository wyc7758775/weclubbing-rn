/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import Toast from "react-native-root-toast";
import {
    TextInput,
    AppRegistry,
    Text,
    View,
    Platform,
    StyleSheet,
    ScrollView,
    Image,
    Linking,
    DeviceEventEmitter,
    TouchableOpacity,
    NativeModules,
    FlatList, RefreshControl,
    AppState,
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import press from "../core/press";
import TextView from "../component/TextView";
import Display from "../core/Display";
import api from "../core/api";
import TitleBar from "../component/TitleBar";
import MySwtich from "../component/MySwtich"
import ArrowRight from "../component/ArrowRight";
import MultiView from "../component/multiview";
import IndustryConstant from "../industry/IndustryConstant";
import util from "../core/util";

//消息类型对应的icon图片资源
const msgTypeIconSourceMap = {
    'msg.type.order':require('../img/noticemessege/order.png'),
    'msg.type.logistics':require('../img/noticemessege/logistics.png'),
    'msg.type.checkin':require('../img/noticemessege/checkin.png'),
    'msg.type.product':require('../img/noticemessege/product.png'),
    'msg.type.clerk':require('../img/noticemessege/clerk.png'),
    'msg.type.event':require('../img/noticemessege/event.png'),
    'msg.type.store':require('../img/noticemessege/store.png'),
    'msg.type.productagent':require('../img/noticemessege/agent.png'),
    'msg.type.other':require('../img/noticemessege/other.png'),
};

class MessageNoticeSet extends NavView {

    constructor(props) {
        super(props);
        this.state={
            status:"content",
            msgTypeList:[],
            bSystemMsgOpen:true,
            switchSoundTips:api.d.bSoundTipsMessage,
            switchShakeTips:api.d.bShakeTipsMessage,
            switchOrderMessage:0,
            switchExpressMessage:0,
            switchMerchantEnterMessage:0,
            switchMerchantProductMessage:0,
            switchBusinessCardMessage:0,
            switchProductSourceMessage:0,
        }

        //请求是否开启推送通知
        this.getSystemNoticeStatus();
    }

    static defaultProps = {
    };

    props: {
    };

    componentDidMount() {
        this.listenerSysMsgStatus = DeviceEventEmitter.addListener('SystemMsgStatusReturn',(status)=>{
            if (status == 'true') {
                this.setState({bSystemMsgOpen:true});
            }else if (status == 'false') {
                this.setState({bSystemMsgOpen:false});
            }
        });
        this.load();
        AppState.addEventListener('change', this._handleAppStateChange);
    }

    componentWillUnmount() {
        this.listenerSysMsgStatus.remove();
        AppState.removeEventListener('change', this._handleAppStateChange);
    }

    _handleAppStateChange=(e)=>{
        //从外面返回后刷新一次
        if(AppState.currentState == "background"){
        }else if(AppState.currentState == "active"){
            this.getSystemNoticeStatus();
        }
    }

    //请求是否开启推送通知
    getSystemNoticeStatus = () => {
        if (Platform.OS === 'ios') {
        }else if (Platform.OS === 'android') {
            NativeModules.NotificationsUtilsModule.NativeMethod('getNotification', "");
        }
    }

    openSystemMsgSet =()=> {
        if (Platform.OS === 'ios') {
            Linking.openURL('app-settings:') .catch(err => console.log('error', err))
        }else {
            NativeModules.OpenSettings.openMsgSettings(data => {
            })
        }
    }

    load = () => {
        this.setState({status:"loading"});
        var params={};
        api.messageTypeList(params,
            (status, resultCode, message, data)=>{
                this.setState({status:"content", msgTypeList:data});
            },
            (status, resultCode, message, data)=>{
                this.setState({status:"content"});
                Toast.show('获取消息类型失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            },
        );
        util.updateMsgSetting();
    }

    setMessageReceive = (type, magStatus, item) => {
        var oldMsgStatus = item.status;
        item.status = magStatus;
        this.setState({status:"loading"});
        var params = {type:type, status:magStatus};
        api.messageTypeStatusSet(params,
            (status, resultCode, message, data)=>{
                item.status = magStatus;
                let text = magStatus == 0 ? '关闭' : '打开';
                Toast.show(text + '成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.setState({status:"content"});
                util.updateMsgSetting();
            },
            (status, resultCode, message, data)=>{
                item.status = oldMsgStatus;
                let text = magStatus == 0 ? '关闭' : '打开';
                Toast.show(text + '失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.setState({status:"content"});
            });
    }

    renderContentView = () => {
        var msgTypeArr = [];
        for (var i = 0; i < this.state.msgTypeList.length; i++) {
            let item = this.state.msgTypeList[i];
            var source = require('../img/noticemessege/other.png');
            if (msgTypeIconSourceMap[item.type]) {
                source = msgTypeIconSourceMap[item.type];
            }
            msgTypeArr.push(
                <View key={i}>
                    <View style={[styles.line, styles.middle, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        {/*<Image style={{width:Display.w1(20), height:Display.w1(20)}} source={source}/>*/}
                        <TextView style={{marginLeft:Display.w1(10), fontSize:16, color:"#323232"}}>{item.typeName}</TextView>
                        <View style={styles.flex}/>
                        <MySwtich state={item.status}
                                  onCheckChangeListener={(isCheck)=>{
                                      if (isCheck){
                                          this.setMessageReceive(item.type, 1, item);
                                      }else{
                                          this.setMessageReceive(item.type, 0, item);
                                      }
                                  }}
                        />
                    </View>
                    <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:'#eeeeee'}}/>
                </View>
            )
        }

        return(
            <View style={[styles.flex, {backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} titleView="系统通知"/>
                <ScrollView>
                    {
                        Platform.OS === 'android' ?
                            <View>
                                <View style={[styles.line, styles.middle, {backgroundColor: "#f4f4f4", height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:12, color:"#a0a0a0"}}>推送消息</TextView>
                                </View>
                                <TouchableOpacity style={[styles.line, styles.middle, {backgroundColor: "#fff", height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                                  onPress={press.onPress(this.openSystemMsgSet)}
                                >
                                    <TextView style={{fontSize:16, fontWeight:'500', color:"#323232"}}>接受推送通知</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:12, color:"#a0a0a0", marginRight:Display.w1(5)}}>{this.state.bSystemMsgOpen ? '已开启' : '已关闭 去开启'}</TextView>
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#a0a0a0'}/>
                                </TouchableOpacity>
                                <View style={[styles.line, styles.middle, {backgroundColor: "#f4f4f4", height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:12, color:"#a0a0a0"}}>系统通知被关闭，你将不会接受到来自{IndustryConstant.APP_NAME_STRING}的消息通知，如需开启，请去【设置】-【通知】 - {IndustryConstant.APP_NAME_STRING}开启“允许通知”</TextView>
                                </View>
                            </View>:null
                    }
                    {/*<View style={{backgroundColor: "#fff"}}>*/}
                        {/*<View style={[styles.line, styles.middle, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>*/}
                            {/*<TextView style={{fontSize:16, color:"#323232"}}>铃声提醒</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<MySwtich state={this.state.switchSoundTips}*/}
                                {/*onCheckChangeListener={(isCheck)=>{*/}
                                    {/*if (isCheck){*/}
                                        {/*api.save('bSoundTipsMessage', 1, (error, data)=>{*/}
                                            {/*if (error) {*/}
                                                {/*this.setState({switchSoundTips:1});*/}
                                            {/*}else {*/}
                                                {/*this.setState({switchSoundTips:0});*/}
                                            {/*}*/}
                                        {/*});*/}
                                    {/*}else{*/}
                                        {/*api.save('bSoundTipsMessage', 0, (error, data)=>{*/}
                                            {/*if (error) {*/}
                                                {/*this.setState({switchSoundTips:0});*/}
                                            {/*}else {*/}
                                                {/*this.setState({switchSoundTips:1});*/}
                                            {/*}*/}
                                        {/*});*/}
                                    {/*}*/}
                                {/*}}*/}
                            {/*/>*/}
                        {/*</View>*/}
                        {/*<View style={{marginLeft:Display.w1(15), height:1, backgroundColor:'#eeeeee'}}/>*/}
                        {/*<View style={[styles.line, styles.middle, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>*/}
                            {/*<TextView style={{fontSize:16, color:"#323232"}}>震动提醒</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<MySwtich state={this.state.switchShakeTips}*/}
                                      {/*onCheckChangeListener={(isCheck)=>{*/}
                                          {/*if (isCheck){*/}
                                              {/*api.save('bShakeTipsMessage', 1, (error, data)=>{*/}
                                                  {/*if (error) {*/}
                                                      {/*this.setState({switchShakeTips:1});*/}
                                                  {/*}else {*/}
                                                      {/*this.setState({switchShakeTips:0});*/}
                                                  {/*}*/}
                                              {/*});*/}
                                          {/*}else{*/}
                                              {/*api.save('bShakeTipsMessage', 0, (error, data)=>{*/}
                                                  {/*if (error) {*/}
                                                      {/*this.setState({switchShakeTips:0});*/}
                                                  {/*}else {*/}
                                                      {/*this.setState({switchShakeTips:1});*/}
                                                  {/*}*/}
                                              {/*});*/}
                                          {/*}*/}
                                      {/*}}*/}
                            {/*/>*/}
                        {/*</View>*/}
                    {/*</View>*/}
                    <View style={[styles.line, styles.middle, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:12, color:"#a0a0a0"}}>接受的消息类型</TextView>
                    </View>
                    <View style={{backgroundColor: "#fff"}}>
                        {
                            msgTypeArr
                        }
                    </View>
                </ScrollView>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}
export default MessageNoticeSet;

