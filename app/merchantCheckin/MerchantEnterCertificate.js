'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler,DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import UserView from "../core/UserView";
import util from "../core/util";

import ScrollView from "../component/scrollview";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import IndustryConstant from "../industry/IndustryConstant";
import CheckinProcessImageBgView from "./moduleView/CheckinProcessImageBgView";
import MediaEditorGroup from "../component/MediaEditorGroup";
import MerchantHeadImgUploadView from "./moduleView/MerchantHeadImgUploadView";
import CheckBoxButton from "../component/CheckBoxButton";
import MerchantCertificateUploadView from "./moduleView/MerchantCertificateUploadView";
import MerchantCommitmentLetterView from "./moduleView/MerchantCommitmentLetterView";

import CheckinConstant from "./CheckinConstant";
import CheckinPictureExample from "./CheckinPictureExample";
import MineMerchantManage from "../MineMerchantManage";
import constant from "../core/constant";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//资质填写(只在入驻流程的时候进来，返回后不再进入该页)普通企业，品牌厂家，个人，公共事务
class MerchantEnterCertificate extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            albumBg:[],
            checkinType:'',
            data:null,
            selectNature:1,
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
        this.bDataCompletion = false;
    }

    componentDidMount() {
        this.setState({status:'loading'});
        api.merchantInfoAuditEvent(this.merchantInfoSuccess, this.merchantInfoError);
    }

    componentWillUnmount() {
        if (this.goBackKey) {
           this.props.navigation.goBack(this.goBackKey);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            let checkinType = CheckinConstant.getCheckinType(data);
            let nature = CheckinConstant.isMerchantNature(data);
            this.setState({checkinType:checkinType, data:data, selectNature:nature});
        }
        this.setState({status:'content'});
    }

    merchantInfoError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    modeViewSetStateFunc = () => {
        var bDataCompletion1 = this.bDataCompletion;
        this.checkDataCompletion();
        if (bDataCompletion1 != this.bDataCompletion) {
            this.setState({status:'content'});
        }
    }

    getModeViewData = () => {
        var headimg = '';
        var docs = [];
        var bSelectCommitment = false;
        if (this.headImgRef) {
            headimg = this.headImgRef.getImage();
        }
        if (this.certificateRef) {
            var infoData = this.certificateRef.getData();
            if (this.state.selectNature == 0) {
                if (infoData.idcard_front.length > 0) {
                    docs.push(infoData.idcard_front);
                }
                if (infoData.idcard_back.length > 0) {
                    docs.push(infoData.idcard_back);
                }
            }else {
                if (infoData.docs.length > 0) {
                    docs = infoData.docs;
                }
            }
        }

        if (this.commitmentRef) {
            bSelectCommitment = this.commitmentRef.getCurSelectStatus();
        }

        return {headimg:headimg, docs:docs, bSelectCommitment:bSelectCommitment};
    }

    //检查数据是否填写完整
    checkDataCompletion = () => {
        this.bDataCompletion = false;
        var headimg = this.getModeViewData().headimg;
        //头像
        if (headimg.length == 0) {
            return {type:'headimg', result:false};
        }

        //宣传图
        if (this.state.albumBg.length == 0) {
            return {type:'albumBg', result:false};
        }

        //执照
        var docs = this.getModeViewData().docs;
        if (this.state.selectNature == 0) {
            if (!docs || docs.length < 2) {
                return {type:'docs', result:false};
            }
            if (!docs[0] || !docs[1]) {
                return {type:'docs', result:false};
            }
        }else {
            if (!docs || docs.length == 0) {
                return {type:'docs', result:false};
            }
        }

        //合法经营承诺书
        var bSelectCommitment = this.getModeViewData().bSelectCommitment;
        if (!bSelectCommitment && this.state.selectNature == 0) {
            return {type:'commitment', result:false};
        }

        //企业入驻协议
        if (this.checkBoxRef) {
            if (!this.checkBoxRef.getCurSelectStatus()) {
                return {type:'checkBox', result:false};
            }
        }
        this.bDataCompletion = true;
        return {type:'', result:true};
    }

    btnSubmit = () => {
        var checkData = this.checkDataCompletion();
        if (!checkData.result) {
            //头像
            if (checkData.type == 'headimg') {
                Toast.show('请上传头像', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //宣传图
            if (checkData.type == 'albumBg') {
                Toast.show('请上传宣传图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //执照
            if (checkData.type == 'docs') {
                var docs = this.getModeViewData().docs;
                if (this.state.checkinType == CheckinConstant.official) {
                    Toast.show('请上传邀请函', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                } else if (this.state.selectNature == 0) {
                    if (!docs[0]) {
                        Toast.show('请上传身份证正面照', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }else if (!docs[1]) {
                        Toast.show('请上传身份证反面照', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                } else {
                    Toast.show('请上传营业执照', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                return;
            }

            //合法经营承诺书
            if (checkData.type == 'commitment' && this.state.selectNature == 0) {
                Toast.show('请勾选合法经营承诺书', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //企业入驻协议
            if (checkData.type == 'checkBox') {
                Toast.show('请勾选企业入驻协议', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }else {
            var headimg = this.getModeViewData().headimg;
            var docs = this.getModeViewData().docs;

            var params = {
                headimg:headimg,
                docs:util.jsonStringify(docs),
                albumBg:util.jsonStringify(this.state.albumBg),
                nature:this.state.selectNature,
                items:'headimg,docs,albumBg,nature',
            };
            this.setState({status:'loading'});
            api.bizMerchantEditData(params, this.bizMerchantEditDataSuccess, this.bizMerchantEditDataError);
        }
    }

    bizMerchantEditDataSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        this.popMainMine(constant.BUSINESS);
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    bizMerchantEditDataError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    setNature = (nature) => {
        this.setState({selectNature:nature}, this.modeViewSetStateFunc);
    }

    getTopTabView = () => {
        //企业入驻，不包含公共事务
        if (this.state.checkinType == CheckinConstant.merchant) {
            var bMerchantSelect = this.state.selectNature == 1;
            var bPersonalSelect = this.state.selectNature == 0;
            return (
                <View style={[styles.editLine, {width:'100%', height:Display.w1(36)}]}>
                    <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress(this.setNature, 1)}>
                        <TextView style={{fontSize:bMerchantSelect ? 16 : 14, color:bMerchantSelect ? global_mainColor.mainColor : '#37424D', fontWeight:bMerchantSelect ? '500' : '400'}}>企业入驻</TextView>
                        {
                            bMerchantSelect ?
                                <View style={{width:Display.w1(16), height:2, backgroundColor:global_mainColor.mainColor, borderRadius:10}}/>
                                :null
                        }
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress(this.setNature, 0)}>
                        <TextView style={{fontSize:bPersonalSelect ? 16 : 14, color:bPersonalSelect ? global_mainColor.mainColor : '#37424D', fontWeight:bPersonalSelect ? '500' : '400'}}>个人入驻</TextView>
                        {
                            bPersonalSelect ?
                                <View style={{width:Display.w1(16), height:2, backgroundColor:global_mainColor.mainColor, borderRadius:10}}/>
                                :null
                        }
                    </TouchableOpacity>
                </View>
            );
        }else {
            return null
        }
    }

    renderContentView = () => {
        // var rightView = <ButtonText labelStyle={{color:'#323232'}} label={'充值券'} onPress={()=>{this.openView('MerchantEnterTicket', {onPress:this.setTicketCode, ticketCode:this.ticketCode, location:this.state.location})}}/>;
        var rightView = <ButtonText labelStyle={{color:'#808080', fontSize:14}} label={'审核标准'} onPress={()=>{
            this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})
        }}/>;
        var merchantTypeName = CheckinConstant.getCheckinTypeStr(this.state.checkinType).merchantName;

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'企业信息'} rightView={rightView}/>
                {
                    this.getTopTabView()
                }
                <ScrollView style={{backgroundColor:'#f6f6f6'}}>
                    {/*图片背景*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                        <CheckinProcessImageBgView checkinType={this.state.checkinType}/>
                    </View>
                    {/*头像*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                        <MerchantHeadImgUploadView checkinType={this.state.checkinType} onSetStateFunc={this.modeViewSetStateFunc}
                                                   ref={(ref)=>{
                                                        if (ref) {
                                                            this.headImgRef = ref;
                                                        }}
                                                   }
                            />
                    </View>
                    {/*宣传图*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                        <View style={[styles.editLine, {marginLeft:Display.w1(16), marginVertical:Display.w1(14)}]}>
                            <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/merchant/checkinCategory.png')}/>
                            <TextView style={{fontSize:16, color:'#37424D', marginLeft:Display.w1(12)}}>{merchantTypeName}宣传图</TextView>
                        </View>
                        <View style={{width:Display.w1(343), height:0.5, backgroundColor:'#eee', marginLeft:Display.w1(16)}}/>
                        <View style={{marginLeft:Display.w1(34), marginTop:Display.w1(8)}}>
                            <MediaEditorGroup
                                data={this.state.albumBg} size={6} line={4}
                                onSave={(arr) =>{ this.setState({albumBg:arr}, this.modeViewSetStateFunc)}} upload={api.uploadFile} uploads={api.uploadFiles} mediaType={'image'}
                                uploadPath="merchant/enter"/>
                        </View>
                        <View style={[styles.centerView, {width:'100%', marginTop:Display.w1(8), marginBottom:Display.w1(7)}]}>
                            <TextView style={{fontSize:12, color:'#808080'}}>最多上传6张图片</TextView>
                        </View>
                    </View>
                    {/*证书上传*/}
                    {
                        this.state.data ?
                            <View style={{marginLeft: Display.w1(8), marginTop: Display.w1(12)}}>
                                <MerchantCertificateUploadView nature={this.state.selectNature} ref={(ref) => {
                                    if (ref) {
                                        this.certificateRef = ref;
                                    }
                                }} onSetStateFunc={this.modeViewSetStateFunc} data={this.state.data}/>
                            </View>
                            :null
                    }
                    {/*承诺书*/}
                    {
                        this.state.selectNature == 0 ?
                            <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                                <MerchantCommitmentLetterView onSetStateFunc={this.modeViewSetStateFunc} ref={(ref)=>{
                                    if (ref) {
                                        this.commitmentRef = ref;
                                    }
                                }}/>
                            </View>
                            :null
                    }
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(343), height:Display.w1(44), marginLeft:Display.w1(16), borderRadius: Display.w1(44), backgroundColor:this.bDataCompletion ? global_mainColor.mainColor : "#D8D8D8", marginTop:Display.w1(24)}]}
                                      onPress={press.onPress(this.btnSubmit)}
                    >
                        <TextView style={{fontSize:16, color:'#ffffff'}}>上传</TextView>
                    </TouchableOpacity>
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(8), marginBottom:Display.w1(24)}]}>
                        <CheckBoxButton onSetStateFunc={this.modeViewSetStateFunc} padding={Display.w1(8)}
                                        ref={(ref)=>{
                                            if (ref) {
                                                this.checkBoxRef = ref;
                                            }}}
                        />
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>同意</TextView>
                        <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'企业入驻协议',url:IndustryConstant.link_merchantEnter}})} )}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《企业入驻协议》</TextView>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

export default MerchantEnterCertificate;
