import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import liveApi from "../../../../service";
import styles from "../../../../../core/styles";
import Display from "../../../../../core/Display";
import TextView from "../../../../../component/TextView";
import PropTypes from "prop-types";
import MySwtich
    from "../../../../../component/MySwtich";
import AlertPopups
    from "../../../../../component/AlertPopups";
import api
    from "../../../../../core/api";
import Toast
    from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class LivePrivatePosters extends PureComponent {

    constructor(props) {
        super(props);

        const { roomDetailsData } = this.props;
        let isPrivate = 0;
        if (roomDetailsData && roomDetailsData.isPrivate) {
            isPrivate =  parseInt(roomDetailsData.isPrivate);
        }
        let Password = roomDetailsData && roomDetailsData.password ? roomDetailsData.password : '';
        this.state = {
            isPrivate: isPrivate,
            Password: Password,
            bShowCusNameInput: false
        }
        this.inputTxt = '';
    }

    componentDidMount() {}

    openRules = () => {

    }

    openPassword = () => {
        this.setState({bShowCusNameInput:true});
    }

    check_validate = (val) => {
        //定义正则表达式部分
        if(val === "" || val ==null){
            return false;
        }
        if(!isNaN(val)){
            //对于空数组和只有一个数值成员的数组或全是数字组成的字符串，isNaN返回false，例如：‘123‘、[]、[2]、[‘123‘],isNaN返回false,
            //所以如果不需要val包含这些特殊情况，则这个判断改写为if(!isNaN(val) && typeof val === ‘number‘ )
            let result = (val.toString()).indexOf(".");
            if(result != -1) {
                return false;
            } else {
                return true;
            }
        } else{
            return false;
        }
    }

    btnChoose = (text) => {
        const { roomDetailsData } = this.props;
        let roomId = roomDetailsData && roomDetailsData.id ? roomDetailsData.id : '';
        if (text && text != ''){
            this.inputTxt = text;
            let boolNum = this.check_validate(text);
            if (boolNum){
                if (text.length >= 3 && text.length <= 6) {
                    let params = {
                        chatroomId:roomId,
                        isPrivate:1,
                        password:text,
                    };
                    api.setChatroomPrivate(params, this.setChatroomPrivateSuccess, this.setChatroomPrivateError);
                }else {
                    Toast.show('密码必须大于等于三位数，小于等于六位数', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            } else {
                Toast.show('密码只能由3～6位纯数字构成', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }

        } else {
            Toast.show('密码不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    setChatroomPrivateSuccess = (status, resultCode, message, data)=> {
        DeviceEventEmitter.emit('ChangeLivePassword',null);
        this.setState({bShowCusNameInput:false,isPrivate:1,Password:this.inputTxt},()=>{
            Toast.show('设置成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    setChatroomPrivateError = (status, resultCode, message, data)=> {
        this.setState({bShowCusNameInput:false,isPrivate:0},()=>{
            Toast.show('关闭失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    downPassword  = () => {
        const { roomDetailsData } = this.props;
        let roomId = roomDetailsData && roomDetailsData.id ? roomDetailsData.id : '';
        let params = {
            chatroomId:roomId,
            isPrivate:0,
        };
        api.setChatroomPrivate(params, this.downChatroomPrivateSuccess, this.downChatroomPrivateError);
    }

    downChatroomPrivateSuccess = (status, resultCode, message, data)=> {
        DeviceEventEmitter.emit('ChangeLivePassword',null);
        this.setState({bShowCusNameInput:false,isPrivate:0,Password:''},()=>{
            Toast.show('关闭成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    downChatroomPrivateError = (status, resultCode, message, data)=> {
        console.warn(status, resultCode, message, data);
        this.setState({bShowCusNameInput:false,isPrivate:1},()=>{
            Toast.show('关闭失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    openPosters =()=>{
        const { roomDetailsData, merchantData } = this.props;
        let userCode = api.d.user ? api.d.user.code : "";
        let merchantCode = merchantData && merchantData.code ? merchantData.code : '';
        let channelCode = merchantData && merchantData.code ? merchantData.code : '';
        let roomId = roomDetailsData && roomDetailsData.id ? roomDetailsData.id : '';
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"ShareLiveRoomPoster", options:{clerk_code:userCode, merchantCode:merchantCode, channelCode:channelCode, roomId:roomId}});
    }

    render() {
        const { exitOnPress } = this.props;
        return (
            <View style={[{width: screenW, height: Display.w1(72), marginTop: Display.w1(10)}]}>
                <View style={[styles.flex,{height: Display.w1(72),paddingLeft: Display.w1(56), paddingRight: Display.w1(56),}]}>
                    <View style={[styles.flex, styles.line, styles.middle, {height: Display.w1(36)}]}>
                        <TextView style={[{fontSize: 12, color: '#ffffff'}]}>直播间私密房间</TextView>
                        <View style={styles.flex}/>
                        <MySwtich
                            checkedColor={global_mainColor.mainColor}
                            unCheckColor={'#e6e6e6'}
                            borderColor={'#e6e6e6'}
                            state={this.state.isPrivate}
                            onCheckChangeListener={(isCheck)=>{
                                if (isCheck){
                                    this.openPassword();
                                }else{
                                    this.downPassword();
                                }
                            }}
                        />
                    </View>
                    <View style={[styles.flex, styles.line, styles.middle, {height: Display.w1(36)}]}>
                        <TextView style={[{fontSize: 12, color: '#ffffff'}]}>编辑直播间分享海报</TextView>
                        <TouchableOpacity style={[styles.center,{width: Display.w1(21), height: Display.w1(21), marginLeft: Display.w1(8)}]} onPress={()=>{ this.openPosters() }}>
                            <Image source={require("../../image/icon_write.png")} style={{width: Display.w1(16), height: Display.w1(16)}}/>
                        </TouchableOpacity>
                    </View>
                </View>
                {this.state.bShowCusNameInput ? <AlertPopups showoPopup={this.state.bShowCusNameInput} title={'密码设置'} placeholder={this.state.Password ? this.state.Password  : '请输入0~6位密码'} cancelButton={()=>{ this.setState({bShowCusNameInput:false}) }} maxLength={6} confirmButton={this.btnChoose}/> : null}
            </View>
        );
    }
}

LivePrivatePosters.propTypes = {
    roomDetailsData: PropTypes.object,
    merchantData: PropTypes.object,
}

LivePrivatePosters.defaultProps = {
    roomDetailsData: null,
    merchantData: null,
}
