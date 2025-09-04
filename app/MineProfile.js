'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,DeviceEventEmitter,TouchableOpacity} from 'react-native';

import Toast from "react-native-root-toast";
import DatePicker from "./component/DatePicker";

import styles from "./core/styles";
import press from "./core/press";
import api from "./core/api";
import util from "./core/util";
import NavView from './core/NavView';
import UserView from "./core/UserView";

import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import ButtonSubmit from "./component/ButtonSubmit";
import TextArea from "./component/TextArea";
import ImageEditor from "./component/ImageEditor";
import ShareQrcode from "./ShareQrcode";
import TextView from "./component/TextView";
import ArrowRight from "./component/ArrowRight";
import DropDownMenu from "./component/DropDownMenu";
import PopupWindow from "./component/PopupWindow";
import constant from "./core/constant";

import ScrollView from "./component/scrollview";
import TextInput from "./component/textinput";
import Display from "./core/Display";
import MineNickName from "./MineNickName";
import WordLimitTextArea from "./component/WordLimitTextArea"

class MineProfile extends NavView {

    constructor(props) {
        super(props);

        let user = api.d.user;
        this.editSave = this.editSave.bind(this);
        this.state = {
			status:"content",
            headimg:user.headimg,
            name:user.name,
            nickname:user.nickname,
            sex:user.sex,
            phone:user.phone,
            birthday: util.date(user.birthday),
            intro:user.intro,
            code:user.code,
            inviteCode:user.code,
            showOnce:false,
        };
    }

    componentDidMount() {
        this.listenerName = DeviceEventEmitter.addListener('nickNameChange',this.nameEvent);
        if(this.state.intro){
            this.WordLimitTextArea.setContentArea(this.state.intro);
        }

    }
    componentWillUnmount(){
        this.listenerName.remove();
    }

    nameEvent = (e) => {
        if(e && e.name != this.state.nickname){
            api.profile(()=>{
                let user = api.d.user;
                this.setState({nickname:user.nickname});
            });
        }
    };

    intro = () => {
        api.personalIntro(this.state.intro, this.introSuccess, this.introError);
    };

    introSuccess = (status, resultCode, message, data) => {
        api.profile(this.profile, this.profile);
    };

    introError = (status, resultCode, message, data) => {
        api.profile(this.profile, this.profile);
    };

    profile= (status, resultCode, message, data) => {
        this.exitView();
    };

    changeProfileSuccess = (status, resultCode, message, data) => {
        this.intro();
    };

    changeProfileError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    changeProfile = () => {
        this.setState({status:"loading"});
        var params = {};
        if(this.state.headimg != null){
            params.headimg = this.state.headimg;
        }
        if(this.state.name != null){
            params.name = this.state.name;
        }
        if(this.state.nickname != null){
            params.nickname = this.state.nickname;
        }
        if(this.state.sex != null){
            params.sex = this.state.sex;
        }
        if(this.state.phone != null) {
            params.phone = this.state.phone;
        }
        if(this.state.birthday != null) {
            params.birthday = util.format(this.state.birthday);
        }
        api.profileEdit(params, this.changeProfileSuccess, this.changeProfileError);
    };

    editSave(key, data){
        var s ={};
        s[key] = data;
        this.setState(s);
    };

    birthday = (d)=>{
        this.setState({birthday: d});
    };

    birthdayPress =()=>{
        if(this.picker){
            this.setState({showOnce:false});
            this.picker.onPress();
        }
    }

	share = () => {
        this.openView('ShareQrcode',{title:'分享',subtitle:this.state.name + '的邀请码',content:{type:'inviteCode',inviteCode:this.state.code}, tips:this.state.code});
    };
	showLine = () =>{
	    if(this.picker){
            this.picker.hidePick()
        }
        this.setState({showOnce:true});
    }
    showLineOff = (line) =>{

        if(line<0){
            this.setState({showOnce:false});
        }else{
            if(line == 0){
                this.setState({showOnce:false,sex: "male"});
            }else if(line == 1){
                this.setState({showOnce:false,sex: "female"});
            }
        }
    }

