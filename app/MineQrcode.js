'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,Image,CameraRoll} from 'react-native';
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
import IndustryConstant from "./industry/IndustryConstant";

class MineQrcode extends NavView {

    constructor(props) {
        super(props);
        this.saveImage = this.saveImage.bind(this);
        this.shareQRcore = this.shareQRcore.bind(this);
        this.renderView = this.renderView.bind(this);
        this.qrCodePath = null;
        this.state={
            data:null,
            shareShow:false,
            status:"content",
        }
    }
    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    componentDidMount() {
        var user = api.d.user;
        this.setState({status:"loading"});
        api.wechatInviteQrcode(user.code,this.inviteQrcodeSuccess,this.inviteQrcodeError);

    }
    componentWillUnmount(){

    }

    inviteQrcodeSuccess = (status, resultCode, message, data) => {
        this.setState({
            data:data,
            status:"content"
        });
    };

    inviteQrcodeError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
    };

    saveImage=()=>{
        this.openView("MineQrcodePicture", {image:this.state.data, operate:'save'});
        //保存view要设置一个背景颜色，不然会提示找不到viewtag
        // captureRef(this.qrView,{
        //     format: "jpg",
        //     quality: 0.8,
        //     result: "tmpfile",
        //     snapshotContentContainer: false,
        // }).then(
        //     (uri) => {
        //         this.qrCodePath = uri;
        //         var promise = CameraRoll.saveToCameraRoll(uri);
        //         promise.then(function(result) {
        //             Toast.show('二维码图片成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        //         }).catch(function(error) {
        //             Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //         });
        //     }
        // ).catch(
        //     (error) => {
        //         Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     }
        // );
    }
    hideShare = () =>{
        this.setState({shareShow:false});
    }

    shareQRcore =()=>{
        this.openView("MineQrcodePicture", {image:this.state.data, operate:'share'});
        // captureRef(this.qrView,{
        //     format: "jpg",
        //     quality: 0.8,
        //     result: "tmpfile",
        //     snapshotContentContainer: false,
        // }).then(
        //     (uri) => {
        //         this.qrCodePath = uri;
        //         this.setState({shareShow:true});
        //     }
        // ).catch(
        //     (error) => {
        //         Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     }
        // );
    }


    reset = (data) => {
        var d = Object.assign({}, data);
        d.source = api.toSource(d.headimg);
        return d;
    }

    renderView(){
        var user = this.reset(api.d.user);
        var value = {type:'user',id:user.id, name:user.name};
        let image = this.state.data;
        let wxEnable = api.wxEnable();
        return (
            <View style={[styles.container,{backgroundColor:'#2f3034'}]}>
                <TitleBar leftView={this.getBackView()} titleView="我的二维码"/>
                <View style={[styles.center,styles.middle,{flex:1,backgroundColor:'#2f3034'}]}>
                    <View  style={[{backgroundColor:'#2f3034'}]}>
                        <View ref={(ref) => { this.qrView = ref; }}  style={[{flexDirection:'column',alignSelf:'center',backgroundColor:'#ffffff',borderRadius:8,borderWidth:1,borderColor:'#ffffff',width:constant.WINDOW.width*0.85}]}>
                            <View style={{padding:constant.WINDOW.width*0.05}}>
                                <View style={[styles.line, styles.middle]}>
                                    <CircularImage source={user.source}/>
                                    <View style={[styles.margin8,styles.center]}>
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={[{fontSize:18, color:'#000000',}]}>{Username.name(user)}</TextView>
                                            <View style={[styles.line,styles.marginLeft8]}>
                                                <Image style={[styles.line,styles.middle,{resizeMode:'stretch',width:Display.w(116), height:Display.w(45)}]} source={user.sex == 'male' ? require('./img/mine/male.png'):require('./img/mine/female.png')} >
                                                </Image>
                                                <View style={[styles.absolute,{left:Display.w(60)}]}>
                                                    <TextView style={[{marginRight:Display.w(18),fontSize:10, color:'#ffffff',}]}> {user.age > 0 ? user.age : '--'} </TextView>
                                                </View>
                                            </View>
                                        </View>
                                        <View style={[styles.line]}>
                                            <View style={[styles.line, styles.center, styles.middle]}>
                                                <TextView trim={false}>{user.locationName}{user.locationAddr}</TextView>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            </View>
                            { image != null ?
                                <View style={[styles.middle,styles.center,{backgroundColor:'#ffffff',alignSelf:'center'}]} >
                                    <View  style={[styles.line, styles.center, styles.middle]}>
                                        <Image source={{uri: image}}
                                               style={{width: constant.WINDOW.width*0.7, height:constant.WINDOW.width*0.7}} />
                                        <Image style={[styles.absolute,{width:40, height:40}]} source={ require('./img/logo.png')} />
                                    </View>
                                </View>:
                                <View style={[styles.center,styles.middle,{alignSelf:'center',width: constant.WINDOW.width*0.7, height:constant.WINDOW.width*0.7}]}>
                                    <TextView style={[{fontSize:16,alignSelf:'center'}]}>二维码未加载</TextView>
                                </View>

                            }
                            <View style={[styles.middle,styles.center,styles.padding10]}>
                                {
                                    (user.code != "" && user.code!=undefined) ?
                                    <View style={styles.line}>
                                        <TextView style={[styles.title]}>我的邀请码：</TextView>
                                        <TextView style={[styles.title]}>{user.code}</TextView>
                                    </View>:null
                                }

                                <TextView style={[{fontSize:12}]}>扫一扫二维码图案在{IndustryConstant.APP_NAME_STRING}加我</TextView>
                            </View>
                        </View>
                    </View>
                    <View style={{marginTop:6,flexDirection:'row'}}>
                        <View style={[{flex:1,backgroundColor:'#2f3034'}]}>
                            <View style={{paddingLeft:constant.WINDOW.width*0.075,paddingRight:constant.WINDOW.width*0.075}}>
                                <ButtonSubmit onPress={this.saveImage} backgroundColor={'#ffffff'} textColor={'#313131'} label="保存至相册"/>
                            </View>
                        </View>
                        {
                            wxEnable ?
                                <View style={[{flex:1,backgroundColor:'#2f3034'}]}>
                                    <View style={{paddingLeft:constant.WINDOW.width*0.075,paddingRight:constant.WINDOW.width*0.075}}>
                                        <ButtonSubmit onPress={this.shareQRcore} backgroundColor={styles.themeColor.color} label="分享"/>
                                    </View>
                                </View>
                                :
                                null
                        }
                    </View>
                </View>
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

export default MineQrcode;