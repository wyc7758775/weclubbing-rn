'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, TouchableOpacity, Image, Dimensions} from 'react-native';

import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import NavView from '../core/NavView';
import UserView from "../core/UserView";
import util from "../core/util";

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import ImageEditor from "../component/ImageEditor";
import TextView from "../component/TextView";

import ScrollView from "../component/scrollview/index";
import TextInput from "../component/textinput/index";
import Display from "../core/Display";
import Divider from "../component/Divider";
import constant from "../core/constant";
import PopupWindow from "../component/PopupWindow";
import ImageCache from "../component/ImageCache";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//头像尺寸
const headImgW = Display.w1(90);
const headImgH = Display.w1(90);

//添加临时名片
class MerchantClerkTempNew extends NavView {

    constructor(props) {
        super(props);


        this.state = {
            status:"content",
            name:'游客',
            position:'',
            headUrl:'',
            company:'',
            phone:'',
            email:'',
            addr:'',
            showCard:false,
        };

    }

    componentDidMount() {
        var show = api.d.user && api.d.user.merchant != 1;
        this.setState({showCard:show});
    }
    componentWillUnmount(){
    }

    btnNewClerk = () => {
        if (this.state.headUrl.length == 0) {
            Toast.show('请上传名片头像', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.name.length == 0) {
            Toast.show('请填写姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        // if (this.state.phone.length == 0) {
        //     Toast.show('请填写电话号码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }

        var params = {};
        params.userId = api.d.user.id;
        params.headimg = this.state.headUrl;
        params.name = this.state.name;
        // params.company = this.state.company;
        // params.phone = this.state.phone;
        // params.email = this.state.email;
        // params.position = this.state.position;
        // params.addr = this.state.addr;
        api.addTemporaryClerk(params, this.addTemporaryClerkSuccess, this.addTemporaryClerkError);

        this.setState({status:'loading'});
    }

    addTemporaryClerkSuccess = (status, resultCode, message, data) => {
        Toast.show('创建成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('ClerkListReload');
        DeviceEventEmitter.emit('MerchantClerkEdit');
        this.setState({status:'content'});
        this.exitView();
    }

    addTemporaryClerkError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('创建失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    changeImgOnPress = () => {
        if(this.state.status == "loading")return;

        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: false,
            CropW: headImgW,
            CropH: headImgH,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err && files.length > 0) {
                var list = [];
                for(var i = 0; i<files.length; i++){
                    list.push(files[i].uri);
                }
                api.uploadImages(list, 'merchant/Clerk', headImgW, headImgH, this.editMediaSuccess, this.editMediaError);
            }
        });
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if (data) {
            for(var i = 0; i < data.length ; i ++) {
                arr.push(this.getUrl(data[i]));
            }
            if (arr.length > 0) {
                this.setState({headUrl:arr[0]});
            }
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    editSave = (key, data) => {
        var s ={};
        s[key] = data;
        this.setState(s);
    };

    setTextInputFocus = (type) => {
        if (!this.refs) {
            return;
        }
        if (type == 'name' && this.textInputNameRef){
            this.textInputNameRef.setFocus();
        }else if (type == 'position' && this.textInputPositionRef) {
            this.textInputPositionRef.setFocus();
        }else if (type == 'company' && this.textInputCompanyRef) {
            this.textInputCompanyRef.setFocus();
        }else if (type == 'phone' && this.textInputPhoneRef) {
            this.textInputPhoneRef.setFocus();
        }
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'新增临时名片'} rightView={this.getPressView('保存', this.btnNewClerk)}/>
                <ScrollView>
                    {/*<View style={{width:Display.w1(345), borderRadius:6, backgroundColor:'#fff', marginLeft:Display.w1(15), marginRight:Display.w1(15), marginTop:10, paddingBottom:Display.w1(10),*/}
                        {/*shadowColor: "rgba(128, 128, 128, 0.2)",*/}
                        {/*shadowOffset: {*/}
                            {/*width: 0,*/}
                            {/*height: 2*/}
                        {/*},*/}
                        {/*shadowRadius: 6,*/}
                        {/*shadowOpacity: 1,*/}
                        {/*elevation:10,*/}
                    {/*}}>*/}
                        {/*{*/}
                            {/*this.state.headUrl ?*/}
                                {/*<TouchableOpacity onPress={press.onPress(this.changeImgOnPress)}>*/}
                                    {/*<Image style={{width:Display.w1(345), height:Display.w1(185), borderTopLeftRadius:6, borderTopRightRadius:6}} source={api.toSource(this.state.headUrl)}/>*/}
                                {/*</TouchableOpacity>*/}
                                {/*:*/}
                                {/*<TouchableOpacity style={[styles.centerView, {width:Display.w1(345), height:Display.w1(185), borderTopLeftRadius:6, borderTopRightRadius:6, backgroundColor:'#a0a0a0'}]}*/}
                                                  {/*onPress={press.onPress(this.changeImgOnPress)}*/}
                                {/*>*/}
                                    {/*<View style={[styles.centerView, {width: Display.w1(190), height: Display.w1(80), borderRadius: 3,*/}
                                        {/*borderWidth: 1, borderColor: "#ffffff", borderStyle: 'dashed'}]}>*/}
                                        {/*<TextView style={{fontSize:16, color:'#ffffff'}}>名片展示背景</TextView>*/}
                                    {/*</View>*/}
                                {/*</TouchableOpacity>*/}
                        {/*}*/}
                        {/*<View style={[styles.line, styles.middle, {width:Display.w1(345), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), marginTop:Display.w1(25)}]}>*/}
                            {/*<TextView style={{fontSize:18, color:'#323232'}}>{this.state.name.length > 0 ? this.state.name : '我的姓名'}</TextView>*/}
                            {/*<TextView style={{marginLeft:Display.w1(10), fontSize:12, color:'#a0a0a0'}}>{this.state.position.length > 0 ? this.state.position : '职位'}</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TextView style={{fontSize:14, color:'#323232'}}>{this.state.phone}</TextView>*/}
                        {/*</View>*/}
                        {/*<TextView style={{marginLeft:Display.w1(15), marginTop:Display.w1(10), fontSize:14, color:'#a0a0a0'}}>{this.state.company}</TextView>*/}
                        {/*<TextView style={{marginLeft:Display.w1(15), fontSize:14, color:'#a0a0a0'}}>{this.state.addr}</TextView>*/}
                    {/*</View>*/}

                    {/*填写模拟*/}
                    <View style={[styles.line, styles.middle, {width:Display.w1(345), height:Display.w1(100), marginTop:Display.w1(10), marginBottom:Display.w1(10), marginLeft:Display.w1(15), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:6,
                        backgroundColor:'#fff',
                        shadowColor: "rgba(0, 0, 0, 0.16)",
                        shadowOffset: {
                            width: 0,
                            height: 1
                        },
                        shadowRadius: 2,
                        shadowOpacity: 1,
                        elevation:5,
                    }]}>
                        {
                            this.state.headUrl.length > 0 ?
                                <Image style={{width:Display.w1(60), height:Display.w1(60), borderRadius:Display.w1(30)}} source={api.toSource(this.state.headUrl)}/>
                                :
                                <View style={{width:Display.w1(60), height:Display.w1(60), borderRadius:Display.w1(30), backgroundColor:'#eeeeee'}}/>
                        }
                        <View style={[styles.center,{height:Display.w1(60), marginLeft:Display.w1(10), flex:1}]}>
                            <View style={[styles.line, styles.middle]}>
                                <TouchableOpacity activeOpacity={0.95} onPress={press.onPress(this.setTextInputFocus, 'name')}>
                                    <TextView style={{width:Display.w1(150), fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.name.length > 0 ? this.state.name : '姓名'}</TextView>
                                </TouchableOpacity>
                                <View style={styles.flex}/>
                                {/*<TouchableOpacity activeOpacity={0.95} onPress={press.onPress(this.setTextInputFocus, 'phone')}>*/}
                                    {/*<TextView style={{fontSize:12, color:'#323232'}}>{this.state.phone.length > 0 ? this.state.phone : '手机号'}</TextView>*/}
                                {/*</TouchableOpacity>*/}
                            </View>
                            {/*<View style={styles.flex}/>*/}
                            {/*<TouchableOpacity activeOpacity={0.95} onPress={press.onPress(this.setTextInputFocus, 'position')}>*/}
                                {/*<TextView style={{width:Display.w1(230), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.position.length > 0 ? this.state.position : '部门/职位'}</TextView>*/}
                            {/*</TouchableOpacity>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TouchableOpacity activeOpacity={0.95} onPress={press.onPress(this.setTextInputFocus, 'company')}>*/}
                                {/*<TextView style={{width:Display.w1(230), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.company.length > 0 ? this.state.company : '公司/单位'}</TextView>*/}
                            {/*</TouchableOpacity>*/}
                        </View>
                    </View>

                    <TextView style={{marginLeft:Display.w1(15), marginTop:Display.w1(30), fontSize:16, color:"#323232"}}>名片头像</TextView>
                    <View style={[styles.line, {marginTop:Display.w1(15), marginLeft:Display.w1(15)}]}>
                        {/*<TouchableOpacity onPress={press.onPress(this.changeImgOnPress)}>*/}
                            {/*{*/}
                                {/*this.state.headUrl.length > 0 ?*/}
                                    {/*<TouchableOpacity onPress={press.onPress(this.changeImgOnPress)}>*/}
                                        {/*<Image style={{width:headImgW, height:headImgH, borderRadius:4, resizeMode:'cover'}} source={api.toSource(this.state.headUrl)}/>*/}
                                    {/*</TouchableOpacity>*/}
                                    {/*:*/}
                                    {/*<TouchableOpacity style={[styles.centerView, {width:headImgW, height:headImgH, borderRadius:4, borderStyle:"solid", borderWidth:1, borderColor:"#a0a0a0"}]}*/}
                                        {/*onPress={press.onPress(this.changeImgOnPress)}*/}
                                    {/*>*/}
                                        {/*<ActionAdd stroke={'#a0a0a0'} strokeWidth={Display.w1(3)} width={Display.w1(30)} height={Display.w1(30)} padding={0}/>*/}
                                    {/*</TouchableOpacity>*/}
                            {/*}*/}
                        {/*</TouchableOpacity>*/}
                        <ImageEditor width={headImgW} height={headImgH} borderRadius={4}
                                     source={api.toSource(this.state.headUrl)} data="headUrl"
                                     onSave={this.editSave} upload={api.uploadFile}
                                     uploadPath="merchant/Clerk"/>
                        <View style={styles.flex}/>
                    </View>
                    <View style={{height:Display.w1(45), marginTop:Display.w1(15)}}>
                        <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15)}]}>
                            <TextView style={[{fontSize:16, color:'#323232'}]}>姓名</TextView>
                            <View style={styles.flex}/>
                            <TextView style={[styles.fontDeep14,{marginRight:Display.w1(15)}]}>{this.state.name}</TextView>
                            {/*<TextInput placeholder="请输入姓名" placeholderTextColor={"#a0a0a0"}*/}
                                        {/*onChangeText={ (value) => { this.setState({name:value}); } }*/}
                                        {/*value={this.state.name}*/}
                                        {/*style={[{textAlign:'left', width:Display.w1(260), fontSize: 14, color:'#323232'}]}*/}
                                        {/*ref={ (ref)=>{*/}
                                            {/*this.textInputNameRef = ref*/}
                                        {/*} }*/}
                            {/*/>*/}
                        </View>
                        <View style={{paddingLeft:Display.w1(15)}}>
                            <Divider backgroundColor={'#eeeeee'}/>
                        </View>
                    </View>
                    {/*<View style={{height:Display.w1(45)}}>*/}
                        {/*<View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15)}]}>*/}
                            {/*<TextView style={[{fontSize:16, color:'#323232'}]}>公司/单位</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TextInput placeholder="请输入公司/单位名字" placeholderTextColor={"#a0a0a0"}*/}
                                       {/*onChangeText={ (value) => { this.setState({company:value}); } }*/}
                                       {/*value={this.state.company}*/}
                                       {/*style={[{textAlign:'left', width:Display.w1(260), fontSize: 14, color:'#323232'}]}*/}
                                       {/*ref={ (ref)=>{*/}
                                           {/*this.textInputCompanyRef = ref*/}
                                       {/*} }*/}
                            {/*/>*/}
                        {/*</View>*/}
                        {/*<View style={{paddingLeft:Display.w1(15)}}>*/}
                            {/*<Divider backgroundColor={'#eeeeee'}/>*/}
                        {/*</View>*/}
                    {/*</View>*/}
                    {/*<View style={{height:Display.w1(45)}}>*/}
                        {/*<View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15)}]}>*/}
                            {/*<TextView style={[{fontSize:16, color:'#323232'}]}>部门/职位</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TextInput placeholder="请输入部门/职位" placeholderTextColor={"#a0a0a0"}*/}
                                       {/*onChangeText={ (value) => { this.setState({position:value}); } }*/}
                                       {/*value={this.state.position}*/}
                                       {/*style={[{textAlign:'left', width:Display.w1(260), fontSize: 14, color:'#323232'}]}*/}
                                       {/*ref={ (ref)=>{*/}
                                           {/*this.textInputPositionRef = ref*/}
                                       {/*} }*/}
                            {/*/>*/}
                        {/*</View>*/}
                        {/*<View style={{paddingLeft:Display.w1(15)}}>*/}
                            {/*<Divider backgroundColor={'#eeeeee'}/>*/}
                        {/*</View>*/}
                    {/*</View>*/}
                    {/*<View style={{height:Display.w1(45)}}>*/}
                        {/*<View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15)}]}>*/}
                            {/*<TextView style={[{fontSize:16, color:'#323232'}]}>手机号</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TextInput placeholder="请输入手机号" placeholderTextColor={"#a0a0a0"}*/}
                                       {/*keyboardType="numeric"*/}
                                       {/*onChangeText={ (value) => { this.setState({phone:value}); } }*/}
                                       {/*value={this.state.phone}*/}
                                       {/*style={[{textAlign:'left', width:Display.w1(260), fontSize: 14, color:'#323232'}]}*/}
                                       {/*ref={ (ref)=>{*/}
                                           {/*this.textInputPhoneRef = ref*/}
                                       {/*} }*/}
                            {/*/>*/}
                        {/*</View>*/}
                        {/*<View style={{paddingLeft:Display.w1(15)}}>*/}
                            {/*<Divider backgroundColor={'#eeeeee'}/>*/}
                        {/*</View>*/}
                    {/*</View>*/}
                    {/*<View style={{height:Display.w1(45)}}>*/}
                        {/*<View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15)}]}>*/}
                            {/*<TextView style={[{fontSize:16, color:'#323232'}]}>邮箱</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TextInput placeholder="请输入邮箱" placeholderTextColor={"#a0a0a0"}*/}
                                       {/*onChangeText={ (value) => { this.setState({email:value}); } }*/}
                                       {/*value={this.state.email}*/}
                                       {/*style={[{textAlign:'left', width:Display.w1(260), fontSize: 14, color:'#323232'}]}*/}
                            {/*/>*/}
                        {/*</View>*/}
                        {/*<View style={{paddingLeft:Display.w1(15)}}>*/}
                            {/*<Divider backgroundColor={'#eeeeee'}/>*/}
                        {/*</View>*/}
                    {/*</View>*/}
                    {/*<View style={{height:Display.w1(45)}}>*/}
                        {/*<View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15)}]}>*/}
                            {/*<TextView style={[{fontSize:16, color:'#323232'}]}>地址</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TextInput placeholder="请选择名片展示公司的地址" placeholderTextColor={"#a0a0a0"}*/}
                                       {/*onChangeText={ (value) => { this.setState({addr:value}); } }*/}
                                       {/*value={this.state.addr}*/}
                                       {/*style={[{textAlign:'left', width:Display.w1(260), fontSize: 14, color:'#323232'}]}*/}
                            {/*/>*/}
                        {/*</View>*/}
                        {/*<View style={{paddingLeft:Display.w1(15)}}>*/}
                            {/*<Divider backgroundColor={'#eeeeee'}/>*/}
                        {/*</View>*/}
                    {/*</View>*/}
                </ScrollView>

