'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, ScrollView, TouchableOpacity, Image, DeviceEventEmitter} from 'react-native';


import Toast from "react-native-root-toast";

import styles from "./core/styles";
import press from "./core/press";
import api from "./core/api";
import NavView from './core/NavView';
import UserView from "./core/UserView";
import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import ImageEditor from "./component/ImageEditor";
import TextView from "./component/TextView";
import constant from "./core/constant";
import Display from "./core/Display";
import MediaView from "./component/MediaView";
import ShapeAddMedia from "./component/ShapeAddMedia";
import IndustryConstant from "./industry/IndustryConstant";

class MineAgent extends NavView {

    constructor(props) {
        super(props);
        var agantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            agantData = this.props.navigation.state.params.data;
        }

        this.state={
            status:"content",
            cert:null,
            frontUrl:agantData && agantData.idCardFront? agantData.idCardFront :"",
            handCardUrl:agantData && agantData.openingPermit? agantData.openingPermit :"",
            businessUrl:agantData && agantData.license? agantData.license :"",
            backUrl:agantData && agantData.idCardBack? agantData.idCardBack :"",
            agentStatus:agantData,
        }
    }
    componentDidMount() {
        //获取推广员代理人状态  -1是无效状态，0是可申请，1是已成为代理人，2为审核中
        api.biz_user_agent_partner_mine_status(this.promoterStatusSuccess,this.promoterStatusError);
    }
    componentWillUnmount(){

    }
    promoterStatusSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({agentStatus:data});
        }
    }

    promoterStatusError = (status, resultCode, message, data) =>{
    }

    submitSuccess =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show('提交申请资料成功，请耐心等待审核！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if(data){
            this.setState({agentStatus:data});
        }
        DeviceEventEmitter.emit("promoterApply");
    }
    submitError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show('提交资料失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    submit = () =>{
        // if(this.state.businessUrl == ""){
        //     Toast.show('请上传营业执照！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        // if(this.state.handCardUrl == ""){
        //     Toast.show('请上传开户许可证！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        if(this.state.frontUrl == ""){
            Toast.show('请上传身份证正面照！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.backUrl == ""){
            Toast.show('请上传身份证反面照！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({status:"loading"});
        api.biz_user_agent_partner_apply("","",this.state.frontUrl,this.state.backUrl,
        this.submitSuccess,this.submitError);


    }

    editSave =(data,url)=>{
        if(data && url){
            if(data == "frontUrl"){
                this.setState({frontUrl:url});
            }else if(data == "handCardUrl"){
                this.setState({handCardUrl:url});
            }else if(data == "businessUrl"){
                this.setState({businessUrl:url});
            }else if(data == "backUrl"){
                this.setState({backUrl:url});
            }
        }
    }

    renderContentView = () => {
        var title = "填写申请资料";
        var status = 1;
        if( this.state.agentStatus && this.state.agentStatus.status == 2){
            title = "代理申请审核中";
        }
        return (
            <View style={[styles.container]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={title}/>
                <ScrollView style={styles.container}>

                    {
                        this.state.agentStatus && this.state.agentStatus.status == 2 ?
                            <View style={[styles.centerView,{margin:Display.w1(15)}]}>
                                <Image source={require("./img/icon/complete.png")} style={{width:Display.w1(40),height:Display.w1(40)}}></Image>
                                <TextView style={[styles.fontBlue16,{marginTop:Display.w1(15)}]}>您已提交代理申请资料，请耐心等待审核！</TextView>
                            </View>:null

                    }
                    {/*{*/}
                    {/*    this.state.agentStatus && this.state.agentStatus.status == -1 ?*/}
                    {/*    <View style={[styles.centerView,{margin:Display.w1(15)}]}>*/}
                    {/*        <TextView style={[styles.fontRed14,{marginTop:Display.w1(15)}]}>您还未达到升级代理人条件，暂不能申请！</TextView>*/}
                    {/*    </View>:null*/}

                    {/*}*/}

                    {
                        this.state.agentStatus == null || (this.state.agentStatus && (this.state.agentStatus.status == -1  || this.state.agentStatus.status == 0 || this.state.agentStatus.status == 4)) ?
                            <View>
                                {
                                    this.state.agentStatus && this.state.agentStatus.status== 4 && this.state.agentStatus.description ?
                                        <View style={{margin:Display.w1(15)}}>
                                            <TextView style={[styles.fontRed14]}>您的申请被拒绝，请按要求进行修改并重新上传</TextView>
                                            <TextView style={[styles.fontRed14]}>拒绝理由:{this.state.agentStatus.description}</TextView>
                                        </View>:null
                                }

                                <View style={{marginTop:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                                    <TextView style={styles.fontDeep16}>代理人身份证正面</TextView>
                                    <View style={{marginTop:8}}>
                                        {
                                            this.state.frontUrl == "" ?
                                                <ImageEditor width={constant.WINDOW.width-Display.w1(30)} height={Display.w1(120)}
                                                             source={api.toSource(this.state.frontUrl)} data="frontUrl"
                                                             onSave={this.editSave} upload={api.uploadFile}
                                                             uploadPath="auth/idcard"/>
                                                :
                                                <MediaView showDelete={true} onSave={()=>{this.setState({frontUrl:""})}} resizeMode={"stretch"} width={constant.WINDOW.width-Display.w1(30)} height={Display.w1(120)} source={api.toSource(this.state.frontUrl)} list={[this.state.frontUrl]} index={1}/>
                                        }
                                    </View>
                                </View>

                                <View style={{marginTop:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                                    <TextView style={styles.fontDeep16}>代理人身份证反面</TextView>
                                    <View style={{marginTop:8}}>
                                        {
                                            this.state.backUrl == "" ?
                                                <ImageEditor width={constant.WINDOW.width-Display.w1(30)} height={Display.w1(120)}
                                                             source={api.toSource(this.state.backUrl)} data="backUrl"
                                                             onSave={this.editSave} upload={api.uploadFile}
                                                             uploadPath="auth/idcard"/>
                                                :
                                                <MediaView showDelete={true} onSave={()=>{this.setState({backUrl:""})}} resizeMode={"stretch"} width={constant.WINDOW.width-Display.w1(30)} height={Display.w1(120)} source={api.toSource(this.state.backUrl)} list={[this.state.backUrl]} index={1}/>
                                        }
                                    </View>
                                </View>

                                <TouchableOpacity style={[styles.middle,styles.center,styles.line,{marginTop:Display.w1(15)}]} onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'个人代理协议',url:IndustryConstant.link_agentAgreement}})} )}>
                                    <Image style={{resizeMode:"contain",tintColor:"#2E6DFF",width:Display.w1(14),height:Display.w1(14),marginRight:Display.w1(4)}} source={require("./img/icon/help.png")}></Image>
                                    <TextView style={[styles.fontNomal14,{color:'#2E6DFF',marginRight:Display.w1(15)}]}>请认真阅读个人代理协议</TextView>
                                </TouchableOpacity>

                                <TouchableOpacity onPress={press.onLogin(this.submit)} style={[styles.line,styles.centerView,{borderRadius:4,backgroundColor:"#2E6DFF",marginBottom:Display.w1(30),marginTop:Display.w1(30),marginRight:Display.w1(15),marginLeft:Display.w1(15),width:Display.w1(345),height:Display.w1(45)}]}>
                                    <TextView style={[styles.fontWhiteTitle16]}>提交申请</TextView>
                                </TouchableOpacity>
                            </View>:null
                    }


                </ScrollView>
            </View>

        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }

}


export default MineAgent;
