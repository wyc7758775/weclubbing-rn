import React from 'react';
import {
    View,
    Image,
} from 'react-native';

import NavView from "../core/NavView";
import UserView from "../core/UserView";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import Display from "../core/Display";
import api from "../core/api";
import Toast from "react-native-root-toast";
import constant from "../core/constant";
import {LoginAppleView} from '../liveplay/modindex';
class AuthcApple extends NavView {

    constructor(props) {
        super(props);
        let isc = this.isCert();

        this.callback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.callback)
        {
            this.callback = this.props.navigation.state.params.callback;
        }

        this.state = {
            status: isc ? 'loading': 'content',
            nickname:'',
            appledata:null,
            bindWechatData:null,
        }

        this.changeState = false;
        this.appIdAigndata = null;
    }

    componentDidMount() {
        this.appleload();
    }

    componentWillUnmount(){
        if (this.callback && this.changeState){
            this.callback();
        }
    }

    appleload =()=>{
        api.authcCertFind(null, "apple", this.appleSuccess, this.appleError);
    }

    appleSuccess = (status, resultCode, message, data) => {
        if (data){
            this.setState({appledata:data,status:"content"});
        }else {
            this.setState({status:"content"});
        }
    };

    appleError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
    };

    wechatParams = (success, error) =>{
        if(!this.paramsPress){
            this.paramsPress = true;
            this.setState({status:"loading"});
            api.wechatParams('app', success, error);
        }
    }

    wechatParamsError = (status, resultCode, message, data) => {
        this.paramsPress = false;
        this.setState({status:"content"});
        Toast.show("微信请求失败!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    BinddingReload = (status, resultCode, message, data) => {
        this.setState({status:"content"});
    }

    isCert = () =>{
        return api.d.user && api.d.user.unionid ? api.d.user.unionid : null;
    }

    appIdSignIn = (info) => {
        if(info.nativeEvent.success){
            let data = info.nativeEvent.success;
            let params = {};
            params.appleId = data.userId;
            params.authorizationCode = data.code;
            params.identityToken = data.token;
            let isc = this.state.appledata && this.state.appledata.status == 2;
            if (isc){
                api.unbindingApple(params, this.unbindingAppleSuccess,this.unbindingAppleError);
            } else {
                if (api.d.user && api.d.user.phone) {
                    params.phone = api.d.user.phone;
                    api.userLoginBySteplognin(params, this.userLoginByStepSuccess,this.userLoginByStepError);
                }
            }

        }else if(info.nativeEvent.error){
            Toast.show(info.nativeEvent.error, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            // alert(info.nativeEvent.error)
        }
    }

    unbindingAppleSuccess = (status, resultCode, message, data) => {
        Toast.show('解除成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.changeState = true;
        this.appleload();
        api.profile(this.BinddingReload, this.BinddingReload);
    }

    unbindingAppleError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    userLoginByStepSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data){
            Toast.show('认证成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.changeState = true;
            this.appleload();
            // this.exitView();
        }
    }

    userLoginByStepError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        console.warn(message, data);
    }

    renderContentView = () => {

        let isc = this.state.appledata && this.state.appledata.status == 2;

        return (
            <View style={[styles.container,{backgroundColor:"#FFFFFF"}]}>
                <TitleBar leftView={this.getBackView()} titleView="apple认证"/>
                <View style={{marginTop:Display.w1(17),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                    <Image source={require("../img/huanxinIM/picture_apple.png")} style ={{resizeMode: 'contain', width:Display.w1(345),height:Display.w1(158)}}/>
                </View>
                <View style={[styles.centerView,{width:constant.WINDOW.width,marginTop:Display.w1(24)}]}>
                    <TextView style={[styles.fontBlue18]}>{isc ? '已认证' : '未认证'}</TextView>
                </View>
                <View style={[styles.centerView,{width:constant.WINDOW.width,marginTop:Display.w1(24)}]}>
                    <View style={[styles.centerView,{backgroundColor:'#9c9c9c',borderRadius:4}]}>
                        <View style={[styles.centerView,{width:Display.w1(350),height:Display.w1(30)}]}>
                            <TextView style={[{color:"#37424d"}]}>{isc ? "解除认证":"添加认证"} </TextView>
                        </View>
                        <View style={[styles.line,styles.center,styles.absolute,{opacity: 0}]}>
                            <LoginAppleView
                                style={{width:Display.w1(350),height:Display.w1(30)}}  //这里的 style 可以定义原生iOSView的样式
                                onClick={(info)=>{
                                    this.appIdSignIn(info);
                                }}
                            >
                                {/*<SvgIcon path={iconPath.appleLogin} fill={['#222']} size={60}/>*/}
                            </LoginAppleView>
                        </View>
                    </View>
                </View>
            </View>
        )
    }
    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

export default AuthcApple;


