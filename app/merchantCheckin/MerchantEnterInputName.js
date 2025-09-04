'use strict';

import React from 'react';
import {
    View, TouchableOpacity, Dimensions, ImageBackground, DeviceEventEmitter, Image
} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import Display from "../core/Display";
import UserView from "../core/UserView";
import TitleBar from '../component/TitleBar';
import TextView from "../component/TextView";
import TextInput from "../component/textinput/index";
import MultiView from "../component/multiview/index";
import ModelAlert from "../component/ModelAlert";
import Toast from "react-native-root-toast";
import api from "../core/api";
import util from "../core/util";

import IndustryConstant from "../industry/IndustryConstant";
import CheckinConstant from "./CheckinConstant";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MerchantEnterInputName extends NavView {

    constructor(props) {
        super(props);

        var name = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.name)
        {
            name = this.props.navigation.state.params.name;
        }
        var shortName = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.shortName)
        {
            shortName = this.props.navigation.state.params.shortName;
        }

        this.checkinType = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.checkinType)
        {
            this.checkinType = this.props.navigation.state.params.checkinType;
        }

        this.nameReason = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.nameReason)
        {
            this.nameReason = this.props.navigation.state.params.nameReason;
        }
        this.nameAudit = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.nameAudit)
        {
            this.nameAudit = this.props.navigation.state.params.nameAudit;
        }
        this.shortNameAudit = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.shortNameAudit)
        {
            this.shortNameAudit = this.props.navigation.state.params.shortNameAudit;
        }
        this.shortNameReason = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.shortNameReason)
        {
            this.shortNameReason = this.props.navigation.state.params.shortNameReason;
        }

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }

        this.bIsEdit = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bIsEdit)
        {
            this.bIsEdit = this.props.navigation.state.params.bIsEdit;
        }

        this.state = {
            name:name,
            shortName:shortName,
        }

    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    showAuditDetail = (type) => {
        if (this.alertRef) {
            if (type == 'name') {
                if (this.nameAudit == CheckinConstant.auditStatusFail) {
                    this.alertRef.show({sureText:'确定', cancelText:'取消', title:'审核不通过', description:this.nameReason});
                }
            } else if (type == 'shortName') {
                if (this.shortNameAudit == CheckinConstant.auditStatusFail) {
                    this.alertRef.show({sureText:'确定', cancelText:'取消', title:'审核不通过', description:this.shortNameReason});
                }
            }
        }
    }

    btnSave = () => {

        let sBufferBlank = this.state.name.replace(/\ +/g, "");
        if (sBufferBlank.length == ''  || sBufferBlank.trim()=="" || this.state.name == null || this.state.name == undefined || this.state.name == "") {
            Toast.show('企业全称不能为空！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        // if(this.state.name == null || this.state.name == undefined || this.state.name == ""){
        //     Toast.show('企业全称不能为空！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }

        if(this.state.name && this.state.name.length > util.maxMerchantNameLength){
            Toast.show('企业全称长度超过限制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        let shortName = this.state.shortName;
        if(this.state.shortName == null || this.state.shortName == undefined){
            shortName = '';
        }

        if (this.onPress && !this.bIsEdit) {
            this.onPress(this.state.name, shortName);
            this.exitView();
        }else if (this.bIsEdit) {
            var paramsName = {
                item:'name',
                value:this.state.name,
            };
            this.setState({status:'loading'});
            api.bizMerchantEditItem(paramsName,
                (status, resultCode, message, data) => {
                    var paramsShortName = {
                        item:'shortName',
                        value:shortName,
                    };
                    api.bizMerchantEditItem(paramsShortName,
                        (status, resultCode, message, data) => {
                            this.bizMerchantEditItemSuccess(status, resultCode, message, data);
                        },
                        (status, resultCode, message, data) => {
                            this.bizMerchantEditItemError(status, resultCode, message, data)
                        });
                },
                (status, resultCode, message, data) => {
                    this.bizMerchantEditItemError(status, resultCode, message, data)
                });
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

    renderContentView = () => {
        var rightView = <TouchableOpacity style={{paddingHorizontal:Display.w1(16)}} onPress={press.onPress(this.btnSave)}>
            <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>保存</TextView>
        </TouchableOpacity>

        let name = this.state.name ? this.state.name : '';
        let shortName = this.state.shortName ? this.state.shortName : '';

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'企业名称'} rightView={rightView}/>
                <View style={[{width:screenW, marginTop:Display.w1(10)}]}>
                    <View style={[styles.editLine]}>
                        <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(15)}}>企业全称</TextView>
                        {
                            this.nameAudit == CheckinConstant.auditStatusFail || this.nameAudit == CheckinConstant.auditStatusFail?
                                <TouchableOpacity style={[styles.editLine, {marginLeft:Display.w1(4)}]} onPress={press.onPress(this.showAuditDetail, 'name')}>
                                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../img/icon/icon_circle_question.png')}/>
                                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                </TouchableOpacity>
                                :null
                        }
                    </View>
                    <View style ={[styles.center, {width:Display.w1(345), height:Display.w1(48), marginLeft:Display.w1(15), marginTop:Display.w1(15), borderRadius:6, borderWidth:1, borderColor:"#eeeeee"}]}>
                        <TextInput underlineBottom={5} placeholder={"请填写全称（必填）"} placeholderTextColor={"#a0a0a0"}
                                   value={name} maxLength={util.maxMerchantNameLength}
                                   autoFocus={true}
                                   onChangeText={ (context) => { this.setState({name:context}); } }
                                   style={[{fontSize: 12, color:'#323232'}]}
                        />
                        <View style={[styles.absolute, styles.center, {height:'100%', bottom:0, right: 5}]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{name.length+'/'+util.maxMerchantNameLength}</TextView>
                        </View>
                    </View>
                </View>
                {/*365无需输入简称*/}
                {
                    this.checkinType && this.checkinType == CheckinConstant.personal365 ?
                        null
                        :
                        <View style={[{width:screenW, marginTop:Display.w1(20)}]}>
                            <View style={[styles.editLine]}>
                                <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(15)}}>企业简称</TextView>
                                {
                                    this.shortNameAudit == CheckinConstant.auditStatusFail || this.shortNameAudit == CheckinConstant.auditStatusFail?
                                        <TouchableOpacity style={[styles.editLine, {marginLeft:Display.w1(4)}]} onPress={press.onPress(this.showAuditDetail, 'shortName')}>
                                            <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../img/icon/icon_circle_question.png')}/>
                                            <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                        </TouchableOpacity>
                                        :null
                                }
                            </View>
                            <View style ={[styles.center, {width:Display.w1(345), height:Display.w1(48), marginLeft:Display.w1(15), marginTop:Display.w1(15), borderRadius:6, borderWidth:1, borderColor:"#eeeeee"}]}>
                                <TextInput underlineBottom={5} placeholder={"简称方便名称过长时展示（选填）"} placeholderTextColor={"#a0a0a0"}
                                           value={shortName} maxLength={8}
                                           onChangeText={ (context) => { this.setState({shortName:context}); } }
                                           style={[{fontSize: 12, color:'#323232'}]}
                                />
                                <View style={[styles.absolute, styles.center, {height:'100%', bottom:0, right: 5}]}>
                                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{shortName.length+'/'+8}</TextView>
                                </View>
                            </View>
                        </View>
                }
                <View style={[styles.middle, {paddingTop:Display.w1(20), paddingBottom:Display.w1(10)}]}>
                    <TouchableOpacity style={[styles.editLine]} onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})} )}>
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>点击查看平台</TextView>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《审核标准》</TextView>
                    </TouchableOpacity>
                </View>
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} bShowCancel={false}/>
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

export default MerchantEnterInputName;
