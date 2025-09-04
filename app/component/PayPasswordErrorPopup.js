/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Dimensions, Easing, TouchableOpacity, Platform, NativeModules, Animated} from "react-native";

import styles from "../core/styles";
import TextView from "./TextView";
import press from '../core/press';
import Display from '../core/Display';
import util from '../core/util';

const {width, height} = Dimensions.get('window');
const durTime = 300;

let deviceHeight = Platform.OS === 'android' && (Dimensions.get('window').height / Dimensions.get('window').width > 1.8) ? height + 2 * NativeModules.StatusBarManager.HEIGHT :  height

class PayPasswordErrorPopup extends Component<{}> {

    constructor(props) {
        super(props);
        
        this.bHide = true;
        this.refresh = false;
        this.state = {
            opacity: new Animated.Value(0),
            bShow:false,
        };
    }

    static defaultProps = {
        onPressAngain: null,
        onPressReset: null,
    };

    props : {
        onPressAngain:PropTypes.func,
        onPressReset:PropTypes.func,
    };

    componentDidUpdate(){
        if (this.bHide == false && this.refresh == true){
            this.show();
            this.refresh = false;
        }
    }

    tryAngain=()=>{
        if (this.props.onPressAngain){
            this.props.onPressAngain();
        }
    }

    resetPayPsw=()=>{
        if (this.props.onPressReset){
            this.props.onPressReset();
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
        this.setState({bShow:!this.state.bShow});
    }

    render() {
        if (this.bHide){
            return null;
        }
        this.bHide = false;

        return(
            <Animated.View style={[{opacity:this.state.opacity}]}>
                <View style={[styles.container, styles.center, styles.middle, {backgroundColor:'#00000060', height:deviceHeight}]}>
                    <View style={{width:Display.w1(280), height:Display.w1(124), borderRadius:12, backgroundColor:"#ffffff"}}>
                        <View style={[styles.centerView, {flex:1, width:'100%'}]}>
                            <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#37424D'}}>支付密码错误，请重试</TextView>
                        </View>
                        <View style={{width:Display.w1(248), height:0.5, backgroundColor:'#EEEEEE', marginLeft:Display.w1(16)}}/>
                        <View style={[styles.editLine, {height:Display.w1(44)}]}>
                            <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={press.onPress(this.resetPayPsw)}>
                                <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#37424D'}}>忘记密码</TextView>
                            </TouchableOpacity>
                            <View/>
                            <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={press.onPress(this.tryAngain)}>
                                <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#2E6DFF'}}>重试</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Animated.View>
        );
    }
}
export default PayPasswordErrorPopup;