                {
                    this.state.showCard ?
                        <PopupWindow onClose={()=>{this.setState({showCard:false})}} visible={this.state.showCard} mOpacity={1} backgroundColor="#40404030">
                            <View style={[styles.absolute,styles.middle,styles.center, {height:Display.w1(369),width:constant.WINDOW.width}]}>
                                <ImageCache thumbnailRatio={1} resizeMode={"contain"} width={Display.w1(300)} height={Display.w1(369)} source={api.toSource("https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/images/tips.png")}></ImageCache>
                                <View style={[styles.absolute,styles.line,styles.middle,{bottom:Display.w1(2)}]}>
                                    <View style={[styles.line,styles.middle]}>
                                        <TouchableOpacity onPress={()=>{
                                            this.setState({showCard:false});
                                            this.openView("MerchantClerkSearch");
                                        }} style={[styles.middle,styles.center]}>
                                            <Image style={{resizeMode:"contain",width:Display.w1(120),height:Display.w1(65)}} source={require("../img/merchant/settledApply.png")}></Image>
                                        </TouchableOpacity>
                                        <View style={{width:Display.w1(30)}}></View>
                                        <TouchableOpacity onPress={()=>{
                                            this.setState({showCard:false});
                                            util.merchantCheckInPage();
                                        }}  style={[styles.middle,styles.center]}>
                                            <Image  style={{resizeMode:"contain",width:Display.w1(120),height:Display.w1(65)}} source={require("../img/merchant/settledButton1.png")}></Image>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </PopupWindow> :null
                }
            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render = () => {
        return (
            <UserView view={this.renderView} />
        );
    };

}


export default MerchantClerkTempNew;
