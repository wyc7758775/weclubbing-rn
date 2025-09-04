/**
 *
 */
import React, {Component} from 'react';
import {View, Image, Platform, TouchableOpacity, Linking, NetInfo, AppState, NativeModules} from 'react-native';
import Display from "../core/Display";
import styles from "../core/styles";
import TextView from "./TextView";
import util from "../core/util";
import constant from "../core/constant";
import api from "../core/api";
import * as OpenNativeModule from "../OpenNativeModule";
import netConnect from "../for_push_server/netConnect";
import imUtil
    from "../message/util/imUtil";
const MessageModules = NativeModules.CalendarManager;
const NetNativeModule = NativeModules.NetNativeModule;

class NetInfoListener extends Component {

    constructor(props) {
        super(props);
        this.state = {
            changeNetworkStatus:0,
        };
        this.huanxinLoginstatus = 0;
    }

    static defaultProps = {
    }

    props : {
    };

    netStatusListener =(status)=>{
        // console.warn('netStatusListener tatus===' + status+'  changeNetworkStatus='+this.state.changeNetworkStatus);
        if(status == 0){
            if(this.state.changeNetworkStatus == 1){
                //this.setState({changeNetworkStatus:0},this.reconnectData);//去掉网络状态断开红色提示
            }
        }else{
            if(this.state.changeNetworkStatus == 0){
                //this.setState({changeNetworkStatus:1});//提示网络断开
            }
        }
    }


    componentDidMount() {
        if (Platform.OS === 'android') {

        }else{
            netConnect.init();
        }

        NetInfo.addEventListener('connectionChange', (networkType) => {
            //console.warn(networkType)
            let type = networkType && networkType.type ? networkType.type:networkType;
            if (type == 'none' || type == 'NONE') {
                if(this.state.changeNetworkStatus == 0){
                    this.setState({changeNetworkStatus:1});//显示网络断开
                }

            }else {
                if(this.state.changeNetworkStatus == 1){
                    this.setState({changeNetworkStatus:0},this.reconnectData);
                }
            }
        })

        //进来检查一次
        NetInfo.isConnected.fetch().done(
            (isConnected) => {
                if (isConnected) {
                    this.setState({changeNetworkStatus:0});
                }else {
                    this.setState({changeNetworkStatus:1});}
            }
        );
        if(Platform.OS === 'android'){

        }else{
            netConnect.addNetStatusListener(this.netStatusListener);
        }

        AppState.addEventListener('change', this._handleAppStateChange2);

    }

    _handleAppStateChange2=(e)=>{
        //console.warn('AppState.currentState ='+AppState.currentState);
        if(AppState.currentState == "background"){

        }else if(AppState.currentState == "active"){
            if(Platform.OS === 'android'){

            }else{
                let status = netConnect.getNetStatus();
                //console.warn('_handleAppStateChange active status='+status)
                if(status < 0 && status != -100 && status != -101){
                    this.setState({changeNetworkStatus:0},this.reconnectData);//不显示网络断开
                    netConnect.reConnect();
                }
            }
        }
    }

    componentWillUnmount() {
        NetInfo.removeEventListener(
            'connectionChange',
            this._handleConnectivityChange
        );

        this.timerHuanxin && clearTimeout(this.timerHuanxin);
        if(Platform.OS === 'android'){

        }else{
            netConnect.removeNetStatusListener(this.netStatusListener);
        }

        AppState.removeEventListener('change', this._handleAppStateChange2);
    }

    _handleConnectivityChange =()=>{

    }

    //
    reconnectData =()=>{
        if(api.d.user && api.d.user.id){
            // 登陆环信
            imUtil.huanxinlogin();
        }
    }

    //打开设置
    openSetting =()=>{
        util.openSetting();
    }
    clickOnTheNetwork  = () => {
        NetInfo.isConnected.fetch().done((isConnected) => {
            if (isConnected) {
                this.setState({changeNetworkStatus:0});
            }else {
                this.setState({changeNetworkStatus:1});
                util.AlertDialog("提示","网络不可用，打开设置请检查网络状态！",this.openSetting);
            }
        })
    }

    render() {
        return (
            <View>
                {
                    this.state.changeNetworkStatus == 1 ?
                        <TouchableOpacity onPress={()=>{this.clickOnTheNetwork()}}>
                            <View style={[styles.line,styles.centerView,{width:'100%',height:Display.w1(36),backgroundColor:'#fadadd'}]}>
                                <Image source={require("../img/huanxinIM/IMFailureprompted.png")} style ={{ width:Display.w1(20),height:Display.w1(20),marginRight:10}}/>
                                <View style={[styles.centerView]}>
                                    <TextView style={[{fontSize:12,color:'#323232'}]} numberOfLines={1}>{'当前网络不可用，请检查你的网络设置'}</TextView>
                                </View>
                            </View>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }

}
export default NetInfoListener;
