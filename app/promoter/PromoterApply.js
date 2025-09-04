'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    TouchableOpacity,
    Image,
    Platform
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import NavView from '../core/NavView';
import UserView from "../core/UserView";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ButtonSubmit from "../component/ButtonSubmit";
import TextView from "../component/TextView";
import constant from "../core/constant";
import TextInput from "../component/textinput";
import Display from "../core/Display";
import Divider from "../component/Divider";
import IndustryConstant from "../industry/IndustryConstant";

/**
 * 推广申请
 */
class PromoterApply extends NavView {

    constructor(props) {
        super(props);

        this.inviteCode = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.code)
        {
            this.inviteCode  = this.props.navigation.state.params.code;
        }
        this.cityId = api.d.city ? api.d.city.id : null;
        this.state = {
            status:"content",
            city:api.d.city,
            mineList:[],
            name:"",
            inviteCode:this.inviteCode ,
        };
    }

    componentDidMount() {
        this.partnerlistener = DeviceEventEmitter.addListener("promoterAgree", this.promoterRefresh);
        if(api.d.user){
            if(api.d.user.promoter == 1){
                this.changeViewAuto("MinePromoter");
                Toast.show("您已经是推广员！", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                return;
            }

        }
        if(this.state.inviteCode != ""){
            this.setState({status:"loading"});
            api.biz_promoter_relation_add(this.state.inviteCode,this.promoterSuccess,this.promoterError);
        }
    }
    componentWillUnmount(){
        this.partnerlistener.remove();
    }

    promoterRefresh =(e)=>{
        api.profile(this.profileSuccess,this.profileSuccess);
    }

    profileSuccess =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        var isPromoter = 0;
        if(api.d.user && api.d.user.promoter !=null && api.d.user.promoter !=undefined){
            isPromoter = api.d.user.promoter;
        }
        //如果是已经是推广员了，直接跳转到推广员界面
        if(isPromoter == 1){
            this.changeViewAuto("MinePromoter");
        }else{
            this.exitView();
        }

    }

    promoterSuccess = (status, resultCode, message, data) => {
        api.profile(this.profileSuccess,this.profileSuccess);
        Toast.show("提交申请成功", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("promoterApply");
    };

    promoterError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show("提交申请失败"+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    submit = () => {
        if(this.state.name == "" || this.state.name == null || this.state.name == undefined){
            Toast.show("请填写姓名!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.state.inviteCode == "" || this.state.inviteCode == null || this.state.inviteCode == undefined){
            Toast.show("请填写邀请码!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (/[\u4E00-\u9FA5]/i.test(this.state.inviteCode)) {
            this.setState({inviteCode:""});
            Toast.show("邀请码只能输入数字和字母,不能含有汉字！", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({status:"loading"});
        api.biz_promoter_relation_add(this.state.inviteCode,this.promoterSuccess,this.promoterError);
    };


    selectCity = (city) => {
        if(city){
            this.cityId = city.id;
            this.setState({city:city});
        }
    };

    promoterCallback = (data) => {
        this.setState({status:"loading"});
        api.biz_promoter_relation_add(data.code,this.promoterSuccess,this.promoterError);
    }

    renderContentView = () => {
        var title = "推广员申请";

        var isPromoter = 0;
        if(api.d.user && api.d.user.promoter !=null && api.d.user.promoter !=undefined){
            isPromoter = api.d.user.promoter;
        }
        var rightView = <TouchableOpacity style={[styles.center, {paddingHorizontal: Display.w1(16)}]} onPress={press.onPress(()=>{this.openView("Scan",{inputType:1,promoterCallback:this.promoterCallback})})} activeOpacity={0.6}>
            <Image source={require('./images/icon_scan.png')} style={[{width:Display.w1(17), height:Display.w1(17)}]}/>
        </TouchableOpacity>

        return (
            <View style={{backgroundColor: '#f6f6f6', flex: 1}}>
                <TitleBar leftView={this.getBackView()} titleView={title} rightView={rightView} />
                {
                    this.inviteCode ?
                        <View style={[styles.centerView,{width:constant.WINDOW.width,height:constant.WINDOW.width}]}>
                            <TextView style={[styles.fontNomal16]}>推广员申请正在提交！</TextView>
                        </View>
                        :
                        <View style={{flex: 1}}>
                            {
                                isPromoter <=0 ?
                                    <View style={{flex: 1}}>
                                        <View style={{height:Display.w1(47), marginTop:Display.w1(12), backgroundColor:'#fff'}}>
                                            <View style={[styles.line, styles.middle, styles.flex, {paddingHorizontal:Display.w1(16)}]}>
                                                <TextView style={{fontSize:14, color:"#37424D", width:Display.w1(90)}}>我的姓名</TextView>
                                                <TextInput placeholder="填写我的姓名" placeholderTextColor={"#D8D8D8"}
                                                           maxLength={200} onChangeText={ (value) => { this.setState({name:value}); } }
                                                           value={this.state.name}
                                                           style={[{flex:1, fontSize: 14, color:'#37424D'}]}
                                                />
                                            </View>
                                            <View style={{paddingLeft:Display.w1(16)}}>
                                                <Divider backgroundColor={'#eeeeee'}/>
                                            </View>
                                        </View>

                                        <View style={{height:Display.w1(47), backgroundColor:'#fff'}}>
                                            <View style={[styles.line, styles.middle, styles.flex, {paddingHorizontal:Display.w1(16)}]}>
                                                <TextView style={{fontSize:14, color:"#37424D", width:Display.w1(90)}}>邀请码</TextView>
                                                <TextInput placeholder="请填邀请码" placeholderTextColor={"#D8D8D8"}
                                                           maxLength={200}
                                                           onChangeText={ (value) => {
                                                               if(Platform.OS === "android"){
                                                                   var reg = /^[a-zA-Z0-9]+$/;
                                                                   if(value){
                                                                       if(reg.test(value)){
                                                                           this.setState({inviteCode:value});
                                                                       }
                                                                   }else{
                                                                       this.setState({inviteCode:value});
                                                                   }

                                                               }else {
                                                                   this.setState({inviteCode:value});
                                                               }
                                                           } }
                                                           value={this.state.inviteCode}
                                                           style={[{flex:1, fontSize: 14, color:'#37424D'}]}
                                                />
                                            </View>
                                        </View>
                                        <View style={{flex:2}}/>
                                        {/*<View style={[styles.line,styles.middle,styles.center,{marginTop:Display.w1(20),width:constant.WINDOW.width}]}>*/}
                                        {/*    <TouchableOpacity style={[styles.line,styles.middle]} onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'推广员协议',url:IndustryConstant.link_promoterAgreement}})} )}>*/}
                                        {/*        <Image style={{width:Display.w1(12),height:Display.w1(12)}} source={require("../img/icon/help.png")}></Image>*/}
                                        {/*        <View style={{width:Display.w1(15)}}></View>*/}
                                        {/*        <TextView style={[styles.fontNomal12]}>申请前请详细阅读推广员协议</TextView>*/}
                                        {/*    </TouchableOpacity>*/}
                                        {/*</View>*/}
                                        <View style={{paddingHorizontal:Display.w1(16)}}>
                                            <ButtonSubmit backgroundColor={global_mainColor.mainColor} onPress={this.submit} label="提交申请"/>
                                        </View>
                                        <View style={{flex:1}}/>
                                    </View>
                                    :
                                    <View style={[styles.middle,{marginTop:Display.w1(40),marginLeft:Display.w1(15),marginRight:Display.w1(15),height:Display.w1(120)}]}>
                                        <Image style={{resizeMode: 'stretch', width:Display.w1(80), height:Display.w1(80)}} source={require('../img/icon/complete.png')}/>
                                        <TextView style={[styles.marginTop16,styles.fontNomal14]}>您申请的推广人正在审核中，请耐心等待</TextView>
                                    </View>
                            }
                        </View>
                }



            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }

}


export default PromoterApply;