    showNickName =()=>{
	    this.openView("MineNickName",{nickname:this.state.nickname,type:'self'});
    }

	renderContentView = () => {
	    let arrow = <View style={[styles.marginLeft8]}><ArrowRight stroke={this.props.arrowStroke}/></View>
		return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="基本信息"/>
                <ScrollView>
                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(16),marginRight:Display.w1(16),height:Display.w1(69)}]}>
                        <TextView style={[styles.fontDeep14]}>头像</TextView>
                        <View style={{flex:1}}/>
                        <View style={[styles.editLine, styles.center,{marginRight:Display.w1(15)}]}>
                            <ImageEditor width={Display.w1(53)} height={Display.w1(53)} showAdd={true} showDelete={false}
                                         source={api.toSource(this.state.headimg)} data="headimg"
                                         onSave={this.editSave} upload={api.uploadFile}
                                         borderRadius={3}
                                         miniSize={10*1024}
                                         miniWidth={300}
                                         uploadPath="auth/user/headimg" imageWidth={Display.w(220)} imageHeight={Display.w(220)}/>
                        </View>
                        <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                    </View>
                    <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>

                    <TouchableOpacity onPress={press.onPress(this.showNickName)}>
                        <View style={[styles.line,styles.middle,{marginLeft:Display.w1(16),marginRight:Display.w1(16),height:Display.w1(48)}]}>
                            <TextView style={[styles.fontDeep14]}>昵称</TextView>
                            <View style={{flex:1}}/>
                            <TextView style={[{fontSize:12,color:"#cdcdcd",marginRight:Display.w1(15)}]}>{this.state.nickname}</TextView>
                            <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                        </View>
                    </TouchableOpacity>

                    <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>


                    <TouchableOpacity onPress={press.onPress(this.showLine)}>
                        <View style={[styles.line,styles.middle,{marginLeft:Display.w1(16),marginRight:Display.w1(16),height:Display.w1(48)}]}>
                            <TextView style={[styles.fontDeep14]}>性别</TextView>
                            <View style={{flex:1}}/>
                            <TextView  style={[{fontSize:12,color:"#cdcdcd",marginRight:Display.w1(15)}]}>{this.state.sex == "male" ?"男":"女"}</TextView>
                            <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                        </View>
                    </TouchableOpacity>

                    <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                    <TouchableOpacity onPress={press.onPress(this.birthdayPress)}>
                        <View style={[styles.line,styles.middle,{marginLeft:Display.w1(16),marginRight:Display.w1(16),height:Display.w1(48)}]}>
                            <TextView style={[styles.fontDeep14]}>生日</TextView>
                            <View style={{flex:1}}/>
                            <DatePicker ref={(picker)=>{this.picker=picker}}
                                        time={this.state.birthday}
                                        color='#cdcdcd'
                                        fontSize={12}
                                        titleText={'生日选择'}
                                        onSelect={this.birthday}/>
                            <View style={{width:Display.w1(15)}}></View>
                            <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                        </View>
                    </TouchableOpacity>
                    <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>


                    <View style={[styles.marginTop8,{marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                        <TextView style={[styles.marginBottom8,styles.fontDeep14]}>简介</TextView>
                        <WordLimitTextArea ref={(WordLimitTextArea)=>{this.WordLimitTextArea = WordLimitTextArea;}}
                               maxLength={50}
                               backgroundColor={"#f6f6f6"}
                               borderRadius={4}
                               borderColor={"#dedede"}
                               placeholderString={"编辑个人简介"}
                               value={this.state.intro}
                               onPressChangeText={(text)=>{
                                    this.state.intro = text;
                               }}
                        />
                    </View>


                    <View style={[styles.paddingTop8,{marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                        <ButtonSubmit type={'supLarge'}  borderRadius={22} height={Display.w1(44)} onPress={this.changeProfile} label="保存"/>
                    </View>
                </ScrollView>
                {
                    this.state.showOnce ?
                        <PopupWindow visible={this.state.showOnce} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <DropDownMenu callback={this.showLineOff} mText = {["男","女"]} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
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


export default MineProfile;
