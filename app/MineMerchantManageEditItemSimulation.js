'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, BackHandler,ImageBackground,
    DeviceEventEmitter, PixelRatio
} from 'react-native';
import Toast from "react-native-root-toast";
import PropTypes from 'prop-types';

import styles from "./core/styles";
import util from "./core/util";
import NavView from './core/NavView';
import press from "./core/press";
import api from "./core/api"
import Display from "./core/Display";
import UserView from "./core/UserView";
import TitleBar from './component/TitleBar';
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import MultiView from "./component/multiview";
import Picker from "react-native-picker/index";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class DatePicker1 extends Component<{}> {

    constructor(props) {
        super(props);
        this.init();
        this.state={
            status:'content',
            curSelectStr:this.props.initText,
        }
    }

    init = () => {
        var hours = [];
        var minutes = [];
        var week = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
        for(let i = 0; i < 24; i++){
            hours.push(i + "时");
        }
        for(let i = 0; i< 60; i++){
            minutes.push(i + "分");
        }
        this.timeData = [hours, minutes];
        this.weekData = week;
    }

    static defaultProps = {
        time:null,
        color:'#9574fb',
        fontSize:16,
        onSelect:null,
        initText:'',
        type:0,
        touchCallback:null,
    };

    props : {
        time:any,
        color:PropTypes.string,
        fontSize:PropTypes.number,
        onSelect:PropTypes.func,
        initText:PropTypes.string,
        type:PropTypes.number,
        touchCallback:PropTypes.func,
    };

    onPress = () => {
        var time = new Date();
        var hour = time.getHours() + "时";
        var minute = time.getMinutes() + "分";
        let pickerData = this.props.type == 0 ? this.timeData : this.weekData;
        var selectedValue = this.props.type == 0 ? [hour, minute] : ['星期一'];
        var wheelFlex =  this.props.type == 0 ? [1, 1] : [1];
        
        Picker.init({
            isLoop:true,
            pickerConfirmBtnText: '确认',
            pickerCancelBtnText: '取消',
            pickerTitleText: '',
            pickerFontSize:Platform.OS === 'ios' ? 16 : 20,
            pickerFontColor: [0, 0 ,0, 1],
            pickerConfirmBtnColor: [0, 0 ,0, 1],
            pickerCancelBtnColor: [0, 0 ,0, 1],
            pickerBg: [232, 232, 232, 1],
            pickerToolBarBg: [196, 199, 206, 1],
            pickerData: pickerData,
            selectedValue: selectedValue,
            wheelFlex:wheelFlex,
            onPickerConfirm: (pickedValue, pickedIndex) => {
                if(this.props.onSelect){
                    var str = '';
                    if (this.props.type == 0) {
                        var hour = pickedIndex[0];
                        var min = pickedIndex[1];
                        var strH = hour < 10 ? '0'+hour : hour;
                        var strM = min < 10 ? '0'+min : min;
                        str = strH + ':' + strM;
                    }else if (this.props.type == 1) {
                        str = pickedValue[0];
                    }
                    this.props.onSelect(str);
                }
            },
            onPickerCancel: (pickedValue, pickedIndex) => {
            },
            onPickerSelect: (pickedValue, pickedIndex) => {
            }
        });
        if(this.props.touchCallback){
            this.props.touchCallback();
        }
        Picker.show();
    };

    render() {
        return (
            <View>
                <TouchableOpacity onPress={press.onPress(this.onPress)}>
                    <TextView style={[{color:this.props.color, fontSize:this.props.fontSize}]}>
                        {this.props.initText}
                    </TextView>
                </TouchableOpacity>
            </View>
        );
    }
}

class MineMerchantManageEditItemSimulation extends NavView {

