'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, TouchableOpacity, BackHandler, ListView, Image, Dimensions, DeviceEventEmitter} from 'react-native';
import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../core/styles";
import util from "../core/util";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"

import ScrollView from "../component/scrollview";
import Display from "../core/Display";
import MediaEditor from "../component/MediaEditor";
import MediaEditorGroup from "../component/MediaEditorGroup";
import ButtonText from "../component/ButtonText";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ArrowLeft from "../component/ArrowLeft";
import MultiView from "../component/multiview";
import ActionAdd from "../component/ActionAdd";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import IndustryConstant from "../industry/IndustryConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const DOCS_STATUS_CHECK = 1;
const DOCS_STATUS_UNCHECK = 0;
const DOCS_STATUS_WATI = 2;
const DOCS_STATUS_NOPASS = -1;
const DOCS_STATUS_NONE = 404;

class MerchantChannelEnterFiles extends NavView {

    constructor(props) {
        super(props);

        //证书材料
        this.officeFiles = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.officeFiles){
            this.officeFiles = this.props.navigation.state.params.officeFiles;
        }

        //证书材料
        this.select = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.select){
            this.select = this.props.navigation.state.params.select;
        }

        //this.bIsUpdate = false时，入驻页面使用
        this.bIsUpdate = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bIsUpdate){
            this.bIsUpdate = this.props.navigation.state.params.bIsUpdate;
        }

        this.nature = 1;
        if (this.props.navigation.state.params){
            if(this.props.navigation.state.params.nature != null && this.props.navigation.state.params.nature!=undefined){
                this.nature = this.props.navigation.state.params.nature;
            }
        }
        this.state = {
            status:'content',
            docsStatus:null,       // 0:未审核  1:已审核  -1:不通过  404:未上传 2:待审核
            list:this.officeFiles,
            reason:'',              //拒绝原因
        }
        this.isEdit = false;
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        this.info();
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    componentWillMount(){
    }

    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitComfirmView);
    };

    exitComfirmView =()=>{
        if(this.isEdit)
        {
            util.AlertDialogSave('提示',"此次编辑的照片未保存，是否保存？",this.btnSave, this.exitView);
        }else{
            this.exitView();
        }
    }

    onBackAndroid = () => {
        if(this.isEdit)
        {
            util.AlertDialogSave('提示',"此次编辑的照片未保存，是否保存？",this.btnSave, this.exitView);
            return true;
        }else{
            return false;
        }
    }

    info = () => {
        if (this.bIsUpdate && api.d.user) {
            api.merchantDocsStatus(api.d.user.merchantCode, this.merchantDocsStatusSuccess, this.merchantDocsStatusError);
            this.setState({status:'loading'});
        }
    }

    merchantDocsStatusSuccess= (status, resultCode, message, data) => {
        if (data) {
            var list = [];
            var reason = '';
            for (var i = 0; i < data.list.length; i++) {
                list.push(data.list[i].url)
            }
            reason = data.status == DOCS_STATUS_NOPASS && data.list[0] ? data.list[0].reason : '';
            this.setState({list:list, reason:reason, docsStatus:data.status});
        }
        this.setState({status:'content'});
    }

    merchantDocsStatusError= (status, resultCode, message, data) => {
        Toast.show('获取证书详情失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    check = (src) => {
        var des = [];
        for(var i = 0; i < src.length; i ++){
            if(src[i]) {
                des.push(src[i]);
            }
            if(des && des.length >= 9){
                break;
            }
        }
        return des;
    };

    btnSave = () => {
        if(this.select && !this.bIsUpdate){
            this.select(this.state.list)
            this.exitView();
        }
        if (this.bIsUpdate) {
            var docs = JSON.stringify(this.state.list);
            api.merchantDocsUpdate(docs, this.merchantDocsUpdateSuccess, this.merchantDocsUpdateError);
            this.setState({status:'loading'});
        }
    }

    merchantDocsUpdateSuccess = (status, resultCode, message, data) => {
        Toast.show('更新证书成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('merchantDocsUpdate');
        MessagePushServiceReceive.messageReq();
        this.setState({status:'content', docsStatus:DOCS_STATUS_UNCHECK});
    }

    merchantDocsUpdateError = (status, resultCode, message, data) => {
        Toast.show('更新证书失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    getListViewSource = (list, length, index) => {
        var list = list;
        let src = [];
        var ll = [];
        for(var i = 0; i < list.length ; i++){
            var url = list[i].trim();
            if (url.length > 0) {
                var uri = api.toUrl(url);
                src.push(url);
                ll.push({index: ll.length, url: list[i], source: {uri: uri}});
            }
            if(ll.length >= length){
                break;
            }
        }
        if(list.length < length){
            ll.push({index:-1, uri:null, source:null});
        }
        if (index == 0) {
            this.srcBg = src;
        }else if (index == 1) {
            this.srcEnv = src;
        }else if (index == 2) {
            this.srcOther = src;
        }

        let lls = this.ds.cloneWithRows(ll);
        return lls;
    }



    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    renderContentView = () => {
        var strStatus = '';
        if (this.state.docsStatus == DOCS_STATUS_CHECK) {
            strStatus = '证书审核通过';
        }else if (this.state.docsStatus == DOCS_STATUS_UNCHECK) {
            strStatus = '证书未审核';
        }else if (this.state.docsStatus == DOCS_STATUS_WATI) {
            strStatus = '证书待审核';
        }else if (this.state.docsStatus == DOCS_STATUS_NOPASS) {
            strStatus = '证书审核未通过';
        }else if (this.state.docsStatus == DOCS_STATUS_NONE) {
            strStatus = '未上传证书';
        }
        var rightView = <ButtonText labelStyle={{color:'#323232'}} label={'审核标准'} onPress={()=>{
            this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})
        }}/>;

        let nature = 1;
        let title = '营业执照备案';
        if(this.nature != null && this.nature !=undefined){
            nature = this.nature;
            title = this.nature == 1?'营业执照备案':'个人身份证正反面'
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getMyBackView()} titleView={'上传证书'} rightView={rightView}/>
                <ScrollView>
                    <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), marginTop:Display.w1(15)}]}>
                        <TextView style={styles.fontTitle18}>{title}</TextView>
                    </View>
                    {
                        this.state.docsStatus !== null ?
                            <TextView style={{fontSize:16, color:'#f60b15', marginTop:Display.w1(15), marginLeft:Display.w1(15)}}>{strStatus}</TextView>
                            :null
                    }
                    {
                        this.state.docsStatus == DOCS_STATUS_NOPASS && this.state.list[0] && this.bIsUpdate && this.state.reason && this.state.reason.length > 0 ?
                            <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>拒绝原因:{this.state.reason}</TextView>
                            </View>
                            :
                            null
                    }
                    {/*<View style={[styles.centerView, {width:Display.w1(375), height:Display.w1(230)}]}>*/}
                        {/*<View style={{padding:Display.w1(5), borderRadius:4, width:Display.w1(345), height:Display.w1(200),*/}
                            {/*shadowColor: "#000000",*/}
                            {/*shadowOffset: { width: 0, height: 0 },*/}
                            {/*shadowOpacity: 1,*/}
                            {/*shadowRadius: 6,*/}
                            {/*elevation: 10,*/}
                        {/*}}>*/}
                            {/*<TouchableOpacity style={[styles.centerView, styles.flex, {borderWidth:1, borderRadius:4, borderColor:'#a0a0a0', borderStyle:'dashed'}]}>*/}
                                {/*<ActionAdd stroke={global_mainColor.mainColor} width={Display.w1(20)} height={Display.w1(20)}/>*/}
                                {/*<TextView style={{color:global_mainColor.mainColor, fontSize:14, marginTop:Display.w1(15)}}>上传营业执照</TextView>*/}
                            {/*</TouchableOpacity>*/}
                        {/*</View>*/}
                    {/*</View>*/}
                    <View style={{margin:Display.w1(15)}}>
                        <MediaEditorGroup
                            data={this.state.list} size={9} mediaType={'image'}
                            onSave={(arr) =>{ this.setState({list:arr})}} upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/album"/>
                    </View>
                    <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(15)}}>图片要求</TextView>
                    {
                        nature == 1?
                            <View>
                                <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15), marginTop:Display.w1(8)}}>1、营业执照地址需与添加的门店地址一致</TextView>
                                <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>2、仅支持营业执照原件，不支持复印件</TextView>
                                <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>3、照片需清晰、完整，露出国徽和印章</TextView>
                            </View>:
                            <View>
                                <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15), marginTop:Display.w1(8)}}>1、证件正反面照片需清晰,完整</TextView>
                            </View>
                    }

                </ScrollView>
                <TouchableOpacity style={[styles.centerView, {width: Display.w1(345), height: Display.w1(44), borderRadius: 3, backgroundColor: global_mainColor.mainColor, marginLeft:Display.w1(15), marginBottom:Display.w1(20)}]}
                                  onPress={press.onPress(this.btnSave)}
                >
                    <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>保存</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default MerchantChannelEnterFiles;