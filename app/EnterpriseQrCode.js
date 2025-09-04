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
import {getBatchId, getMerchantWxMinCode} from "./core/api/commonality";
import PropTypes from "prop-types";
import uri from "react-native-fetch-blob/utils/uri";

class EnterpriseQrCode extends NavView {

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
        this.source = navParams.data && navParams.data.bgUrls && navParams.data.bgUrls.length && api.toSource(navParams.data.bgUrls[0]) || null
        this.routerKey = navParams.routerKey || '企业二维码'
        this.subText = navParams.subText || `微信扫一扫进入企业店铺`

        this.saveImage = this.saveImage.bind(this)
        this.shareQRcore = this.shareQRcore.bind(this)
        this.renderView = this.renderView.bind(this)
        this.qrCodePath = null

        this.heXiaoQr = null

        this.state = {
            image: null,
            shareShow: false,
            status: "loading",
            QrDataStr: api.d.user ? IndustryConstant.minCode_home + "?" + "user=" + api.d.user.code + "&id=" + api.d.user.merchantCode + "&merchantCode=" + api.d.user.merchantCode + "&key=merchantHome" : IndustryConstant.minCode_home,
        }
    }


    componentDidMount() {
        let QrDataStr = '';
        // if (this.routerKey === '企业二维码') {
        //     if (api.d.user && api.d.user.code && api.d.user.merchantCode) {
        //         QrDataStr = IndustryConstant.minCode_home + "?" + "user=" + api.d.user.code + "&id=" + api.d.user.merchantCode + "&merchantCode=" + api.d.user.merchantCode + "&key=merchantHome"
        //         this.setState({status: 'content', QrDataStr: QrDataStr})
        //     }
        //     return
        // }

        if(api.d.user && api.d.user.merchantCode){
            let wxParams = {};
            wxParams.key = "merchantCode";
            wxParams.value = api.d.user.merchantCode;
            wxParams.type = 'wxml';
            getMerchantWxMinCode(wxParams,(status, resultCode, message, data)=>{
                if(data && data.appId){
                    let id = data.appId;
                    let sameSubjectPaths = JSON.parse(data.json);
                    if(this.routerKey === '企业二维码'){
                        if(sameSubjectPaths && sameSubjectPaths.home){
                            this.getWxmlMerchantQr(id,sameSubjectPaths.home)
                        }else{
                            this.getWxmlMerchantQr(IndustryConstant.wxMinAppIdZCRS)
                        }
                    }else{
                        if(sameSubjectPaths && sameSubjectPaths.waitVerification){
                            this.getWxmlQr(id,sameSubjectPaths.waitVerification);
                        }else{
                            this.getWxmlQr(IndustryConstant.wxMerchantAppId);
                        }

                    }

                }else{
                    if(this.routerKey === '企业二维码'){
                        this.getWxmlMerchantQr(IndustryConstant.wxMinAppIdZCRS)
                    }else{
                        this.getWxmlQr(IndustryConstant.wxMerchantAppId);
                    }
                    //this.getWxmlQr(IndustryConstant.wxMerchantAppId);
                }
            },(status, resultCode, message, data)=>{
                if(this.routerKey === '企业二维码'){
                    this.getWxmlMerchantQr(IndustryConstant.wxMinAppIdZCRS)
                }else{
                    this.getWxmlQr(IndustryConstant.wxMerchantAppId);
                }
            });
        }else{
            if(this.routerKey === '企业二维码'){
                this.getWxmlMerchantQr(IndustryConstant.wxMinAppIdZCRS)
            }else{
                this.getWxmlQr(IndustryConstant.wxMerchantAppId);
            }
        }
    }

    //获取核销小程序码
    getWxmlQr = (id,path) => {

        // //全部改用2.0了
        // let params = {};
        // params.merchantCode = api.d.user.merchantCode;
        // params.batchShare = util.getBatchShare({userId:api.d.user.id});
        // params.key = 'waitVerification';
        // getBatchId(params,(status, resultCode, message, data)=>{
        //     if(data){
        //         console.log(data)
        //         api.wxmlQrcodeMapWithId(api.d.user.id, api.d.user.merchantCode, 600 ,
        //             'batchId='+data, "pages/transfer/index",id , (status, resultCode, message, data) => {
        //                 this.setState({
        //                     status: 'content',
        //                     QrDataStr: data
        //                 })
        //             }, (status, resultCode, message, data) => {
        //                 this.setState({status: 'content'})
        //             })
        //     }
        // },(status, resultCode, message, data)=>{
        // })

        // //独立小程序核销用2.0代码，其他是企业版
        if(id != IndustryConstant.wxMerchantAppId){
            let params = {};
            params.merchantCode = api.d.user.merchantCode;
            params.batchShare = util.getBatchShare({userId:api.d.user.id});
            params.key = 'waitVerification';
            console.log(api.d.user.merchantCode);
            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    console.log(data)
                    api.wxmlQrcodeMapWithId(api.d.user.id, api.d.user.merchantCode, 600 ,
                        'batchId='+data, path ? path : "pages/transfer/index",id , (status, resultCode, message, data) => {
                            this.setState({
                                status: 'content',
                                QrDataStr: data
                            })
                        }, (status, resultCode, message, data) => {
                            this.setState({status: 'content'})
                        })
                }
            },(status, resultCode, message, data)=>{
            })
        }else{
            api.wxmlQrcodeMapWithId(api.d.user.id, api.d.user.merchantCode, 600 ,
                api.d.user.merchantCode, "expandPackage/pages/waitVerification/waitVerification",id , (status, resultCode, message, data) => {
                    this.setState({
                        status: 'content',
                        QrDataStr: data
                    })
                }, (status, resultCode, message, data) => {
                    this.setState({status: 'content'})
                })
        }
    }

    //企业换成小程序码
    getWxmlMerchantQr = (id,path) =>{
        let params = {};
        params.merchantCode = api.d.user.merchantCode;
        params.batchShare = util.getBatchShare({userId:api.d.user.id});
        if(id != IndustryConstant.wxMinAppIdZCRS){
            params.key = 'index';
        }else{
            params.key = 'merchantHome';
        }
        getBatchId(params,(status, resultCode, message, data)=>{
            if(data){
                api.wxmlQrcodeMapWithId(api.d.user.id, api.d.user.merchantCode, 600 ,
                    'batchId='+data, path ? path : "pages/transfer/index",id , (status, resultCode, message, data) => {
                        this.setState({
                            status: 'content',
                            QrDataStr: data
                        })
                    }, (status, resultCode, message, data) => {
                        this.setState({status: 'content'})
                    })
            }
        },(status, resultCode, message, data)=>{
        })
    }

    saveImage = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }

    saveImageCheck=()=> {
        const currentQrView = this.routerKey === '企业二维码'? this.qrView: this.heXiaoQr
        captureRef(currentQrView, {
            format: "jpg",
            quality: 0.8,
            result: "tmpfile",
            snapshotContentContainer: false,
        }).then(
            (uri) => {
                this.qrCodePath = uri;
                var promise = CameraRoll.saveToCameraRoll(uri)
                promise.then(function (result) {
                    Toast.show('二维码图片成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM})
                }).catch(function (error) {
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                })
            }
        ).catch(
            (error) => {
                Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            }
        )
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
    qrRenderView = () => {
        const source = this.source || require('./img/logo.png')

        return (
            <View style={[styles.middle, styles.center, {marginTop: Display.w1(30), backgroundColor: '#2f3034'}]}>
                <View ref={(ref) => {
                    this.qrView = ref;
                }} style={[{
                    backgroundColor: "#ffffff",
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: '#ffffff',
                    width: constant.WINDOW.width * 0.85,
                }]}>
                    <View style={[styles.middle, styles.center, {
                        marginTop: Display.w1(30),
                        marginBottom: Display.w1(30)
                    }]}>
                        {this.QRCodeView()}
                        {/*{*/}
                        {/*    this.routerKey === '订单核销码'? null: <Image style={[styles.absolute, {*/}
                        {/*        top: constant.WINDOW.width * 0.3 - Display.w1(25),*/}
                        {/*        borderRadius: Display.w1(25),*/}
                        {/*        width: Display.w1(50),*/}
                        {/*        height: Display.w1(50)*/}
                        {/*    }]} source={source}/>*/}
                        {/*}*/}
                        <TextView
                            style={[styles.fontTitle16, styles.paddingTop10]}>{this.subText}</TextView>
                    </View>
                </View>
            </View>
        )
    }

    QRCodeView = () => {
        const {QrDataStr} = this.state
        const size = constant.WINDOW.width * 0.6
        // if (this.routerKey === '企业二维码') {
        //     return (
        //         <QRCode
        //             value={QrDataStr}
        //             size={size}
        //             ecl='H'
        //             color='#000000'
        //             backgroundColor='#ffffff'/>
        //     )
        // }
        // else if (this.routerKey === '订单核销码') {
        //     return (
        //         <Image ref={(ref) => {
        //             this.heXiaoQr = ref
        //         }}   style={{width: size, height: size}} source={{uri: QrDataStr}}/>
        //     )
        // }

        return (
            <Image ref={(ref) => {
                this.heXiaoQr = ref
            }}   style={{width: size, height: size}} source={{uri: QrDataStr}}/>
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
                        <TouchableOpacity style={[styles.centerView, comStyles, {backgroundColor: global_mainColor.mainColor}]}
                                          onPress={this.shareQRcore}>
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
                {this.qrRenderView()}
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

export default EnterpriseQrCode
