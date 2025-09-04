import {
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import React, {Component} from "react";
import PropTypes from "prop-types";
import PopupWindow from "../../component/PopupWindow";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import press from "../../core/press";
import api from "../../core/api";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

const dismissKeyboard = require('dismissKeyboard');

export default class GroupPopupWindow extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            showAlert: false,
            alertData: null,
        }
    }

    static defaultProps = {
        onPressSure:null,
        onPressCancel:null,
    };

    props : {
        onPressSure:PropTypes.func,
        onPressCancel:PropTypes.func,
    };

    componentDidMount() {

    }

    componentWillUnmount() {
    }

    openAlert =(data)=> {
        this.setState({showAlert:data.showAlert,alertData:data});
    }

    onPressSure =()=> {
        const { onPressSure } = this.props;
        if (onPressSure) {
            onPressSure();
        }
        this.setState({showAlert:false});
    }

    downAlert =()=> {
        this.setState({showAlert:false});
    }

    render() {
        const { alertData, showAlert } = this.state;
        let title = alertData && alertData.title ? alertData.title : '温馨提示';
        let content = alertData && alertData.content ? alertData.content : '';
        let sureText = alertData && alertData.sureText ? alertData.sureText : '确定';
        let cancelText = alertData && alertData.cancelText ? alertData.cancelText : '忽略';
        let fontSize = alertData && alertData.fontSize ? alertData.fontSize : 15;
        return (
            <PopupWindow visible={showAlert} mOpacity={1} backgroundColor="transparent" onClose={this.downAlert}>
                <View style={[styles.centerView, {width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.6)'}]}>
                    <View style={[styles.middle]}>
                        <View style={[styles.middle, {width:Display.w1(280), minHeight: Display.w1(160), borderRadius:12, backgroundColor:'#fff', marginTop:Display.w1(35)}]}>
                            <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(50)}]}>
                                <TextView style={{fontSize:16, color:'#37424D', fontWeight:'500'}}>{title}</TextView>
                            </View>
                            <View style={[{width:'100%',padding:Display.w1(20),marginTop:Display.w1(4)}]}>
                                <TextView style={{fontSize:fontSize, color:'#37424D', lineHeight:20, textAlign:'center'}}>{content}</TextView>
                            </View>
                            <View style={styles.flex}/>
                            <View style={{width:Display.w1(260), height:1, backgroundColor:'#EEEEEE'}}></View>
                            <View style={[styles.line, styles.centerView, {height:Display.w1(44)}]}>
                                <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={this.downAlert}>
                                    <TextView style={{color:'#27292B', fontSize:16}}>{cancelText}</TextView>
                                </TouchableOpacity>
                                <View style={{width:1, height:Display.w1(20), backgroundColor:'#EEEEEE'}}></View>
                                <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={this.onPressSure}>
                                    <TextView style={{color:'#2E6DFF', fontSize:16}}>{sureText}</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={[styles.absolute,styles.centerView,{width:Display.w1(70),height:Display.w1(70),backgroundColor:'#ffffff', borderRadius: Display.w1(35)}]}>
                            <Image source={require("../image/icon_smallbell.png")} style={{width:Display.w1(40),height:Display.w1(40)}}></Image>
                        </View>
                    </View>
                </View>
            </PopupWindow>
        );
    }
}
