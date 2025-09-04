/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
} from "react-native";
import styles from '../core/styles';
import TextView from "./TextView";
import Display from "../core/Display";
import TextInput from "./textinput";
import PopupWindow
    from "./PopupWindow";
const dismissKeyboard = require('dismissKeyboard');
class AlertPopups extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            inputCusName:''
        };

    }

    static defaultProps = {
        image:null,
        imageWidth:32,
        imageHeight:32,
        tintColor:undefined,
        resizeMode:'contain',
        title:"标题",
        placeholder:'请输入',
        description:"",
        descriptionArr:null,
        padding:8,
        maxLength:30,
        inputCusName:'',
        confirmButton:null,
        cancelButton:null,
        showoPopup: false,
    };

    props : {
        padding:PropTypes.number,
        description:PropTypes.string,
        descriptionArr:any,
        data:any,
        title:PropTypes.string,
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        onPressArrow:PropTypes.func,
        arrow:PropTypes.bool,
        maxLength:PropTypes.number,
        placeholder:PropTypes.string,
        inputCusName:PropTypes.string,
        confirmButton:PropTypes.func,
        cancelButton:PropTypes.func,
        showoPopup:PropTypes.bool,
    };




    cancelTheKeyboard  = () => {
        dismissKeyboard();
    }

    btnCusType =()=> {
        this.props.confirmButton(this.state.inputCusName);
    }

    showCusNameInput = () => {
        this.props.cancelButton();
    }

    render() {
        const {showoPopup } = this.props;
        return (
            <PopupWindow visible={showoPopup} mOpacity={1} backgroundColor="transparent" onClose={()=>{  }}>
                <View style={[styles.centerView, {width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.6)'}]}>
                    <View style={[styles.middle, {width:Display.w1(300), height:Display.w1(200), borderRadius:10, backgroundColor:'#f9f9f9'}]}>
                        <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(30)}]}>
                            <TextView style={{fontSize:18, color:'#323232'}}>{this.props.title}</TextView>
                        </View>
                        <View style={{marginTop:Display.w1(30)}}>
                            <TextInput placeholder={this.props.placeholder}
                                       placeholderTextColor={"#a0a0a0"}
                                       value={this.state.inputCusName}
                                       maxLength={this.props.maxLength}
                                       onChangeText={ (context) => {
                                           this.setState({inputCusName:context});
                                       } }
                                       style={[{borderWidth:1,
                                           borderRadius:6,
                                           borderColor:'#EEEEEE',
                                           fontSize: 14,
                                           color:'#999999',
                                           backgroundColor:'#fff',
                                           width:Display.w1(260),
                                           height:Display.w1(30),
                                           padding: 5}]}
                                       onSubmitEditing={()=>{
                                           dismissKeyboard();
                                       }}
                                       blurOnSubmit={false}
                            />
                        </View>
                        <View style={styles.flex}></View>
                        <View style={{width:Display.w1(260), height:1,backgroundColor:'#EEEEEE'}}></View>
                        <View style={[styles.line, styles.centerView]}>
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(300) / 2, height:Display.w1(50)}]} onPress={this.showCusNameInput}>
                                <TextView style={{color:'#808080', fontSize:16}}>取消</TextView>
                            </TouchableOpacity>
                            <View style={{width:1, height:Display.w1(30),backgroundColor:'#EEEEEE'}}></View>
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(300) / 2, height:Display.w1(50)}]} onPress={this.btnCusType}>
                                <TextView style={{color:'#2E6DFF', fontSize:16}}>确定</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </PopupWindow>
            // <TouchableOpacity style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70',zIndex:13}]} activeOpacity={1} onPress={this.cancelTheKeyboard}
            // >
            //
            // </TouchableOpacity>
        );
    }
}

export default AlertPopups;
