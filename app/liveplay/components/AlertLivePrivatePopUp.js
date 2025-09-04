/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    BackHandler,
    DeviceEventEmitter,
    Dimensions,
    Keyboard,
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import TextInput from "../../component/textinput";
import PopupWindow from "../../component/PopupWindow";
import Toast from "react-native-root-toast";
const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;
const dismissKeyboard = require('dismissKeyboard');
class AlertLivePrivatePopUp extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            showAlert:false,
            inputCusName:'',
            data:null,
            keyBoardHeight:0,
            title:"标题",
            errortitle:"",
            showError:false,
            placeholder:'请输入',
        };

    }

    static defaultProps = {
        visible:null,
        exitLive:null,
        determine:null,
    };

    props : {
        visible:PropTypes.func,
        exitLive:PropTypes.func,
        determine:PropTypes.func,
    };

    componentWillMount() {
        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow.bind(this));
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide.bind(this));
    }

    componentWillUnmount() {
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
    }

    _keyboardDidShow(e) {
        if (e && e.endCoordinates.screenY && e.endCoordinates.screenY > 0) {
            let h = screenH - e.endCoordinates.screenY;
            this.setState({
                keyBoardHeight: h,
            });
        }
    }

    _keyboardDidHide() {
        this.setState({
            keyBoardHeight: 0,
        });
    }

    cancelTheKeyboard  = () => {
        dismissKeyboard();
    }

    btnCusType =()=> {
        const { determine } = this.props;
        if (this.state.data){
            if (this.state.inputCusName.length > 0 && this.state.inputCusName != ''){
                if (this.state.data.password && this.state.data.password == this.state.inputCusName) {
                    this.setState({showAlert:false,inputCusName:''},()=>{
                        determine(this.state.data);
                    })
                }else {
                        this.setState({showError:true,errortitle:'密码错误，请重新输入!'});
                }
            } else {
                this.setState({showError:true,errortitle:'密码不能为空!'});
            }
        }
        this.cancelTheKeyboard();
    }

    showAlertView = (data) => {
        this.setState({showAlert:true,data:data});
    }

    cancelTheShow = () => {
        const { exitLive } = this.props;
        this.setState({showAlert:true},()=>{
            exitLive();
        });
    }

    render() {
        const { visible , exitLive, determine } = this.props;
        return (
            <PopupWindow visible={this.state.showAlert}
                         mOpacity={1}
                         backgroundColor="#000000"
            >
                <View style={[styles.middle, {width:Display.w1(300), height:Display.w1(200), borderRadius:10, backgroundColor:'#f9f9f9',marginTop:this.state.keyBoardHeight > 0 ? -150 : 0}]}>
                    <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(30)}]}>
                        <TextView style={{fontSize:18, color:'#323232'}}>房间密码</TextView>
                    </View>
                    <View style={{marginTop:Display.w1(30)}}>
                        <TextInput placeholder={'请输入0~6位密码'}
                                   placeholderTextColor={"#a0a0a0"}
                                   value={this.state.inputCusName}
                                   maxLength={6}
                                   onChangeText={ (context) => { this.setState({inputCusName:context}); } }
                                   style={[{
                                       borderWidth:1,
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
                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(300) / 2, height:Display.w1(50)}]} onPress={this.cancelTheShow}>
                            <TextView style={{color:'#808080', fontSize:16}}>取消</TextView>
                        </TouchableOpacity>
                        <View style={{width:1, height:Display.w1(30),backgroundColor:'#EEEEEE'}}></View>
                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(300) / 2, height:Display.w1(50)}]} onPress={this.btnCusType}>
                            <TextView style={{color:global_mainColor.mainColor, fontSize:16}}>确定</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                {/*提示密码错误*/}
                {
                    this.state.showError ?
                        <TextView style={{color:'#ffffff', fontSize:16,marginTop:30}}>{this.state.errortitle}</TextView> : null
                }
            </PopupWindow>
        );
    }
}

export default AlertLivePrivatePopUp;
