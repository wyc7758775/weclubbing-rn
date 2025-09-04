
import React from 'react';
import {View, Image, CameraRoll, ScrollView, TouchableOpacity} from 'react-native';
import {captureRef} from 'react-native-view-shot';
import api from "./core/api";
import styles from "./core/styles";
import NavView from './core/NavView';
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import Username from "./Username";
import constant from "./core/constant";
import ButtonSubmit from "./component/ButtonSubmit";
import CircularImage from "./component/CircularImage";
import Toast from "react-native-root-toast";
import PopupWindow from "./component/PopupWindow";

import WeChatShare from "./component/WeChatShare";
import MultiView from "./component/multiview";
import Display from "./core/Display";
import MineQrcodePicture from "./MineQrcodePicture";
import QRCode from 'react-native-qrcode-svg';
import IndustryConstant from "./industry/IndustryConstant";
import util from "./core/util";
import {getBatchId} from "./core/api/commonality";
import PropTypes from "prop-types";

const ROUTER_ARRAY = [
    '企业二维码', '核销二维码'
]
class VerificationQrCode extends NavView {

    static defaultProps = {
        data: null,
    }
    static props = {
        data: PropTypes.any,
    }

    constructor(props) {
        super(props)
        const navParams = this.props.navigation.state.params
        this.data = navParams.data || null
        this.source = navParams.data && navParams.data.bgUrls && navParams.data.bgUrls.length &&  api.toSource(navParams.data.bgUrls[0]) || null
        this.routerKey = navParams.routerKey || '企业二维码'
        this.subText = navParams.subText || `微信或${IndustryConstant.APP_NAME_STRING}App扫一扫进入企业店铺`

        this.saveImage = this.saveImage.bind(this)
        this.shareQRcore = this.shareQRcore.bind(this)
        this.renderView = this.renderView.bind(this)
        this.qrCodePath = null

        this.state = {
            image: null,
            shareShow: false,
            status: "loading",
            QrDataStr: api.d.user ? IndustryConstant.minCode_home + "?" + "user=" + api.d.user.code + "&id=" + api.d.user.merchantCode + "&merchantCode=" + api.d.user.merchantCode +"&key=merchantHome" : IndustryConstant.minCode_home,
        }
    }



    componentDidMount() {
        let QrDataStr = '';
        if (this.routerKey === '企业二维码') {
            if (api.d.user && api.d.user.code && api.d.user.merchantCode) {
                QrDataStr = IndustryConstant.minCode_home + "?" + "user=" + api.d.user.code + "&id=" + api.d.user.merchantCode + "&merchantCode=" + api.d.user.merchantCode + "&key=merchantHome"
                this.setState({status: 'content', QrDataStr: QrDataStr})
            }
            return
        }

        api.wxmlQrcodeMapWithId(api.d.user.id, api.d.user.merchantCode,500,
            'batchId='+data,"pages/tabBar_index/business_detail/business_detail",IndustryConstant.wxMerchantAppId,this.qrCodeSuccess,this.qrCodeError)
    }
    saveImage = () =>{
        util.testStoragePermissions(this.saveImage1);
    }

    saveImage1 = () => {
        captureRef(this.qrView, {
            format: "jpg",
            quality: 0.8,
            result: "tmpfile",
            snapshotContentContainer: false,
        }).then(
            (uri) => {
                this.qrCodePath = uri;
                var promise = CameraRoll.saveToCameraRoll(uri);
                promise.then(function (result) {
                    Toast.show('二维码图片成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                }).catch(function (error) {
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
            }
        ).catch(
            (error) => {
                Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        );
    }

    hideShare = () => {
        this.setState({shareShow: false});
    }

    shareQRcore() {
        captureRef(this.qrView, {
            format: "jpg",
            quality: 0.8,
            result: "tmpfile",
            snapshotContentContainer: false,
        }).then(
            (uri) => {
                this.qrCodePath = uri;
                this.setState({shareShow: true});
            }
        ).catch(
            (error) => {
                Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        )
    }

    titleBarView = () => {
        return <TitleBar leftView={this.getBackView()} titleView={this.routerKey}/>
    }
    qrView = () => {
        const source = this.source || require('./img/logo.png')
        const  QrDataStr = this.state.QrDataStr

        return (
            <View ref={(ref) => {
                this.qrView = ref;
            }} style={[{
                backgroundColor: "#2f3034",
                borderRadius: 8,
                borderWidth: 1,
                borderColor: '#ffffff',
                width: constant.WINDOW.width * 0.85,
                marginTop: Display.w1(30)
            }]}>
                <View style={[styles.middle, styles.center, {
                    marginTop: Display.w1(30),
                    marginBottom: Display.w1(30)
                }]}>
                    <QRCode
                        value={QrDataStr}
                        size={constant.WINDOW.width * 0.6}
                        ecl='H'
                        color='#000000'
                        backgroundColor='#ffffff'/>
                    <Image style={[styles.absolute, {
                        top: constant.WINDOW.width * 0.3 - Display.w1(25),
                        borderRadius: Display.w1(25),
                        width: Display.w1(50),
                        height: Display.w1(50)
                    }]} source={source}/>
                    <TextView
                        style={[styles.fontTitle16, styles.paddingTop10]}>{this.subText}</TextView>
                </View>
            </View>
        )
    }

    buttomView = () => {
        const wxEnable = api.wxEnable()

        const comStyles = {
            flex: 1,
            marginRight: Display.w1(6),
            height: Display.w1(40),
            borderRadius: 8,
            backgroundColor: "#ffffff"
        }
        return (
            <View style={{flexDirection: 'row', margin: Display.w1(16)}}>
                <TouchableOpacity style={[styles.centerView, comStyles]} onPress={this.saveImage}>
                    <TextView style={{color: '#313131', fontSize: 16}}>保存至相册</TextView>
                </TouchableOpacity>
                {
                    wxEnable ?
                        <TouchableOpacity style={[styles.centerView, comStyles]} onPress={this.shareQRcore}>
                            <TextView style={{color: '#ffffff', fontSize: 16}}>分享</TextView>
                        </TouchableOpacity>
                        :
                        null
                }
            </View>
        )
    }

    renderView() {

        return (
            <View style={[styles.container, {backgroundColor: '#2f3034'}]}>
                {this.titleBarView()}
                {this.qrView()}
                {this.buttomView()}
                {
                    this.state.shareShow ?
                        <PopupWindow visible={this.state.shareShow} onClose={this.hideShare}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <WeChatShare isImage={true} title={"二维码"} description={"二维码分享"}
                                             imageUrl={this.qrCodePath} onPress={this.hideShare}/>
                            </View>
                        </PopupWindow> : null
                }
            </View>
        )
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        )
    }

}

export default VerificationQrCode