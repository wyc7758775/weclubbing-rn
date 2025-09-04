'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,Image,TouchableOpacity} from 'react-native';

import styles from "./core/styles";
import api from "./core/api";
import util from "./core/util";
import press from "./core/press";
import Display from "./core/Display";

import CircularImage from "./component/CircularImage";
import TextView from "./component/TextView";

import Cert from './Cert';
import NavView from "./core/NavView";
import MineNickName from "./MineNickName";

class UserMine extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            user:{
                id:this.props.userId,
                source:require('./img/mine.png'),
                name:'--',
                nickname:'--',
                sex:'--',
                phone:'--',
                birthday: '--',
                vip:0,
                lv:1,
                credit:false,
            }, certList:[]
        };

    }

    static defaultProps = {
        width: 68,
        height: 68,
        userId:null,
        data:null,
        more:false,
    };

    props : {
        width: PropTypes.number,
        height: PropTypes.number,
        userId:PropTypes.number,
        data:any,
        more:PropTypes.bool,
    };

    componentDidMount() {
        if(this.props.data == null){
            this.info();
        } else {
            this.setState({user:this.reset(this.props.data)});
            this.certCheck();
        }
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    certCheck = () => {
        this.timer && clearTimeout(this.timer);
        this.timer = setTimeout(() => {this.cert();}, 1000);
    };

    cert = () => {
        this.type = null;
        let user = this.props.data  ? this.props.data : this.state.user;
        let userId = user.id;
        let certList = user.certList;
        if(certList == null){
            let userId = this.props.data  ? this.props.data.id : this.state.user.id;
            api.authcCertList(userId, this.type, this.certSuccess, this.certError);
        }
    };

    certSuccess = (status, resultCode, message, data) => {
        this.setState({certList:data});
    };

    certError = (status, resultCode, message, data) => {
        this.certCheck();
    };

    info = () => {
        api.personalInfo(this.props.userId, this.infoSuccess);
    };

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({user:this.reset(data)});
        }
    };

    reset = (data) => {
        var d = Object.assign({}, data);
        d.source = api.toSource(d.headimg);
        d.age = new Date().getFullYear() - util.date(d.birthday).getFullYear() ;
        return d;
    }

    render() {
        let user = this.props.data ? this.reset(this.props.data) : this.state.user;
        let certList = user.certList && user.certList.length > 0 ? user.certList : this.state.certList;
        let certs = Cert.authc(certList, '#ffffff');
        if(certs.length == 0){
            certs.push(
                <TouchableOpacity key="item0" onPress={press.onPress(this.openView,'MineAuthc')}>
                <Image style={{marginLeft:10,width:52, height:20}} source={require('./img/mine/wrenzheng1.png')}/>
                </TouchableOpacity>
            );
        }
        return (
            <TouchableOpacity style={[styles.line,styles.middle,styles.flex,{marginRight:Display.w1(15),marginLeft:Display.w1(15)}]} onPress={press.onPress(this.openView,'MineProfile')}>
                <View style={[styles.center]}>
                    <TouchableOpacity onPress={press.onPress(()=>{ this.openView('MineNickName', {nickname:user.nickname}); })}>
                        <TextView style={[styles.fontTitle18]}>{user.nickname}</TextView>
                    </TouchableOpacity>
                    <TextView style={[{marginTop:Display.w1(10),fontSize:12, color:'#a0a0a0',}]}>tel:{user.phone}</TextView>
                </View>
                <View style={styles.flex}></View>
                <CircularImage source={user.source}  width={Display.w1(60)} height={Display.w1(60)}/>
            </TouchableOpacity>
        )
    }
}

export default UserMine;
