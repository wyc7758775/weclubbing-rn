/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Dimensions,
} from "react-native";
import Toast from "react-native-root-toast";

import styles from '../core/styles';
import TextView from "./TextView";
import Display from "../core/Display";
import press from "../core/press";

import PopupWindow from "./PopupWindow";
import TextInput from "./textinput";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

const dismissKeyboard = require('dismissKeyboard');

class AlertInput extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            showAlert:false,
            inputText:'',
        };

    }

    static defaultProps = {
        title:"标题",
        placeholder:'请输入',
        onPressSure:null,
        maxLength:100,
        bShowMaxLength:false,
    };

    props : {
        title:PropTypes.string,
        placeholder:PropTypes.string,
        onPressSure:PropTypes.func,
        maxLength:PropTypes.number,
        bShowMaxLength:PropTypes.bool,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    btnCusType =()=> {
        if (this.props.onPressSure) {
            this.props.onPressSure(this.state.inputText);
        }
        this.setState({showAlert:false})
    }

    showInput = (text) => {
        if (text) {
            this.setState({inputText:text});
        }else {
            this.setState({inputText:''});
        }
        this.setState({showAlert:!this.state.showAlert});
    }

    render() {
        return (
            <PopupWindow visible={this.state.showAlert} mOpacity={1} backgroundColor="transparent" onClose={()=>{this.setState({showAlert:false});}}>
                <TouchableOpacity style={[styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70'}]} activeOpacity={1} onPress={this.cancelTheKeyboard}
                >
                    <View style={[styles.middle, {width:Display.w1(280), height:Display.w1(160), borderRadius:12, backgroundColor:'#fff'}]}>
                        <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(20)}]}>
                            <TextView style={{fontSize:16, color:'#323232', fontWeight:'500'}}>{this.props.title}</TextView>
                        </View>
                        <View style={[styles.centerView, {flex:1}]}>
                            <View style={[styles.editLine, {borderWidth:1, borderRadius:6, borderColor:'#EEEEEE', backgroundColor:'#fff', width:Display.w1(260), paddingHorizontal: 5}]}>
                                <TextInput placeholder={this.props.placeholder}
                                           placeholderTextColor={"#a0a0a0"}
                                           value={this.state.inputText}
                                           autoFocus={true}
                                           onChangeText={ (context) => { this.setState({inputText:context}); } }
                                           maxLength={this.props.maxLength}
                                           style={{width:Display.w1(200), height:Display.w1(42), fontSize: 16, color:'#37424D'}}
                                           onSubmitEditing={()=>{
                                               dismissKeyboard();
                                           }}
                                           blurOnSubmit={false}
                                />
                                {
                                    this.props.bShowMaxLength ?
                                        <View style={{marginLeft:Display.w1(8)}}>
                                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.inputText.length+'/'+this.props.maxLength}</TextView>
                                        </View>
                                        :null
                                }
                            </View>
                        </View>
                        {/*<View style={{width:Display.w1(260), height:1, backgroundColor:'#EEEEEE'}}></View>*/}
                        <View style={[styles.line, styles.centerView, {height:Display.w1(44)}]}>
                            <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={press.onPress(this.showInput)}>
                                <TextView style={{color:'#808080', fontSize:16}}>取消</TextView>
                            </TouchableOpacity>
                            <View style={{width:1, height:Display.w1(30), backgroundColor:'#EEEEEE'}}></View>
                            <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={press.onPress(this.btnCusType)}>
                                <TextView style={{color:global_mainColor.mainColor, fontSize:16}}>确定</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </PopupWindow>
        );
    }
}

export default AlertInput;