    constructor(props) {
        super(props);

        this.data = '';
        var OnePhone = '';
        var TwoPhone = '';
        var ThressPhone = '';
        var arrayPhone = [];
        if (this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
            var result=this.data.split(",");
            for(var i=0;i<result.length;i++){
                arrayPhone.push(result[i]);
            }
            if(arrayPhone.length>=0){
                OnePhone = arrayPhone[0];
            }
            if(arrayPhone.length>=1){
                TwoPhone = arrayPhone[1];
            }
            if(arrayPhone.length>=2){
                ThressPhone = arrayPhone[2];
            }
        }
        this.type = null;
        if (this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }

        this.onPress = null;
        if (this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }
       
        this.state = {
            context:this.data,
            timeSelectArr:['星期一','星期日','08:00','22:00'],
            selectWeekStart:true,
            selectTimeStart:true,
            OnePhone:OnePhone,
            TwoPhone:TwoPhone,
            ThressPhone:ThressPhone,
        }

    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    selectTime = (str, index) => {
        var arr = this.state.timeSelectArr;
        arr[index] = str;
        var timeStr = this.state.timeSelectArr[0] + '至' + this.state.timeSelectArr[1] + ' ' + this.state.timeSelectArr[2] + '-' + this.state.timeSelectArr[3];
        var selectWeekStart = this.state.selectWeekStart;
        if (index < 2){
            selectWeekStart = (index == 0);
        }

        var selectTimeStart = this.state.selectTimeStart;
        if (index >= 2) {
            selectTimeStart = (index == 2);
        }
        this.setState({timeSelectArr:arr, context:timeStr, selectWeekStart:selectWeekStart, selectTimeStart:selectTimeStart});
    }

    btnSave = () => {
        var content = this.state.context;
        if (this.type == 'phone') {
            var phArray = [];
            var phString = '';
            if(this.state.OnePhone != '' && this.state.OnePhone != undefined){
                phArray.push(this.state.OnePhone);
            }
            if(this.state.TwoPhone != '' && this.state.TwoPhone != undefined){
                phArray.push(this.state.TwoPhone);
            }
            if(this.state.ThressPhone != '' && this.state.ThressPhone != undefined){
                phArray.push(this.state.ThressPhone);
            }
            for(var i = 0;i<phArray.length;i++){
                phString += phArray[i];
                if (i < phArray.length - 1) {
                    phString += ',';
                }
            }
            content = phString;
        }

        var params = {
            type:this.type,
            value:content,
        };

        if (this.onPress) {
            this.onPress(params);
            this.exitView();
        }
    }

    getTypeView = (type) => {
        var view = <View/>
        if (type == 'name') {
            view =
            <View style={[styles.centerView, {height:Display.w1(45), width:screenW, marginTop:20}]}>
                <ImageBackground source={require("./img/mine/login/login_editBg.png")} style ={[styles.center,{width:screenW,height:screenW*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.context} maxLength={200}
                               onChangeText={ (context) => { this.setState({context:context}); } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
                </ImageBackground>
            </View>

        }if (type == 'shortName') {
            view =
                <View style={[styles.centerView, {height:Display.w1(45), width:screenW, marginTop:20}]}>
                    <ImageBackground source={require("./img/mine/login/login_editBg.png")} style ={[styles.center,{width:screenW,height:screenW*48/357}]}>
                        <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                                   value={this.state.context} maxLength={8}
                                   onChangeText={ (context) => { this.setState({context:context}); } }
                                   style={[{flex:1, fontSize: 12, color:'#999999'}]}
                        />
                    </ImageBackground>
                </View>

        }else if (type == 'intro') {
            view =
            <View style={[styles.middle, {height:300, marginTop:Display.w1(10)}]}>
                <View style={styles.bottom}>
                    <TextInput
                               onChangeText={
                                   (context) => {
                                       this.setState({context:context});
                                   }
                               }
                               placeholder={"请文明填写，勿含任何涉及政治、暴力、色情、侮辱等信息"}
                               maxLength={300}
                               multiline={true}
                               underlineColorAndroid="transparent"
                               value={this.state.context}
                               blurOnSubmit={true}
                               returnKeyType ='done'
                               ref={(ref)=>{
                                   this.textInput=ref;
                               }}
                               style={[styles.flex, {width:Display.w1(345), fontSize:12, color:'#323232', textAlignVertical:"top"}]}/>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.context.length+'/300'}</TextView>
                </View>
            </View>
        }else if (type == 'openingTime') {
            var colorWeekStart = this.state.selectWeekStart ? '#2E6DFF' : '#a0a0a0';
            var colorWeekEnd = this.state.selectWeekStart ? '#a0a0a0' : '#2E6DFF';
            var colorTimeStart = this.state.selectTimeStart ? '#2E6DFF' : '#a0a0a0';
            var colorTimeEnd = this.state.selectTimeStart ? '#a0a0a0' : '#2E6DFF';
            view =
                <View>
                    <TextView style={{marginLeft:Display.w1(15), marginTop:Display.w1(15), fontSize:18, fontWeight:'600', color:'#323232'}}>星期</TextView>
                    <View style={[styles.line, styles.center, {marginTop:Display.w1(30)}]}>
                        <View style={[styles.middle]}>
                            <DatePicker1 onSelect={ (str)=>{ this.selectTime(str, 0); } } initText={this.state.timeSelectArr[0]} color={colorWeekStart} fontSize={16} type={1}/>
                            <View style={{marginTop:Display.w1(5), width:Display.w1(90), height:1, backgroundColor:colorWeekStart}}/>
                        </View>
                        <TextView style={{marginLeft:Display.w1(45), marginRight:Display.w1(45), fontSize:16, color:'#a0a0a0'}}>至</TextView>
                        <View style={[styles.middle]}>
                            <DatePicker1 onSelect={ (str)=>{ this.selectTime(str, 1); } } initText={this.state.timeSelectArr[1]} color={colorWeekEnd} fontSize={16} type={1}/>
                            <View style={{marginTop:Display.w1(5), width:Display.w1(90), height:1, backgroundColor:colorWeekEnd}}/>
                        </View>
                    </View>
                    <TextView style={{marginLeft:Display.w1(15), marginTop:Display.w1(40), fontSize:18, fontWeight:'600', color:'#323232'}}>时间</TextView>
                    <View style={[styles.line, styles.center, {marginTop:Display.w1(30)}]}>
                        <View style={[styles.middle]}>
                            <DatePicker1 onSelect={ (str)=>{ this.selectTime(str, 2); } } initText={this.state.timeSelectArr[2]} color={colorTimeStart} fontSize={16} type={0}/>
                            <View style={{marginTop:Display.w1(5), width:Display.w1(90), height:1, backgroundColor:colorTimeStart}}/>
                        </View>
                        <TextView style={{marginLeft:Display.w1(45), marginRight:Display.w1(45), fontSize:16, color:'#a0a0a0'}}>至</TextView>
                        <View style={[styles.middle]}>
                            <DatePicker1 onSelect={ (str)=>{ this.selectTime(str, 3); } } initText={this.state.timeSelectArr[3]} color={colorTimeEnd} fontSize={16} type={0}/>
                            <View style={{marginTop:Display.w1(5), width:Display.w1(90), height:1, backgroundColor:colorTimeEnd}}/>
                        </View>
                    </View>

                </View>
        }else if (type == 'phone') {
            view = 
            <View style ={[styles.flex,styles.middle,styles.marginTop10]}>
            <ImageBackground source={require("./img/mine/login/login_editBg.png")} style ={[styles.center,{width:screenW - 20,height:screenW*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.OnePhone} maxLength={30}
                               onChangeText={ (context) => {
                                    this.setState({OnePhone:context});
                                 } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
            </ImageBackground>
            <ImageBackground source={require("./img/mine/login/login_editBg.png")} style ={[styles.center,{width:screenW - 20,height:screenW*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.TwoPhone} maxLength={30}
                               onChangeText={ (context) => {
                                   this.setState({TwoPhone:context});
                                 } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
            </ImageBackground>
            <ImageBackground source={require("./img/mine/login/login_editBg.png")} style ={[styles.center,{width:screenW - 20,height:screenW*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.ThressPhone} maxLength={30}
                               onChangeText={ (context) => {
                                   this.setState({ThressPhone:context});
                                 } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
            </ImageBackground>
                
            </View>

        }
        return view;
    }

    renderContentView = () => {
        var titleStr = '';
        if (this.type == 'intro') {
            titleStr = '企业介绍';
        }else if (this.type == 'name') {
            titleStr = '企业名称';
        }else if (this.type == 'shortName') {
            titleStr = '企业短名称';
        }else if (this.type == 'openingTime'){
            titleStr = '营业时间';
        }else if (this.type == 'phone'){
            titleStr = '手机号码';
        }
        var typeView = this.getTypeView(this.type);
        var rightView = <TouchableOpacity style={{marginRight:Display.w(32)}} onPress={press.onPress(this.btnSave)}>
            <TextView style={{fontSize:12, color:'#323232'}}>保存</TextView>
        </TouchableOpacity>

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr} rightView={rightView}/>
                {
                    typeView
                }
                {/*<View style={styles.flex}/>*/}
                {/*<View style={[styles.middle]}>*/}
                    {/*<TouchableOpacity style={[styles.centerView, {width: Display.w1(345),*/}
                        {/*height: Display.w1(48),*/}
                        {/*borderRadius: 3,*/}
                        {/*backgroundColor: global_mainColor.mainColor,*/}
                        {/*marginTop:Display.w1(47),*/}
                        {/*marginBottom:Display.w1(36),*/}
                    {/*}]} onPress={press.onPress(this.btnSave)}*/}
                    {/*>*/}
                        {/*<TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>保存</TextView>*/}
                    {/*</TouchableOpacity>*/}
                {/*</View>*/}
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }

}

export default MineMerchantManageEditItemSimulation;