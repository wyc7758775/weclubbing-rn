import React from 'react';
import {View,  ImageBackground, Image, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";

import NavView from "./core/NavView";
import UserView from "./core/UserView";
import api from "./core/api";
import util from "./core/util";
import * as Display from "./core/Display";
import styles from "./core/styles";

import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import constant from "./core/constant";
import ButtonSubmit from "./component/ButtonSubmit";

class MineNickName extends NavView {

    constructor(props) {
        super(props);

        //self:改用户昵称， group:改群昵称
        this.type = 'self';
        var params = this.props.navigation.state.params;
        let nickname = "";
        if (params && params.nickname){
            nickname = params.nickname;
        }
        if (params && params.type){
            this.type = params.type;
        }
        this.selectIndex = 0;
        if (params && params.selectIndex){
            this.selectIndex = params.selectIndex;
        }
        this.groupData = null;
        if (params && params.groupData){
            this.groupData = params.groupData;
        }
        this.modifyTheImages = null;
        if (params && params.modifyTheImages){
            this.modifyTheImages = params.modifyTheImages;
        }
        this.modifyTheSccess = null;
        if (params && params.modifyTheSccess){
            this.modifyTheSccess = params.modifyTheSccess;
        }

        this.state ={
            nickname:nickname,
            editStatus:true,
            status:'content',
        }

    }
    changeNickName = () => {
        if(this.state.nickname != null && this.state.nickname != undefined && this.state.nickname != ""){
            var content = this.state.nickname;
            var length = 0;
            var contentArr = util.emojiStringArrayFrom(content);
            //是否存在非表情符的字符，纯表情符不能修改
            let exist = false;
            for ( let i = 0; i < contentArr.length; i++) {
                if (!util.isEmojiCharacter(contentArr[i])) {
                    exist = true;
                    break;
                }
            }

            if (!exist) {
                Toast.show("不能只有表情符", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            if (this.type == 'self'){
                if(contentArr && contentArr.length > 12){
                    Toast.show("最多只能输入12个字符", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }else{
                    this.setState({status:'loading'});
                    api.nickNameEdit(this.state.nickname,this.changeNicknameSuccess,this.changeNicknameError);
                }
            } else {
                if(contentArr && contentArr.length > 16){
                    Toast.show("最多只能输入16个字符，已超出范围", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    return;
                }else {
                    if (this.groupData != null) {
                       let imageUrl = this.modifyTheImages ? this.modifyTheImages : this.groupData.headimg;
                        let data = {
                            groupId:this.groupData.groupId,
                            tags:"未设置",//群标签1
                            headimg:imageUrl,
                            maxusers:this.groupData.maxusers,
                            name:this.state.nickname,
                            description:this.groupData.description,
                            pbl:true, //是否公开群
                            verify:this.selectIndex
                        };
                        this.setState({status:'loading'});
                        api.HuanXinImGroupUpdate(data,this.changeNicknameSuccess,this.changeNicknameError);
                    }
                }
            }
        }
        else{
            Toast.show("昵称不能为空！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }

    }
    profile= (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('nickNameChange',{name:this.state.nickname});
        this.exitView();
    };

    changeNicknameSuccess = (status, resultCode, message, data) => {
        if (this.type == 'self'){
            api.profile(this.profile, this.profile);
        }else {
            if (this.modifyTheSccess) {
                this.modifyTheSccess({type:'modifyGroupName',name:this.state.nickname,groupId:this.groupData.groupId});
            }
            DeviceEventEmitter.emit('groupNameChange',{name:this.state.nickname,groupId:this.groupData.groupId});
            this.exitView();
        }
        this.setState({status:'content'});
        Toast.show("昵称修改成功！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    changeNicknameError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        if (resultCode == 'is_exist'){
            Toast.show('昵称修改失败,' + message, {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
        }else {
            Toast.show('昵称修改失败', {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
        }
    };

    changeText = (content) => {
        var text = content;
        // var maxLength = 12;
        // if (this.type == 'self'){
        //     maxLength = 12;
        // }else {
        //     maxLength = 30;
        // }
        //
        // if(this.textLenght(text) > maxLength){
        //     text = util.truncatedString(text, maxLength);
        //     Toast.show("最多输入" + maxLength + "个字符！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        // }
        this.setState({nickname:text});
    }

    textLenght = (str) =>{
        var length = 0;
        var strArr = util.emojiStringArrayFrom(str);
        if (strArr && strArr.length) {
            length = strArr.length;
        }
        return length;
    }

    renderView =()=> {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="昵称修改"/>
                <View style={[styles.line,styles.middle,{borderRadius:4,borderWidth:1,borderColor:"#eeeeee",marginTop:50,width:Display.w1(345),height:Display.w1(45),marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                    <TextInput onChangeText={this.changeText}
                        placeholder="请输入新昵称"
                        underlineColor='#32323200'
                        style={{flex: 1,
                            height: 40,
                            fontSize: 16,
                            color:'#999999'}}
                        blurOnSubmit={true}
                        returnKeyType ='done'
                        value={this.state.nickname}
                        maxLength={this.type == 'self' ? 12 : 16}
                    />
                    {/*{*/}
                        {/*this.state.editStatus ?*/}
                            {/*<Image style={{marginLeft:16,width:20, height:20}} source={ require('./img/mine/name/nickOk.png') } />*/}
                            {/*:<Image style={{marginLeft:16,width:20, height:20}} source={ require('./img/mine/name/nickNot.png') } />*/}

                    {/*}*/}
                </View>
                <TextView style={[styles.fontNomal12,{marginTop:6, marginLeft:Display.w1(15)}]}>可输{this.type == 'self' ? '12' : '16'}个字符长度</TextView>
                <View style={{marginTop:30}}>
                </View>
                <View style={[{alignSelf:'center',marginBottom:30,width:constant.WINDOW.width*0.9}]}>
                    <ButtonSubmit onPress={this.changeNickName} label="确认"/>
                </View>

            </View>
        );
    };

    renderContentView =()=>{
        return(
            <View style={[styles.container]}>
                <MultiView status={this.state.status}  renderContentView={this.renderView} />
            </View>
        )
    }

    render() {
        return (
            <UserView view={this.renderContentView} />
        );
    }
}

export default MineNickName;
