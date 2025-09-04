'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, CameraRoll, ScrollView} from 'react-native';
import {captureRef} from 'react-native-view-shot';
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import Username from "../Username";
import constant from "../core/constant";
import ButtonSubmit from "../component/ButtonSubmit";
import CircularImage from "../component/CircularImage";
import Toast from "react-native-root-toast";
import PopupWindow from "../component/PopupWindow";

import QRCode from 'react-native-qrcode-svg';
import WeChatShare from "../component/WeChatShare";
import MultiView from "../component/multiview/index";
import Display from "../core/Display";
import MineQrcodePicture from "../MineQrcodePicture";
import MerchantClertEdit from "./MerchantClertEdit";
import IndustryConstant from "../industry/IndustryConstant";
import {getBatchId, getMerchantWxMinCode} from "../core/api/commonality";
import util from "../core/util";

class MerchantClerkQrcode extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        this.dataSource = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.data){
            this.dataSource = this.props.navigation.state.params.data;
            this.data = this.props.navigation.state.params.data.clerk ? this.props.navigation.state.params.data.clerk : this.props.navigation.state.params.data;
        }
        this.showPhone = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.showPhone)
        {
            this.showPhone = this.props.navigation.state.params.showPhone;
        }
        this.saveImage = this.saveImage.bind(this);
        this.shareQRcore = this.shareQRcore.bind(this);
        this.renderView = this.renderView.bind(this);
        this.qrCodePath = null;
        this.state={
            data:this.data,
            shareShow:false,
            status:"content",
            image:null,
            showPhone:this.showPhone,
        }
    }
    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    componentDidMount() {

        if(this.dataSource && this.dataSource.merchantCode){
            let wxParams = {};
            wxParams.key = "merchantCode";
            wxParams.value = this.dataSource.merchantCode;
            wxParams.type = 'wxml';
            getMerchantWxMinCode(wxParams,(status, resultCode, message, data)=>{
                //如果没有配置直播路径就算了
                let sameSubjectPaths = JSON.parse(data.json);
                console.warn(JSON.stringify(data))
                if(data.mpId && sameSubjectPaths && sameSubjectPaths.clerk){
                    let id = data.appId;
                    let path = sameSubjectPaths.clerk;
                    this.getQrCode(id, path);
                }else{
                    this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
                }
            },(status, resultCode, message, data)=>{
                this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
            });
        }else{
            this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
        }

        // if(api.d.user && this.dataSource && this.dataSource.id){
        //     var user = api.d.user;
        //     var clerkId = this.dataSource.id;
        //     var size = 450;
        //     var scene = user.code + "$" + clerkId;
        //     var page = 'pages/clerk/show/show';
        //     this.setState({status:"loading"});
        //     var time = (new Date()).getTime();
        //     var uniId = clerkId +"" + time;
        //     api.wxmlQrcodeMap(uniId,null,size,scene,page,this.inviteQrcodeSuccess,this.inviteQrcodeError);
        // }
    }
    componentWillUnmount(){

    }

    getQrCode =(id, path)=>{
        if(api.d.user && api.d.user.code && this.dataSource && this.dataSource.merchantCode){
            let params  = {};
            params.user = api.d.user.code;
            params.higherLevelCode = api.d.user.code;
            params.workerId = this.dataSource.id;
            params.workId = this.dataSource.id;
            params.merchantCode = this.dataSource.merchantCode;
            params.clerk_code = api.d.user.code;
            params.clerkCode = api.d.user.code;
            params.customMessage = '请惠存';
            let batchShare = util.getBatchShare({userId:api.d.user.id});
            params.batchShare = batchShare;
            //添加一个路由key
            params.key = "businessCardDetail"

            console.log(JSON.stringify(params));

            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    //qrCodeString = "https://www.vicpalm.com/codeRules/live_life/d?batchId="+data;
                    api.wxmlQrcodeMapWithId(api.d.user.id,this.merchantCode,500,
                        'batchId='+data, path ? path : 'pages/transfer/index',id,this.inviteQrcodeSuccess,this.inviteQrcodeError)
                }else{
                    this.setState({status:'content'});
                }
            },(status, resultCode, message, data)=>{
                //qrCodeString = "https://www.vicpalm.com/codeRules/live_life/d?user="+api.d.user.code+"&channelCode="+this.channelCode+"&id="+this.merchantCode+"&clerk="+this.clerk_code + '&roomId=' + this.roomId + "&batchShare="+batchShare;
                this.setState({status:'content'});
            });
        }else{
            this.setState({status:'content'});
        }
    }

    inviteQrcodeSuccess = (status, resultCode, message, data) => {
        this.setState({
            image:data,
            status:"content"
        });
    };

    inviteQrcodeError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
    };

    saveImage(){

    }

    hideShare = () =>{
        this.setState({shareShow:false});
    }

    shareQRcore (){

        captureRef(this.qrView,{
            format: "jpg",
            quality: 0.8,
            result: "tmpfile",
            snapshotContentContainer: false,
        }).then(
            (uri) => {
                this.qrCodePath = uri;
                this.setState({shareShow:true});
            }
        ).catch(
            (error) => {
                Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        );
    }


    reset = (data) => {
        var d = Object.assign({}, data);
        d.source = api.toSource(d.headimg);
        return d;
    }

    renderView(){

        var title = "TA的二维码名片";
        if(this.data && this.data.userId && this.data.userId == api.d.user.id){
            title = "我的二维码名片";
        }
        var user = this.reset(api.d.user);

        var name = "";
        if(this.data && this.data.name){
            name = this.data.name;
        }

        var phone = "";
        if(this.data && this.data.phone){
            phone = this.data.phone;
        }

        var company = "";
        if(this.data && this.data.company){
            company = this.data.company;
        }

        var merchantAddr = "";
        if(this.data && this.data.merchantAddr){
            merchantAddr = this.data.merchantAddr;
        }

        var headImg = require("../img/logo.png");
        if(this.data && this.data.headimg){
            headImg = api.toSource(this.data.headimg);
        }
        var value = {type:'user',id:user.id, name:user.name};
        let image = this.state.data;
        let wxEnable = api.wxEnable();

        var id = this.dataSource ?this.dataSource.id +"":null;
        var jsonObj = IndustryConstant.minCode_clerkShop+"?"+"user="+api.d.user.code+"&workerId="+id+"&key=businessCardDetail";
        //var QrDataStr = JSON.stringify(jsonObj);
        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={title}/>
                <ScrollView style={[{backgroundColor:'#f4f4f4'}]}>
                    <View  style={[styles.middle,{backgroundColor:'#f4f4f4',borderRadius:5,
                        }]} >
                        <View style={[{marginTop:Display.w1(15),backgroundColor:'#ffffff',borderRadius:8,borderWidth:1,borderColor:'#ffffff',width:constant.WINDOW.width*0.9,
                            shadowColor:"#000000",
                            shadowOffset:{width:0, height:1},
                            shadowOpacity:0.2,
                            shadowRadius:6,
                            elevation:5,}]}>
                            <View style={{paddingLeft:constant.WINDOW.width*0.05, paddingRight:constant.WINDOW.width*0.05, paddingTop:constant.WINDOW.width*0.05}}>
                                <View style={[{marginTop:Display.w(10),marginLeft:Display.w(15)}]}>
                                    <Image source={headImg} style={{borderRadius:Display.w1(25),width:Display.w1(50),height:Display.w1(50)}}/>
                                    <View style={[styles.margin10,styles.center]}>
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView numberOfLines={1} style={[{fontSize:18, color:'#000000',width:Display.w1(140)}]}>{name}</TextView>
                                            {!this.state.showPhone ? <View style={[styles.flex]}></View> : null}
                                            {!this.state.showPhone ? <TextView style={[{fontSize:14, color:'#000000',marginRight:Display.w(10)}]}>{phone}</TextView> : null}
                                        </View>

                                        <View style={[{marginTop:25}]}>
                                             <TextView style={[{fontSize:13, color:'#b4b4b4',}]}>{company}</TextView>
                                        </View>
                                        <View style={[{marginTop:5}]}>
                                            <TextView style={[{fontSize:13, color:'#b4b4b4',}]}>{merchantAddr}</TextView>
                                        </View>
                                    </View>
                                </View>
                            </View>

                                <View ref={(ref) => {this.qrView = ref;}} style={[styles.middle,styles.center,{backgroundColor:'#ffffff'}]} >
                                    <View ref={(ref) => { this.qrView = ref; }} style={[styles.center, styles.middle,{backgroundColor:'#ffffff',borderRadius:8,}]}>
                                        <Image style={{width:constant.WINDOW.width*0.6,height:constant.WINDOW.width*0.6}} source={api.toSource(this.state.image)}></Image>
                                        <View style={[styles.middle,styles.center,styles.padding10]}>
                                            <TextView style={[styles.fontTitle16]}>微信扫一扫二维码交换名片</TextView>
                                        </View>
                                    </View>
                                    {/*<View style={[styles.center, styles.middle,{marginTop:Display.w1(15)}]}>*/}
                                    {/*    <QRCode*/}
                                    {/*        value={jsonObj}*/}
                                    {/*        size={constant.WINDOW.width*0.6}*/}
                                    {/*        color='#000000'*/}
                                    {/*        ecl='H'*/}
                                    {/*        backgroundColor='#ffffff'/>*/}
                                    {/*    <Image style={[styles.absolute,{top:constant.WINDOW.width*0.3-Display.w1(23),width:Display.w1(46), height:Display.w1(46),borderRadius:Display.w1(23)}]} source={headImg} />*/}
                                    {/*    <View style={[styles.middle,styles.center,styles.padding10]}>*/}
                                    {/*        <TextView style={[styles.fontTitle16]}>微信或{IndustryConstant.APP_NAME_STRING}App扫一扫交换名片</TextView>*/}
                                    {/*    </View>*/}
                                    {/*</View>*/}
                                </View>
                            <View style={{height:10}}></View>
                        </View>
                        <View style={{height:20}}></View>
                    </View>
                    {
                        this.data && this.data.userId && this.data.userId == api.d.user.id ?
                            <View style={{marginTop:6,flexDirection:'row',backgroundColor:'#f4f4f4'}}>
                                <View style={[{flex:1,backgroundColor:'#f4f4f4'}]}>
                                    <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15),
                                        backgroundColor:'#f4f4f4',
                                       }}>
                                        <ButtonSubmit type={'middle'} onPress={()=>{this.openView("SelectCardTemplate", {data: this.data})}} backgroundColor={'#ffffff'} textColor={global_mainColor.mainColor} label="编辑名片"/>
                                    </View>
                                </View>
                                <View style={[{flex:1,backgroundColor:'#f4f4f4'}]}>
                                    <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                                        <ButtonSubmit type={'middle'} onPress={this.shareQRcore} backgroundColor={global_mainColor.mainColor} label="分享名片"/>
                                    </View>
                                </View>
                            </View>:
                            <View style={{marginTop:6}}>
                                {
                                    wxEnable ?
                                        <View style={[{flex:1,backgroundColor:'#f4f4f4'}]}>
                                            <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                                                <ButtonSubmit onPress={this.shareQRcore} backgroundColor={global_mainColor.mainColor} label="分享名片"/>
                                            </View>
                                        </View>
                                        :
                                        null
                                }
                            </View>
                    }
                </ScrollView>
                {
                    this.state.shareShow ?
                        <PopupWindow visible={this.state.shareShow} onClose={this.hideShare}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <WeChatShare isImage = {true}  title={"二维码"} description={"二维码分享"} imageUrl={this.qrCodePath} onPress={this.hideShare}/>
                            </View>
                        </PopupWindow> : null
                }
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderView} />
            // <UserView  view={this.renderView} />
        );
    }

}

export default MerchantClerkQrcode;
