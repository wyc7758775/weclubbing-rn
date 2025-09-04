/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Dimensions, Easing, TouchableOpacity, Image, Animated} from "react-native";
import Toast from "react-native-root-toast";

import styles from "../core/styles";
import Display from "../core/Display";
import press from '../core/press';
import util from '../core/util';

import TextInput from "./textinput";
import TextView from "./TextView";

const {width, height} = Dimensions.get('window');
const durTime = 300;

class CustomNumPopup extends Component<{}> {

    constructor(props) {
        super(props);
        
        this.bHide = true;
        this.refresh = false;
        this.state = {
            opacity: new Animated.Value(0),
            bShow:false,
            content:'0',
        };
    }

    static defaultProps = {
        onPress: null,
        maxLength:7,
    };

    props : {
        onPress:PropTypes.func,
        maxLength:PropTypes.number,
    };

    componentDidUpdate(){
        if (this.bHide == false && this.refresh == true){
            this.show();
            this.refresh = false;
        }
    }

    btnSure=()=>{
        if (this.props.onPress){
            var money = parseInt(this.state.content)/100;
            if (money > 0){
                this.props.onPress(money);
                this.showPopup();
            }
        }
    }

    show = () => {
        this.bHide = false;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            ),
        ]).start();
    }

    hide = () => {
        this.bHide = true;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
        ]).start(()=>{
            this._refresh();
        });
    }

    showPopup = () =>{
        if(this.bHide){
            this.bHide = false;
            this._refresh();
        }else{
            this.hide();
        }
    }
    
    _refresh = () =>{
        this.refresh = true;
        this.setState({bShow:!this.state.bShow, content:'0'});
    }

    _setGoldContent = (content) =>{
        var num = util.phoneString(content);
        if (num.length == 0){
            num = '0';
        }
        this.setState({content: num})
    }

    render() {
        if (this.bHide){
            return null;
        }
        this.bHide = false;

        return(
            <Animated.View style={[{opacity:this.state.opacity}]}>
                <TouchableOpacity style={[styles.container, styles.middle, {backgroundColor:'#8F8F8F70', height:height}]} onPress={press.onPress( ()=>{ this.showPopup(); } )}>
                    <View style={[{width:width, marginTop:height*0.3, borderWidth:0, backgroundColor:"#ffffff"}]}>
                        <View style={[styles.line, styles.middle, {height:70}]}>
                            <TextView style={{color:'#0e0e0e', fontSize:16, margin:20}}>自定义:</TextView>
                            <TextInput style={styles.edit} onChangeText={this._setGoldContent}
                                       keyboardType="numeric"
                                       autoFocus={true}
                                       maxLength={this.props.maxLength}
                                       placeholder="请输入购买的金币数量"/>
                            <TouchableOpacity style={[styles.centerView, {backgroundColor:'#9573fb', width:60, height:40, borderRadius:6, margin:20}]} onPress={this.btnSure}>
                                <TextView style={{color:'#0e0e0e', fontSize:16}}>确定</TextView>
                            </TouchableOpacity>
                        </View>
                        <View style={[styles.line, styles.middle, {paddingLeft:20, marginBottom:10}]}>
                            <TextView style={{color:'#0e0e0e', fontSize:16}}>金币:</TextView>
                            <Image style={{marginLeft:10, marginRight:10, width:Display.h(80), height:Display.h(80), resizeMode:'stretch'}} source={require('../img/mine/GoldCoins.png')} />
                            <TextView style={{color:'#fea01e', fontSize:16}}>{this.state.content}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    }
}
export default CustomNumPopup;