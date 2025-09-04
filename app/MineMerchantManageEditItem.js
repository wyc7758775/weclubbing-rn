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
import ButtonText from "./component/ButtonText";

import Picker from "react-native-picker/index";
import IndustryConstant from "./industry/IndustryConstant";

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

const introMaxLen = 200;

class MineMerchantManageEditItem extends NavView {

    constructor(props) {
        super(props);

        this.data = '';
        var OnePhone = '';
        var TwoPhone = '';
        var ThressPhone = '';
        var arrayPhone = [];
        var timeSelectArr = ['星期一','星期日','08:00','22:00'];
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

        if (this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
            if (this.type == 'phone') {
                var result=this.data.split(",");
                for(var i = 0; i < result.length; i++){
                    arrayPhone.push(result[i]);
                }
                if(arrayPhone[0]){
                    OnePhone = arrayPhone[0];
                }
                if(arrayPhone[1]){
                    TwoPhone = arrayPhone[1];
                }
                if(arrayPhone[2]){
                    ThressPhone = arrayPhone[2];
                }
            }
            if (this.type == 'openingTime') {
                var resultWeek = this.data.split(" ");
                if (resultWeek) {
                    if (resultWeek[0]) {
                        var weekDayArr = resultWeek[0].split("至");
                        if (weekDayArr[0]) {
                            timeSelectArr[0] = weekDayArr[0];
                        }
                        if (weekDayArr[1]) {
                            timeSelectArr[1] = weekDayArr[1];
                        }
                    }
                    if (resultWeek[1]) {
                        var timeArr = resultWeek[1].split("-");
                        if (timeArr[0]) {
                            timeSelectArr[2] = timeArr[0];
                        }
                        if (timeArr[1]) {
                            timeSelectArr[3] = timeArr[1];
                        }
                    }
                }
            }
            if (this.type == 'intro' && this.data) {
                var introArr = util.truncatedString(this.data, introMaxLen);
                if (introArr && introArr.length > 0) {
                    this.data = introArr;
                }
            }
        }

        var shortName = '';
        if (this.props.navigation.state.params.shortName)
        {
            shortName = this.props.navigation.state.params.shortName;
        }

        this.state = {
            shortName:shortName,
            context:this.data,
            timeSelectArr:timeSelectArr,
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
            if(this.state.OnePhone.length > 0){
                phArray.push(this.state.OnePhone);
            }
            if(this.state.TwoPhone.length > 0){
                if (this.state.TwoPhone !== this.state.OnePhone) {
                    phArray.push(this.state.TwoPhone);
                }
            }
            if(this.state.ThressPhone.length > 0){
                if (this.state.ThressPhone !== this.state.OnePhone && this.state.ThressPhone !== this.state.TwoPhone) {
                    phArray.push(this.state.ThressPhone);
                }
            }

            if (phArray.length == 0) {
                Toast.show('请填写联系方式！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            for(var i = 0; i < phArray.length; i++){
                phString += phArray[i];
                if (i < phArray.length - 1) {
                    phString += ',';
                }
            }
            content = phString;
        }

        if (this.type == 'name') {
            var paramsName = {
                item:'name',
                value:content,
            };
            this.setState({status:'loading'});
            api.bizMerchantEditItem(paramsName,
                (status, resultCode, message, data) => {
                    this.saveNameItemSuccess('name', status, resultCode, message, data);
                },
                (status, resultCode, message, data) => {
                    this.saveNameItemError('name', status, resultCode, message, data);
                });

            var paramsShortName = {
                item:'shortName',
                value:this.state.shortName,
            };
            this.setState({status:'loading'});
            this.isSaveName = true;
            this.isSaveShortName = true;
            api.bizMerchantEditItem(paramsShortName,
                (status, resultCode, message, data) => {
                    this.saveNameItemSuccess('shortName', status, resultCode, message, data);
                },
                (status, resultCode, message, data) => {
                    this.saveNameItemError('shortName', status, resultCode, message, data);
                });
        }else{
            if (this.onPress) {
                this.onPress(content);
            }
            this.exitView();
            // var params = {
            //     item:this.type,
            //     value:content,
            // };
            // this.setState({status:'loading'});
            // api.bizMerchantEditItem(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }
    }

    bizMerchantEditItemSuccess = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('MerchantManageEdit');
        this.setState({status:'content'});
        Toast.show('编辑成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.exitView();
    }

    bizMerchantEditItemError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('编辑失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    saveNameItemSuccess = (type, status, resultCode, message, data) => {
        if (type == 'name') {
            this.isSaveName = false;
        }else {
            this.isSaveShortName = false;
        }

        if (!this.isSaveName && !this.isSaveShortName) {
            DeviceEventEmitter.emit('MerchantManageEdit');
            this.setState({status:'content'});
            Toast.show('编辑成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.exitView();
        }
    }

    bizMerchantEditItemError = (type, status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('编辑失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    getTypeView = (type) => {
        var view = <View/>
        if (type == 'name') {
            view =
            <View style={[{width:screenW, marginTop:10, paddingLeft:Display.w1(15)}]}>
                <TextView style={{fontSize:16, color:'#323232'}}>企业名称</TextView>
                <View style ={{width:Display.w1(345), height:Display.w1(90), borderRadius:3, borderWidth:1, borderColor:"#eeeeee"}}>
                    <TextInput underlineBottom={5} placeholder={"请填写全称（必填）"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.context} maxLength={20}
                               onChangeText={ (context) => { this.setState({context:context}); } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
                </View>
                <TextView style={{fontSize:16, color:'#323232', marginTop:Display.w1(10)}}>企业简称</TextView>
                <ImageBackground source={require("./img/mine/login/login_editBg.png")} style ={[styles.center,{width:screenW-Display.w1(20),height:(screenW-Display.w1(20))*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.shortName} maxLength={8}
                               onChangeText={ (context) => { this.setState({shortName:context}); } }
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
                <View>
                    <TextView style={{fontSize:14, color:'#000000', marginLeft:Display.w1(16), marginTop:Display.w1(24)}}>店铺简介</TextView>
                        <View style={[styles.bottom,{borderWidth:0.5,borderColor:"#EEEEEE",borderRadius:8, marginTop:Display.w1(12), width:Display.w1(343), height:Display.w1(200), marginLeft:Display.w1(16)}]}>
                            <TextInput
                                       onChangeText={
                                           (context) => {
                                               this.setState({context:context});
                                           }
                                       }
                                       placeholder={"请填写简介"}
                                       maxLength={introMaxLen}
                                       multiline={true}
                                       autoFocus={true}
                                       underlineColorAndroid="transparent"
                                       value={this.state.context}
                                       blurOnSubmit={true}
                                       returnKeyType ='done'
                                       ref={(ref)=>{
                                           this.textInput=ref;
                                       }}
                                       style={[styles.flex, {width:Display.w1(343), fontSize:12, color:'#323232', textAlignVertical:"top"}]}/>
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginBottom:Display.w1(16), marginRight:Display.w1(8)}}>{this.state.context.length+'/'+introMaxLen}</TextView>
                    </View>
                </View>
        }else if (type == 'openingTime') {
            var colorWeekStart = this.state.selectWeekStart ? global_mainColor.mainColor : '#a0a0a0';
            var colorWeekEnd = this.state.selectWeekStart ? '#a0a0a0' : global_mainColor.mainColor;
            var colorTimeStart = this.state.selectTimeStart ? global_mainColor.mainColor : '#a0a0a0';
            var colorTimeEnd = this.state.selectTimeStart ? '#a0a0a0' : global_mainColor.mainColor;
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
            <View style ={[styles.center,{borderWidth:1,borderRadius:4,borderColor:"#eeeeee",width:screenW - 20,height:screenW*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.OnePhone} maxLength={11}
                               keyboardType="numeric"
                               autoFocus={true}
                               onChangeText={ (context) => {
                                   var re = /^[0-9]*$/;
                                   if(re.test(context)){
                                       this.setState({OnePhone:context});
                                   }else{
                                      if(!re.test(this.state.OnePhone)){
                                          this.setState({OnePhone:""});
                                          Toast.show('不能包含数字以外的字符，请重新编写！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                      }
                                   }

                                 } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
            </View>
            <View style ={[styles.center,{borderWidth:1,borderRadius:4,borderColor:"#eeeeee",width:screenW - 20, marginTop:Display.w1(10),height:screenW*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.TwoPhone} maxLength={11}
                               keyboardType="numeric"
                               onChangeText={ (context) => {
                                   var re = /^[0-9]*$/;
                                   if(re.test(context)){
                                       this.setState({TwoPhone:context});
                                   }else{
                                       if(!re.test(this.state.TwoPhone)){
                                           this.setState({TwoPhone:""});
                                           Toast.show('不能包含数字以外的字符，请重新编写！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                       }
                                   }

                                 } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
            </View>
            <View style ={[styles.center,{borderWidth:1,borderRadius:4,borderColor:"#eeeeee",width:screenW - 20, marginTop:Display.w1(10),height:screenW*48/357}]}>
                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                               value={this.state.ThressPhone} maxLength={11}
                               keyboardType="numeric"
                               onChangeText={ (context) => {
                                   var re = /^[0-9]*$/;
                                   if(re.test(context)){
                                       this.setState({ThressPhone:context});
                                   }else{
                                       if(!re.test(this.state.ThressPhone)){
                                           this.setState({ThressPhone:""});
                                           Toast.show('不能包含数字以外的字符，请重新编写！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                       }
                                   }
                                 } }
                               style={[{flex:1, fontSize: 12, color:'#999999'}]}
                    />
            </View>
                
            </View>

        }
        return view;
    }

    renderContentView = () => {
        var titleStr = '';
        var bShowAuditStandard = false;
        if (this.type == 'intro') {
            titleStr = '企业介绍';
            bShowAuditStandard = true;
        }else if (this.type == 'name') {
            titleStr = '企业名称';
        }else if (this.type == 'shortName') {
            titleStr = '企业短名称';
        }else if (this.type == 'openingTime'){
            titleStr = '营业时间';
        }else if (this.type == 'phone'){
            titleStr = '手机号码';
            bShowAuditStandard = true;
        }
        var typeView = this.getTypeView(this.type);
        // var rightView = <TouchableOpacity style={{marginRight:Display.w(32)}} onPress={press.onPress(this.btnSave)}>
        //     <TextView style={{fontSize:12, color:'#323232'}}>保存</TextView>
        // </TouchableOpacity>
        // var rightView = <ButtonText labelStyle={{color:'#323232'}} label={'审核标准'} onPress={()=>{
        //     this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})
        // }}/>;
        var rightView = <TouchableOpacity style={{paddingHorizontal:Display.w1(16)}} onPress={press.onPress(this.btnSave)}>
            <TextView style={{fontSize:14, color:'#2E6DFF'}}>保存</TextView>
        </TouchableOpacity>

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr} rightView={rightView}/>
                {
                    typeView
                }
                <View style={styles.flex}/>
                <View style={[styles.middle, {paddingTop:Display.w1(20), paddingBottom:Display.w1(10)}]}>
                    <TouchableOpacity style={[styles.editLine]} onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})} )}>
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>点击查看平台</TextView>
                        <TextView style={{fontSize:12, color:'#2E6DFF'}}>《审核标准》</TextView>
                    </TouchableOpacity>
                </View>
                {/*{*/}
                    {/*bShowAuditStandard ?*/}
                        {/*<View style={[styles.middle]}>*/}
                            {/*<TouchableOpacity style={[styles.centerView, {width: Display.w1(345),*/}
                                {/*height: Display.w1(48),*/}
                                {/*borderRadius: 3,*/}
                                {/*backgroundColor: global_mainColor.mainColor,*/}
                                {/*marginBottom:Display.w1(36),*/}
                            {/*}]} onPress={press.onPress(this.btnSave)}*/}
                            {/*>*/}
                                {/*<TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>保存</TextView>*/}
                            {/*</TouchableOpacity>*/}
                        {/*</View>*/}
                        {/*:null*/}
                {/*}*/}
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

export default MineMerchantManageEditItem;
