"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,DeviceEventEmitter
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import MultiView from "../component/multiview/index";
import TextInput from "../component/textinput/index";
import Display from "../core/Display";
import Toast from "react-native-root-toast";
import api from "../core/api";
import ButtonSubmit from "../component/ButtonSubmit";
import TitleBar from "../component/TitleBar";

class MerchantClerkOccasionEditInfo extends NavView {

    constructor(props) {
        super(props);

        this.callback = null;
        this.data = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.callback){
            this.callback = this.props.navigation.state.params.callback;
        }

        if(this.props.navigation.state.params && this.props.navigation.state.params.data){
            this.data = this.props.navigation.state.params.data;
        }

        this.state = {
            status:'content',
            name:this.data ? this.data.groupName:"",
        };

    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    getCodeSuccess =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        DeviceEventEmitter.emit("MerchantOccasionReLoad");
        Toast.show("编辑成功！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        this.callback();
        this.exitView();
    }

    getCodeError =(status, resultCode, message, data)=>{
        Toast.show("提交失败！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        this.setState({status:"content"});
    }

    submit = () => {
        var param = {};
        if(this.state.name == null || this.state.name == undefined || this.state.name.length == 0){
            Toast.show("名称为空！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        this.setState({status:"loading"});
        param.id = this.data.id;
        param.groupName = this.state.name;
        api.clerk_situation_eidt(param,this.getCodeSuccess,this.getCodeError);
    };

    renderContentView =()=> {

        return (
            <View>
                <TitleBar leftView={this.getBackView()} titleView={"编辑场合名称"}/>
                <View style={[{margin:Display.w1(15)}]}>
                    <View style={[styles.line,styles.middle,{borderRadius:6,backgroundColor:"#FAFAFA",height:Display.w1(46)}]}>
                        <TextInput onChangeText={(content) => { this.setState({name: content}) }}
                                   placeholder="请输入场合名称" underlineColor='#32323200'
                                   placeholderTextColor={"#a0a0a0"}
                                   style={[{ flex: 1,
                                       height: 40,
                                       fontSize: 14,
                                       color:'#a0a0a0',}]}
                                   value={this.state.name}/>
                    </View>
                    <View style={styles.paddingTop30}>
                        <ButtonSubmit onPress={this.submit} label="提交"/>
                    </View>
                </View>
            </View>



        );
    }

    render (){
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}

export default MerchantClerkOccasionEditInfo;