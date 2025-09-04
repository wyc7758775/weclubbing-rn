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
} from "react-native";
import styles from '../core/styles';
import TextView from "./TextView";
import Display from "../core/Display";
import TextInput from "./textinput";
import Toast
    from "react-native-root-toast";
import util
    from "../core/util";
const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;
const dismissKeyboard = require('dismissKeyboard');
class AlertInputPopups extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            showAlert:false,
            inputCusName:'',
            data:null,
            userId:null,
            code:null,
            title:"标题",
            placeholder:'请输入',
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
        inputCusName:'',
        confirmButton:null,
        cancelButton:null,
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
        placeholder:PropTypes.string,
        inputCusName:PropTypes.string,
        confirmButton:PropTypes.func,
        cancelButton:PropTypes.func,
    };

    componentDidMount() {
        this.showAlertInputPopups = DeviceEventEmitter.addListener('showAlertInputPopups',this.showAlertInputPopupsReceive);
    }

    componentWillUnmount() {
        this.showAlertInputPopups.remove();
    }

    showAlertInputPopupsReceive = (data) => {
        if (data){
            this.setState({showAlert:true,data:data.item,userId:data.userId,code:data.code,title:data.title,placeholder:data.placeholder})
        }

    }

    cancelTheKeyboard  = () => {
        dismissKeyboard();
    }

    btnCusType =()=> {
        if (this.state.data){
            if (this.state.inputCusName.length > 0 && this.state.inputCusName != ''){
                if (this.state.data.password && this.state.data.password == this.state.inputCusName) {
                    this.setState({showAlert:false,inputCusName:''},()=>{
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LivePalyRoomView",options:{userId:this.state.userId,code:this.state.code,password:this.state.data.password}});
                    })
                }else {
                    Toast.show('密码错误，请重新输入', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            } else {
                Toast.show('密码不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }

    showCusNameInput = () => {
        this.setState({showAlert:false})
    }

    render() {

        return (
            <View>
                {
                   this.state.showAlert ?
                       <TouchableOpacity style={[styles.centerView, {width:screenW, height:screenH, backgroundColor:'#8F8F8F70',zIndex:13}]} activeOpacity={1} onPress={this.cancelTheKeyboard}
                       >
                           <View style={[styles.middle, {width:Display.w1(300), height:Display.w1(200), borderRadius:10, backgroundColor:'#f9f9f9'}]}>
                               <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(30)}]}>
                                   <TextView style={{fontSize:18, color:'#323232'}}>{this.state.title}</TextView>
                               </View>
                               <View style={{marginTop:Display.w1(30)}}>
                                   <TextInput placeholder={this.state.placeholder}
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
                                   <TouchableOpacity style={[styles.centerView, {width:Display.w1(300) / 2, height:Display.w1(50)}]} onPress={this.showCusNameInput}>
                                       <TextView style={{color:'#808080', fontSize:16}}>忽略</TextView>
                                   </TouchableOpacity>
                                   <View style={{width:1, height:Display.w1(30),backgroundColor:'#EEEEEE'}}></View>
                                   <TouchableOpacity style={[styles.centerView, {width:Display.w1(300) / 2, height:Display.w1(50)}]} onPress={this.btnCusType}>
                                       <TextView style={{color:global_mainColor.mainColor, fontSize:16}}>确定</TextView>
                                   </TouchableOpacity>
                               </View>
                           </View>
                       </TouchableOpacity> : null
                }
            </View>

        );
    }
}

export default AlertInputPopups;
