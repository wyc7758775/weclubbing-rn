'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    Linking,
    AlertIOS, AppState
} from 'react-native';

import Toast from "react-native-root-toast";
import { QRScannerView } from './component/ac-qrcode';

import api from "./core/api";
import NavView from "./core/NavView";
import styles from "./core/styles";

import TitleBar from "./component/TitleBar";
import Camera from "react-native-camera";
import press from './core/press';
import MerchantClerkOccasionJoin from "./card/MerchantClerkOccasionJoin";
import MerchantCardHolderDetails from "./card/MerchantCardHolderDetails";
import * as RequestPermissionAndroid from "./RequestPermissionAndroid";
import util from "./core/util";
import { getParamsByBatchId } from "./core/api/commonality";
import OrderNumberSubmit from "./order/OrderNumberSubmit";

class Scan extends NavView {

    constructor(props) {
        super(props);

        this.orderCode = "";
        this.type = 1;
        if (this.props.navigation.state.params && this.props.navigation.state.params.orderCode) {

            this.type = this.props.navigation.state.params.type;
            this.orderCode = this.props.navigation.state.params.orderCode;
        }

        this.inputType = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.inputType) {
            this.inputType = this.props.navigation.state.params.inputType;
        }

        this.promoterCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.promoterCallback) {
            this.promoterCallback = this.props.navigation.state.params.promoterCallback;
        }

        this.scan = null;
        this.state = {
            flashMode: Camera.constants.TorchMode.off,
            showView:true,
        }
        const { state, navigate } = this.props.navigation;
        //检测相机权限是否开启
        if (Platform.OS === 'android') {
            RequestPermissionAndroid.checkCameraPermissions();
        } else {
            util.iosPermissionsToDetect('Camera', () => {
                this.exitView();
            });
        }
    }
    componentDidMount() {
        this.scan = null;
        this.setState({ flashMode: Camera.constants.TorchMode.on });

        AppState.addEventListener('change', this._handleAppStateChange);
    }

    componentWillUnmount() {
        AppState.removeEventListener('change', this._handleAppStateChange);
    }

    _handleAppStateChange=(e)=>{
        //从外面返回后刷新一次
        if(AppState.currentState == "background"){
        }else if(AppState.currentState == "active"){
            this.setState({ showView:false},()=>{
                this.setState({ showView:true})
            });
        }
    }


    setInviteCode = () => {
        if (api.d.inviteCode && api.d.inviteCode.length > 0) {
            api.personalSetInviteCode(api.d.inviteCode, this.setInviteCodeSuccess, this.setInviteCodeError);
        } else {
            this.scan = null;
        }
    };

    setInviteCodeSuccess = (status, resultCode, message, data) => {
        Toast.show('设置邀请码成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        api.d.inviteCode = null;
        api.profile(this.exitView, this.exitView);
    };

    setInviteCodeError = (status, resultCode, message, data) => {
        this.scan = null;
        Toast.show('设置邀请码错误！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    _renderTitleBar = () => {
        return (null);
    };

    _renderMenu = () => {

        return (null);
    };

    flashLight = () => {
        if (this.state.flashMode === Camera.constants.TorchMode.off || this.state.flashMode === Camera.constants.TorchMode.auto) {
            this.setState({ flashMode: Camera.constants.TorchMode.on });
        } else {
            this.setState({ flashMode: Camera.constants.TorchMode.off });
        }

    }

    barcodeReceived = (e) => {
        try {
            //防止多次调用
            if (this.scan) {
                return;
            }
            var d = e.data;
            console.log(JSON.stringify(d))
            if (d && d.startsWith("http")) {
                let type = util.getUrlType(d);
                //batchId 的话直接拿
                let batchId = d.split("?batchId=")[1];
                if (api.d.user) {
                    //batchId
                    if (batchId) {
                        let params = {};
                        params.id = batchId;
                        getParamsByBatchId(params, (status, resultCode, message, data) => {
                            if (data) {
                                if (type) {
                                    if (type == "merchant") {
                                        if (data.id) {
                                            this.changeView("GuideRealEstate", { code: data.id });
                                            //util.touchRouterWechat(api.d.user.merchantCode,'home',options);
                                        }
                                        return;
                                    } else if (type == "occasion") {
                                        if (data.id) {
                                            this.changeView("MerchantClerkOccasionJoin", { id: data.id });
                                        }
                                        return;
                                    } else if (type == "clerk") {
                                        if (data.workerId) {
                                            this.changeView('WorkCard', { merchantCode: data.merchantCode, clerkId: data.workerId, scan: true, isMind: false });
                                        }
                                        return;
                                    } else if (type == 'promoter') {
                                        if (data.code) {
                                            if (Platform.OS === 'android') {
                                                console.warn(data.code)
                                                this.changeView('MinePromoterApply', { code: data.code, scan: true });
                                            } else {
                                                if (this.promoterCallback) {
                                                    this.promoterCallback({ code: data.code, scan: true });
                                                    this.exitView();
                                                } else {
                                                    this.changeView('MinePromoterApply', { code: data.code, scan: true });
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }, (status, resultCode, message, data) => {

                        })
                    } else {
                        if (type) {
                            if (type == "merchant") {
                                this.changeView("GuideRealEstate", { code: util.getUrlParam(d, "id") });
                                return;
                            } else if (type == "occasion") {
                                var id = util.getUrlParam(d, "id");
                                this.changeView("MerchantClerkOccasionJoin", { id: id });
                                return;
                            } else if (type == "clerk") {
                                var clerkId = util.getUrlParam(d, "workerId");
                                this.changeView('WorkCard', { id: clerkId, scan: true, isMind: false });

                                //this.changeView('MerchantCardHolderDetails',{clerkId:clerkId,scan:true});
                                return;
                            } else if (type == 'promoter') {
                                var code = util.getUrlParam(d, "code");
                                if (Platform.OS === 'android') {
                                    console.warn(code)
                                    this.changeView('MinePromoterApply', { code: code, scan: true });
                                } else {
                                    if (this.promoterCallback) {
                                        this.promoterCallback({ code: code, scan: true });
                                        this.exitView();
                                    } else {
                                        this.changeView('MinePromoterApply', { code: code, scan: true });
                                    }
                                }
                            }
                        }
                    }
                } else {
                    this.changeView("Login");
                    return;
                }
            }else{
                this.scan = JSON.parse(e.data);
                let data = this.scan;
                let orgType = e.type;
                let user = api.d.user;
                let orgdata = e;
                if (data) {
                    if (data.type && data.type == 'agentInvite') {
                        if (user) {
                            if (Platform.OS === 'android') {
                                console.warn(data.code)
                                this.changeView('MinePromoterApply', { code: data.code, scan: true });
                            } else {
                                this.promoterCallback({ code: data.code, scan: true })
                                this.exitView();

                            }
                        } else {
                            this.changeViewAuto('Login');
                        }
                    }
                    else if (data.type && data.type == 'inviteCode') {
                        api.d.inviteCode = data.inviteCode;
                        if (user) {
                            if (user.inviteCode == null || user.inviteCode.trim() == '') {
                                this.setInviteCode();
                            } else {
                                Toast.show('你已经填写过邀请码！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                this.scan = null;
                            }
                        } else {
                            this.changeViewAuto('Login');
                        }
                    } else if (data.type && data.type == 'occasion') {
                        this.changeView("MerchantClerkOccasionJoin", { id: data.code });
                    } else if (orgType == 'org.iso.QRCode' || orgType == "QR_CODE") {
                        if (data.Tyle && data.Tyle == 'QyTylr') {
                            this.changeView("GuideRealEstate", { code: data.code })
                        } else if (data.Tyle && data.Tyle == 'ClerkQrcode') {
                            if (api.d.user) {
                                var params = {};
                                params.userId = data.userId;
                                params.clerkId = data.clerkId;
                                params.merchantCode = data.merchantCode;
                                this.changeView('WorkCard', { id: data.clerkId, scan: true, isMind: false });
                                //this.changeView('MerchantCardHolderDetails',{clerkId:data.clerkId,scan:true});
                                this.scan = null;
                            } else {
                                this.changeView("Login");
                                this.scan = null;
                            }

                        } else {
                            this.changeView("OrderNumberSubmit", { orderCode: this.orderCode, type: this.type, editorData: orgdata })
                        }
                        this.scan = null;
                    } else {
                        Toast.show('无法识别的二维码', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                        this.scan = null;
                        this.exitView();
                    }
                } else {
                    Toast.show('无法识别的二维码', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.scan = null;
                    this.exitView();
                }
            }
        } catch (e) {
            Toast.show('无法识别的二维码', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            this.scan = null;
            this.exitView();
        }
    };

    render() {
        let flashM = this.state.flashMode;
        let rightView = null;
        if (this.inputType == 0) {
            rightView = this.getPressView("手动输入", () => { this.openView("OrderNumberSubmit", { orderCode: this.orderCode, type: this.type, go_back_key: this.props.navigation.state.key }); });
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="扫一扫" rightView={rightView} />
                <View style={[styles.flex, styles.line, styles.center, styles.middle]}>
                    {
                        this.state.showView ?
                            <QRScannerView
                                hintText="扫一扫用户二维码、邀请码、券码等"
                                onScanResultReceived={this.barcodeReceived}
                                renderTopBarView={this._renderTitleBar}
                                renderBottomMenuView={this._renderMenu}
                                flashMode={flashM} />:null
                    }

                </View>
                <View style={[styles.absolute, { bottom: 0, right: 0, left: 0 }]}>
                    <View style={[{ flexDirection: 'row', flex: 1, backgroundColor: '#00000030' }]}>
                        {/*<View style={[styles.middle,styles.center,{paddingTop:10,paddingBottom:10,flex:1,backgroundColor:'#00000080'}]}>*/}
                        {/*<TouchableOpacity activeOpacity={0.4} onPress={press.onPress(this.photoImg)}>*/}
                        {/*<Image source={require("./img/mine/qrcode/photoImg.png")} style={{width:61, height:80}}/>*/}
                        {/*</TouchableOpacity>*/}
                        {/*</View>*/}
                        <View style={[styles.middle, styles.center, { paddingTop: 10, paddingBottom: 10, flex: 1, backgroundColor: '#00000080' }]}>
                            <TouchableOpacity activeOpacity={0.4} onPress={press.onPress(this.flashLight)}>
                                <Image source={require("./img/mine/qrcode/flashLight.png")} style={{ width: 61, height: 80 }} />
                            </TouchableOpacity>
                        </View>
                        {/* <View style={[styles.middle,styles.center,{paddingTop:10,paddingBottom:10,flex:1,backgroundColor:'#00000080'}]}>
                            <TouchableOpacity  activeOpacity={0.4} onPress={press.onLogin(this.qrCode)}>
                                <Image source={require("./img/mine/qrcode/qrCode.png")} style={{width:61, height:79}}/>
                            </TouchableOpacity>
                        </View> */}
                    </View>
                </View>


            </View>
        );
    }

}

export default Scan;
