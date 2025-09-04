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
import MediaEditorGroup from "../component/MediaEditorGroup";
import ArrowRight from "../component/ArrowRight";

import MerchantHeadImgUploadView from "./moduleView/MerchantHeadImgUploadView";
import MerchantInchargeInfoView from "./moduleView/MerchantInchargeInfoView";
import CheckBoxButton from "../component/CheckBoxButton";
import MerchantCertificateUploadView from "./moduleView/MerchantCertificateUploadView";
import MerchantCommitmentLetterView from "./moduleView/MerchantCommitmentLetterView";

import CheckinConstant from "./CheckinConstant";
import AuditEditBasicInfoView from "./moduleView/AuditEditBasicInfoView";
import constant from "../core/constant";
//import AnalyticsUtil from "../AnalyticsUtil";
import ModelAlert from "../component/ModelAlert";
import MerchantNatureSelect from "./MerchantNatureSelect";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//企业信息审核状态编辑
class MerchantInfoAuditEdit extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            albumBg:[],
            checkinType:'',
            selectNature:1,
            data:null,
            reason:'',
        }

        this.bDataCompletion = false;
    }

    componentDidMount() {
        this.setState({status:'loading'});
        api.merchantInfoAuditEvent(this.merchantInfoSuccess, this.merchantInfoError);
    }

    componentWillUnmount() {
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            //判断入驻类型
            var checkinType = CheckinConstant.getCheckinType(data);
            var selectNature = CheckinConstant.isMerchantNature(data);
            var albumBg = this.state.albumBg;
            if (data.albumBg) {
                albumBg = data.albumBg;
            }
            this.setState({data:data, albumBg:albumBg, checkinType:checkinType, selectNature:selectNature});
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

        var name = '';
        var shortName = '';
        var intro = '';
        var tagCode = '';
        var tagName = '';
        var inputPhone = '';
        var lng = '';
        var lat = '';
        var addr = '';

        var incharge = '';
        var inchargePhone = '';
        var bSelectCommitment = false;

        if (this.state.checkinType == CheckinConstant.merchant) {
            if (this.basicInfoRef) {
                headimg = this.basicInfoRef.getData().headimg;
            }
        }else {
            if (this.headImgRef) {
                headimg = this.headImgRef.getImage();
            }
        }

        if (this.basicInfoRef) {
            var infoData = this.basicInfoRef.getData();
            name = infoData.name;
            shortName = infoData.shortName;
            tagCode = infoData.tagCode;
            tagName = infoData.tagName;
            inputPhone = infoData.inputPhone;
            lat = infoData.lat;
            lng = infoData.lng;
            addr = infoData.addr;
            intro = infoData.intro;
        }

        if (this.inchargeInfoRef) {
            var infoData = this.inchargeInfoRef.getData();
            incharge = infoData.incharge;
            inchargePhone = infoData.inchargePhone;
        }
        if (this.certificateRef) {
            var infoData = this.certificateRef.getData();
            if (this.state.selectNature == 0) {
                if (infoData.idcard_front.length > 0) {
                    docs.push(infoData.idcard_front);
                }else {
                    docs.push("");
                }
                if (infoData.idcard_back.length > 0) {
                    docs.push(infoData.idcard_back);
                }else {
                    docs.push("");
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

        return {
            headimg:headimg, name:name, shortName:shortName, tagCode:tagCode, tagName:tagName,
            inputPhone:inputPhone, docs:docs, lat:lat, lng:lng, addr:addr, intro:intro,
            incharge:incharge, inchargePhone:inchargePhone, bSelectCommitment:bSelectCommitment
        };
    }

    natureSelect = () => {
        this.openView('MerchantNatureSelect', {onPress:this.setNature, merchantData:this.state.data});
    }

    diffArr = (arr1, arr2) => {
        var bAlbumBgDiff = false;
        if (arr1 && arr2) {
            if (arr1.length != arr2.length) {
                bAlbumBgDiff = true;
            }else {
                for (var i = 0; i < arr2.length; i++) {
                    if (arr1[i] != arr2[i]) {
                        bAlbumBgDiff = true;
                        break;
                    }
                }
            }
        }else if ((arr1 && arr1.length > 0) || (arr2 && arr2.length)) {
            bAlbumBgDiff = true;
        }
        return bAlbumBgDiff;
    }

    //检查数据是否填写完整
    checkDataCompletion = () => {
        this.bDataCompletion = false;
        var headimg = this.getModeViewData().headimg;
        //头像
        if (!headimg) {
            return {type:'headimg', result:false};
        }

        //名称
        var name = this.getModeViewData().name;
        if (!name) {
            return {type:'name', result:false};
        }
        //行业
        var tagCode = this.getModeViewData().tagCode;
        if (!tagCode) {
            return {type:'tagCode', result:false};
        }
        //联系电话
        var inputPhone = this.getModeViewData().inputPhone;
        if (!inputPhone) {
            return {type:'inputPhone', result:false};
        }
        if (!util.isPhone(inputPhone, true)) {
            return {type:'inputPhone_err', result:false};
        }

        //经纬度定位
        var lat = this.getModeViewData().lat;
        var lng = this.getModeViewData().lng;
        var addr = this.getModeViewData().addr;
        if (!lat && !lng || !addr) {
            return {type:'addr', result:false};
        }

        //宣传图
        if (!this.state.albumBg || this.state.albumBg.length == 0) {
            return {type:'albumBg', result:false};
        }

        var incharge = this.getModeViewData().incharge;
        var inchargePhone = this.getModeViewData().inchargePhone;
        //负责人姓名
        if (!incharge) {
            // Toast.show('请填写负责人姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {type:'incharge', result:false};
        }
        if (!util.isName(incharge)) {
            return {type:'incharge_err', result:false};
        }

        //负责人电话
        if (!inchargePhone) {
            // Toast.show('请填写负责人电话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {type:'inchargePhone', result:false};
        }
        if (!util.isPhone(inchargePhone)) {
            return {type:'inchargePhone_err', result:false};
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
            // Toast.show('请勾选合法经营承诺书', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {type:'commitment', result:false};
        }

        //企业入驻协议
        if (this.checkBoxRef) {
            if (!this.checkBoxRef.getCurSelectStatus()) {
                // Toast.show('请勾选企业入驻协议', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {type:'checkBox', result:false};
            }
        }
        this.bDataCompletion = true;
        return {type:'', result:true};
    }

    //判断每一项的数据是否修改
    checkItemDataIsEdit = () => {
        var items = "";
        var params = {auditFailItemName:''};
        if (this.state.data) {
            var name = this.getModeViewData().name;
            var shortName = this.getModeViewData().shortName;
            if (shortName === null || shortName === undefined) {
                shortName = "";
            }
            var tagCode = this.getModeViewData().tagCode;
            var phone = this.getModeViewData().inputPhone;
            var headimg = this.getModeViewData().headimg;
            var incharge = this.getModeViewData().incharge;
            var inchargePhone = this.getModeViewData().inchargePhone;
            var docs = this.getModeViewData().docs;
            var lat = this.getModeViewData().lat;
            var lng = this.getModeViewData().lng;
            var addr = this.getModeViewData().addr;
            var intro = this.getModeViewData().intro;

            //商家头像
            if (this.state.data.headimg != headimg) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'headimg'
                params.headimg = headimg;
            }else if (!params.auditFailItemName && this.state.data.headimgAudit == CheckinConstant.auditStatusFail) {
                let name = CheckinConstant.getCheckinTypeStr(this.state.checkinType).merchantName
                params.auditFailItemName = name + '头像'
            }

            //商家名称
            if (this.state.data.name != name) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'name'
                params.name = name;
            }else if (!params.auditFailItemName && this.state.data.nameAudit == CheckinConstant.auditStatusFail) {
                let name = CheckinConstant.getCheckinTypeStr(this.state.checkinType).merchantName
                params.auditFailItemName = name + '名称'
            }

            //商家短名称
            if (this.state.data.shortName != shortName) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'shortName'
                params.shortName = shortName;
            }else if (!params.auditFailItemName && this.state.data.shortNameAudit == CheckinConstant.auditStatusFail) {
                let name = CheckinConstant.getCheckinTypeStr(this.state.checkinType).merchantName
                params.auditFailItemName = name + '短名称'
            }

            //商家行业
            if (this.state.data.tagCode != tagCode) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'tagCode'
                params.tagCode = tagCode;
            }else if (!params.auditFailItemName && this.state.data.tagCodeAudit == CheckinConstant.auditStatusFail) {
                let name = CheckinConstant.getCheckinTypeStr(this.state.checkinType).merchantName
                params.auditFailItemName = name + '行业'
            }

            //联系电话
            if (this.state.data.phone != phone) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'phone'
                params.phone = phone;
            }else if (!params.auditFailItemName && this.state.data.phoneAudit == CheckinConstant.auditStatusFail) {
                params.auditFailItemName = '联系电话'
            }

            //简介
            var dataIntro = this.state.data.intro ? this.state.data.intro : "";
            if (intro !== null && intro !== undefined && intro != dataIntro) {
                params.intro = intro;
                if (items.length > 0) {
                    items += ','
                }
                items += 'intro'
            }else if (!params.auditFailItemName && this.state.data.introAudit == CheckinConstant.auditStatusFail) {
                params.auditFailItemName = '简介'
            }

            var nature = this.state.selectNature;
            var bNatureDiff = false;
            if (this.state.data.nature != nature) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'nature'
                bNatureDiff = true;
                params.nature = this.state.selectNature;
                if (this.state.reason) {
                    params.reason = this.state.reason;
                }
            }else if (!params.auditFailItemName && this.state.data.natureAudit == CheckinConstant.auditStatusFail) {
                params.auditFailItemName = '入驻类型'
            }

            var bAlbumBgDiff = this.diffArr(this.state.data.albumBg, this.state.albumBg);
            if (bAlbumBgDiff) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'albumBg';
                params.albumBg = util.jsonStringify(this.state.albumBg);
            }else if (!params.auditFailItemName && this.state.data.albumBgAudit == CheckinConstant.auditStatusFail) {
                let name = CheckinConstant.getCheckinTypeStr(this.state.checkinType).merchantName
                params.auditFailItemName = name + '宣传图'
            }

            var bDocsDiff = this.diffArr(this.state.data.docs, docs);
            if (bNatureDiff || bDocsDiff) {
                if (docs) {
                    var docsArr = [];
                    if (items.length > 0) {
                        items += ','
                    }
                    items += 'docs'
                    for (var i = 0; i < docs.length; i++) {
                        if (docs[i]) {
                            docsArr.push(docs[i]);
                        }
                    }
                    params.docs = util.jsonStringify(docsArr);
                }
            }
            if (!bDocsDiff && !params.auditFailItemName && this.state.data.docsAudit == CheckinConstant.auditStatusFail) {
                let name = "营业执照备案"
                if (this.state.checkinType == CheckinConstant.official) {
                    name = "邀请函";
                }else if (this.state.selectNature == 0) {
                    name = "个人身份证";
                }

                params.auditFailItemName = name
            }

            if (this.state.data.incharge != incharge) {
                if (items.length > 0) {
                    items += ','
                }
                params.incharge = incharge;
                items += 'incharge'
            }else if (!params.auditFailItemName && this.state.data.inchargeAudit == CheckinConstant.auditStatusFail) {
                params.auditFailItemName = '负责人姓名'
            }

            if (this.state.data.inchargePhone != inchargePhone) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'inchargePhone'
                params.inchargePhone = inchargePhone;
            }else if (!params.auditFailItemName && this.state.data.inchargePhoneAudit == CheckinConstant.auditStatusFail) {
                params.auditFailItemName = '负责人电话'
            }

            if (this.state.data.lat != lat || this.state.data.lng != lng || this.state.data.addr != addr) {
                if (items.length > 0) {
                    items += ','
                }
                items += 'location'
                params.lat = lat;
                params.lng = lng;
                params.addr = addr;
            }else if (!params.auditFailItemName && this.state.data.addrAudit == CheckinConstant.auditStatusFail) {
                params.auditFailItemName = '企业地址'
            }
        }

        params.items = items;
        params.item = items;
        return params;
    }

    btnSubmit = () => {
        var checkData = this.checkDataCompletion();
        if (!checkData.result) {
            //头像
            if (checkData.type == 'headimg') {
                Toast.show('请上传头像', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //名称
            if (checkData.type == 'name') {
                Toast.show('请填写名称', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            //行业
            if (checkData.type == 'tagCode') {
                Toast.show('请选择行业', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            //联系电话
            if (checkData.type == 'inputPhone') {
                Toast.show('请填写联系电话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (checkData.type == 'inputPhone_err') {
                Toast.show('联系电话格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //经纬度定位
            if (checkData.type == 'addr') {
                Toast.show('请定位地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //宣传图
            if (checkData.type == 'albumBg') {
                Toast.show('请上传宣传图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //负责人姓名
            if (checkData.type == 'incharge') {
                Toast.show('请填写负责人姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (checkData.type == 'incharge_err') {
                Toast.show('负责人姓名格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            //负责人电话
            if (checkData.type == 'inchargePhone') {
                Toast.show('请填写负责人电话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            //负责人电话
            if (checkData.type == 'inchargePhone_err') {
                Toast.show('负责人电话格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //执照
            if (checkData.type == 'docs') {
                var docs = this.getModeViewData().docs;
                if (this.state.checkinType == CheckinConstant.official) {
                    Toast.show('请上传邀请函', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if (this.state.selectNature == 0) {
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
            var params = this.checkItemDataIsEdit();
            if (params.items.length == 0) {
                Toast.show("你当前没有任何修改", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (params.auditFailItemName) {
                if (this.alertRef) {
                    let data = {
                        sureText: '确定',
                        cancelText: '取消',
                        bShowCancel:true,
                        description: '(' + params.auditFailItemName + ')' + '审核不通过，你还未对该项进行修改，确认是否提交',
                        onPressSure: ()=> {
                            this.setState({status:'loading'});
                            api.bizMerchantEditData(params, this.bizMerchantEditDataSuccess, this.bizMerchantEditDataError);
                        }
                    };
                    this.alertRef.show(data);
                }
            }else {
                this.setState({status:'loading'});
                api.bizMerchantEditData(params, this.bizMerchantEditDataSuccess, this.bizMerchantEditDataError);
            }
        }
    }

    bizMerchantEditDataSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit('MerchantManageEdit');
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.exitView();
    };

    bizMerchantEditDataError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    setNature = (nature, reason) => {
        this.setState({selectNature:nature, reason:reason}, this.modeViewSetStateFunc);
    }

    showAuditDetail = (type) => {
        if (this.alertRef && this.state.data) {
            var data = {sureText:'确定', cancelText:'取消', title:'审核不通过'};
            if (type == 'headimg') {
                data.description = '原因：'+this.state.data.headimgReason;
            }else if (type == 'name') {
                if (this.state.data.nameAudit == CheckinConstant.auditStatusFail && this.state.data.shortNameAudit !== CheckinConstant.auditStatusFail) {
                    data.description = '名称：'+this.state.data.nameReason;
                }
                if (this.state.data.shortNameAudit == CheckinConstant.auditStatusFail && this.state.data.nameAudit !== CheckinConstant.auditStatusFail) {
                    data.description = '短名称：'+this.state.data.shortNameReason;
                }
                if (this.state.data.shortNameAudit == CheckinConstant.auditStatusFail && this.state.data.nameAudit == CheckinConstant.auditStatusFail) {
                    data.description = '名称：'+this.state.data.nameReason;
                    data.subDescription = '短名称：'+this.state.data.shortNameReason;
                }
            }else if (type == 'tagCode') {
                data.description = '原因：'+this.state.data.tagCodeReason;
            }else if (type == 'phone') {
                data.description = '原因：'+this.state.data.phoneReason;
            }else if (type == 'addr') {
                data.description = '原因：'+this.state.data.addrReason;
            }else if (type == 'incharge') {
                data.description = '原因：'+this.state.data.inchargeReason;
            }else if (type == 'inchargePhone') {
                data.description = '原因：'+this.state.data.inchargePhoneReason;
            }else if (type == 'albumBg') {
                data.description = '原因：'+this.state.data.albumBgReason;
            }else if (type == 'docs') {
                data.description = '原因：'+this.state.data.docsReason;
            }else if (type == 'nature') {
                data.description = '原因：'+this.state.data.natureReason;
            }else if (type == 'intro') {
                data.description = '原因：'+this.state.data.introReason;
            }

            this.alertRef.show(data);
        }
    }

    renderContentView = () => {
        // var rightView = <ButtonText labelStyle={{color:'#323232'}} label={'充值券'} onPress={()=>{this.openView('MerchantEnterTicket', {onPress:this.setTicketCode, ticketCode:this.ticketCode, location:this.state.location})}}/>;
        var rightView = <ButtonText labelStyle={{color:'#808080', fontSize:14}} label={'审核标准'} onPress={()=>{
            this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})
        }}/>;
        var merchantTypeName = CheckinConstant.getCheckinTypeStr(this.state.checkinType).merchantName;

        //选择个人或企业
        var bShowCheckinTypeSelect = false;
        if (this.state.checkinType == CheckinConstant.merchant) {
            bShowCheckinTypeSelect = true;
        }

        //是否有item正在审核中
        var bHaveItemAudit = false;
        //判断审核状态不过
        var auditArr = CheckinConstant.getItemsAuditStatusArr(this.state.data);
        for (var i = 0; i < auditArr.length; i++) {
            if (auditArr[i] == CheckinConstant.auditStatusFail || auditArr[i] == CheckinConstant.auditStatusProgress) {
                bHaveItemAudit = true;
                break;
            }
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'企业填写'} rightView={rightView}/>
                <ScrollView style={{backgroundColor:'#f6f6f6'}} keyboardShouldPersistTaps={'handled'}>
                    {/*入驻类型选择 企业和个人的切换*/}
                    {
                        bShowCheckinTypeSelect ?
                            <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                                <TouchableOpacity style={{height:Display.w1(48), width:'100%'}} onPress={press.onPress(this.natureSelect)}>
                                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                                        <Image style={{width:Display.w1(18), height:Display.w1(18), tintColor:'#808080'}} source={require('../img/icon/companyTab_grap.png')}/>
                                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>{'入驻类型'}</TextView>
                                        <View style={styles.flex}/>
                                        {
                                            this.state.data && this.state.data.natureAudit == CheckinConstant.auditStatusFail ?
                                                <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4)}]} onPress={press.onPress(this.showAuditDetail, 'nature')}>
                                                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../img/icon/icon_circle_question.png')}/>
                                                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                                </TouchableOpacity>
                                                :null
                                        }
                                        {
                                            this.state.data && this.state.data.natureAudit == CheckinConstant.auditStatusProgress ?
                                                <TextView style={{fontSize:12, color:'#FF3B30', marginRight:Display.w1(4)}}>审核中</TextView>
                                                :null
                                        }
                                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(4)}}>{this.state.selectNature == 0 ? "个人入驻" : "企业入驻"}</TextView>
                                        <View style={{width:Display.w1(4)}}/>
                                        <ArrowRight stroke={'#c7c7c7'}/>
                                    </View>
                                </TouchableOpacity>
                            </View>
                            :null
                    }
                    {/*头像*/}
                    {
                        !bShowCheckinTypeSelect ?
                            <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                                <MerchantHeadImgUploadView checkinType={this.state.checkinType} onSetStateFunc={this.modeViewSetStateFunc} data={this.state.data} onPressAudit={this.showAuditDetail}
                                                           ref={(ref)=>{
                                                               if (ref) {
                                                                   this.headImgRef = ref;
                                                               }}
                                                           }
                                />
                            </View>
                            :null
                    }
                    {/*企业基本信息*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                        <AuditEditBasicInfoView checkinType={this.state.checkinType} data={this.state.data} bShowHeadImg={bShowCheckinTypeSelect} onPressAudit={this.showAuditDetail}
                                                ref={(ref)=>{
                                                    if (ref) {
                                                        this.basicInfoRef = ref;
                                                    }}}
                                                onSetStateFunc={this.modeViewSetStateFunc}
                        />
                    </View>
                    {/*负责人信息*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                        <MerchantInchargeInfoView ref={(ref)=>{
                            if (ref) {
                                this.inchargeInfoRef = ref;
                            }
                        }} onSetStateFunc={this.modeViewSetStateFunc} data={this.state.data} onPressAudit={this.showAuditDetail}/>
                    </View>
                    {/*宣传图*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                        <View style={[styles.editLine, {paddingLeft:Display.w1(16), marginVertical:Display.w1(14), paddingRight:Display.w1(8)}]}>
                            <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/merchant/checkinCategory.png')}/>
                            <TextView style={{fontSize:16, color:'#37424D', marginLeft:Display.w1(12)}}>企业宣传图</TextView>
                            <View style={styles.flex}/>
                            {
                                this.state.data && this.state.data.albumBgAudit == CheckinConstant.auditStatusFail ?
                                    <TouchableOpacity style={[styles.editLine]} onPress={press.onPress(this.showAuditDetail, 'albumBg')}>
                                        <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../img/icon/icon_circle_question.png')}/>
                                        <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                    </TouchableOpacity>
                                    :null
                            }
                            {
                                this.state.data && this.state.data.albumBgAudit == CheckinConstant.auditStatusProgress ?
                                    <TextView style={{fontSize:12, color:'#FF3B30'}}>审核中</TextView>
                                    :null
                            }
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
                            <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                                <MerchantCertificateUploadView nature={this.state.selectNature} ref={(ref)=>{
                                    if (ref) {
                                        this.certificateRef = ref;
                                    }
                                }} onSetStateFunc={this.modeViewSetStateFunc} data={this.state.data} onPressAudit={this.showAuditDetail}/>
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
                    <View style={{height:Display.w1(12)}}/>
                </ScrollView>
                <View style={[styles.centerView, {height:Display.w1(92)}]}>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(343), height:Display.w1(44), marginLeft:Display.w1(16), borderRadius: Display.w1(44), backgroundColor:this.bDataCompletion ? global_mainColor.mainColor : "#D8D8D8", marginTop:Display.w1(24)}]}
                                      onPress={press.onPress(this.btnSubmit)}
                    >
                        <TextView style={{fontSize:16, color:'#ffffff'}}>{bHaveItemAudit ? '审核中，再次修改' : '确认修改'}</TextView>
                    </TouchableOpacity>
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(8), marginBottom:Display.w1(24)}]}>
                        <CheckBoxButton onSetStateFunc={this.modeViewSetStateFunc}
                                        ref={(ref)=>{
                                            if (ref) {
                                                this.checkBoxRef = ref;
                                            }}}
                                        padding={Display.w1(8)}
                        />
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>同意</TextView>
                        <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'企业入驻协议',url:IndustryConstant.link_merchantEnter}})} )}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《企业入驻协议》</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} bShowCancel={false}/>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} sureText={'确定'}/>
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

export default MerchantInfoAuditEdit;
