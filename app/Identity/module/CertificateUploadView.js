import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, ImageBackground, TouchableOpacity, View} from "react-native";

import AliyunOSS from "react-native-aliyun-oss-cp";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import MediaView from "../../component/MediaView";
import ModelAlert from "../../component/ModelAlert";
import api from "../../core/api";

import Toast from "react-native-root-toast";
import ImageUploadView from "../../component/ImageUploadView";
import LicenseTemplate from "../LicenseTemplate";
import CheckinConstant from "../../merchantCheckin/CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//身份证，营业执照混传
class CertificateUploadView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            uploadFrontPercent:'',
            uploadBackPercent:'',
            bLoadingFront:false,
            bLoadingBack:false,
        }
    }

    static defaultProps = {
        onSetStateFunc:null,
        idcard_front:'',     //身份证正面，国徽面
        idcard_back:'',     //身份证背面，人像面
        license:'',      //营业执照
        authorization:'',      //企业法人授权委托书（选填）
        idCardData:null,
        licenseData:null,
    };

    props : {
        onSetStateFunc:PropTypes.func,
        idcard_front:PropTypes.string,
        idcard_back:PropTypes.string,
        license:PropTypes.string,
        authorization:PropTypes.string,
        idCardData:any,
        licenseData:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    idCardCamera = (bIsFront) => {
        CheckinConstant.openIdCardCamera(bIsFront, (path)=>{ this.uploadCardImg(path, bIsFront); });
    }

    uploadCardImg = (path, front) => {
        if (path) {
            let wi = 1920;
            let hi = 1080;
            let bIsFront = front;
            if (bIsFront) {
                this.setState({bLoadingFront:true});
                AliyunOSS.addEventListener('uploadProgress', this.uploadFrontProgressFunc);
            }else {
                this.setState({bLoadingBack:true});
                AliyunOSS.addEventListener('uploadProgress', this.uploadBackProgressFunc);
            }
            api.uploadImages([path], 'merchant/bank', wi, hi,
                (status, resultCode, message, data) =>{
                    var arr = [];
                    if (data) {
                        for(var i = 0; i < data.length ; i ++) {
                            arr.push(this.getUrl(data[i]));
                        }
                        if (bIsFront && arr[0]) {
                            this.setState({bLoadingFront:false}, ()=>{
                                if (this.props.onSetStateFunc) {
                                    this.props.onSetStateFunc({idcard_front:arr[0]});
                                }
                            });
                        }else if (arr[0]) {
                            this.setState({bLoadingBack:false}, ()=>{
                                if (this.props.onSetStateFunc) {
                                    this.props.onSetStateFunc({idcard_back:arr[0]});
                                }
                            });
                        }
                    }
                    if (bIsFront) {
                        AliyunOSS.removeEventListener('uploadProgress', this.uploadFrontProgressFunc);
                    }else {
                        AliyunOSS.removeEventListener('uploadProgress', this.uploadBackProgressFunc);
                    }
                },
                (status, resultCode, message, data) =>{
                    if (bIsFront) {
                        AliyunOSS.removeEventListener('uploadProgress', this.uploadFrontProgressFunc);
                        this.setState({bLoadingFront:false});
                    }else {
                        AliyunOSS.removeEventListener('uploadProgress', this.uploadBackProgressFunc);
                        this.setState({bLoadingBack:false});
                    }
                    Toast.show(message+resultCode, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
        }
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    uploadFrontProgressFunc = (data) => {
        var percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({uploadFrontPercent:percent+'%'})
    }

    uploadBackProgressFunc = (data) => {
        var percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({uploadBackPercent:percent+'%'})
    }

    showIdCardMemo = () => {
        if (this.props.idCardData && this.props.idCardData.status == 0) {
            if (this.alertRef) {
                let memo = this.props.idCardData.memo ? this.props.idCardData.memo : '';
                this.alertRef.show({description:memo, bShowCancel:false});
            }
        }
    }

    showLicenseMemo = () => {
        if (this.props.licenseData && this.props.licenseData.status == 0) {
            if (this.alertRef) {
                let memo = this.props.licenseData.memo ? this.props.licenseData.memo : '';
                this.alertRef.show({description:memo, bShowCancel:false});
            }
        }
    }

    downloadLicense = () => {
        this.openView('LicenseTemplate');
    }

    renderIdCardView = () => {
        //身份证正面
        var uploadView1 = <ImageBackground style={[styles.centerView, {width:Display.w1(164), height:Display.w1(96)}]} source={require('../../img/merchant/idcare_positive.png')}>
            <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../../img/icon/imageAdd.png')}/>
            {
                this.state.bLoadingFront ?
                    <TextView style={{fontSize:14, color:"#a0a0a0", marginTop:Display.w1(4)}}>{this.state.uploadFrontPercent}</TextView>
                    :null
            }
        </ImageBackground>
        //身份证反面
        var uploadView2 = <ImageBackground style={[styles.centerView, {width:Display.w1(164), height:Display.w1(96)}]} source={require('../../img/merchant/reverse_positive.png')}>
            <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../../img/icon/imageAdd.png')}/>
            {
                this.state.bLoadingBack ?
                    <TextView style={{fontSize:14, color:"#a0a0a0", marginTop:Display.w1(4)}}>{this.state.uploadBackPercent}</TextView>
                    :null
            }
        </ImageBackground>

        let statusStr = '';        //0被拒绝  1审核中  2通过
        if (this.props.idCardData) {
            if (this.props.idCardData.status == 0) {
                statusStr = '审核不通过';
            }else if (this.props.idCardData.status == 1) {
                statusStr = '审核中';
            }
        }

        return (
            <View>
                <View style={[styles.line, styles.middle, styles.flex, {paddingHorizontal:Display.w1(16), height:Display.w1(48)}]}>
                    <Image style={{width:Display.w1(18), height:Display.w1(18), tintColor:'#a0a0a0'}} source={require('../../img/merchant/checkinIdcard.png')}/>
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>{'个人身份证'}</TextView>
                    <View style={styles.flex}/>
                    {
                        statusStr ?
                            <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#FF3B30', marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                            :null
                    }
                    <TextView style={{fontSize:14, color:'#FF3B30'}} onPress={this.showIdCardMemo}>{statusStr}</TextView>
                </View>
                <View style={{width:Display.w1(343), height:1, backgroundColor:'#EEEEEE', marginLeft:Display.w1(16)}}/>
                <View style={[styles.editLine, {marginVertical:Display.w1(16), marginHorizontal:Display.w1(16)}]}>
                    {/*身份证正面*/}
                    <View style={[styles.middle]}>
                        <TextView style={{fontSize:12, color:'#808080'}}>正面照(国徽面)</TextView>
                        <View style={{height:Display.w1(8)}}/>
                        {
                            this.props.idcard_front && this.props.idcard_front.length > 0 ?
                                <MediaView width={Display.w1(164)} height={Display.w1(96)} source={{uri:this.props.idcard_front}} data={0} index={0} list={[this.props.idcard_front]} key={0}
                                           showDelete={true}
                                           onSave={
                                               (index, url)=>{
                                                   if (this.props.onSetStateFunc) {
                                                       this.props.onSetStateFunc({idcard_front:''});
                                                   }
                                               }
                                           }/>
                                :
                                <TouchableOpacity onPress={press.onPress(this.idCardCamera, true)}>
                                    {
                                        uploadView1
                                    }
                                </TouchableOpacity>
                        }
                    </View>
                    {/*身份证反面*/}
                    <View style={[styles.middle, {marginLeft:Display.w1(12)}]}>
                        <TextView style={{fontSize:12, color:'#808080'}}>反面照(人像面)</TextView>
                        <View style={{height:Display.w1(8)}}/>
                        {
                            this.props.idcard_back && this.props.idcard_back.length > 0 ?
                                <MediaView width={Display.w1(164)} height={Display.w1(96)}
                                           source={{uri: this.props.idcard_back}} data={0} index={0}
                                           list={[this.props.idcard_back]} key={0}
                                           showDelete={true}
                                           onSave={
                                               (index, url) => {
                                                   if (this.props.onSetStateFunc) {
                                                       this.props.onSetStateFunc({idcard_back:''});
                                                   }
                                               }
                                           }/>
                                :
                                <TouchableOpacity onPress={press.onPress(this.idCardCamera, false)}>
                                    {
                                        uploadView2
                                    }
                                </TouchableOpacity>
                        }
                    </View>
                </View>
            </View>
        );
    }

    renderLicenseView = () => {

        var uploadViewLicense = <View style={[styles.centerView, {width:'100%', height:'100%', borderRadius:4, backgroundColor:'#F6F6F6'}]}>
            <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../../img/icon/imageAdd.png')}/>
            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginTop:Display.w1(8)}}>{'上传营业执照'}</TextView>
        </View>

        let statusStr = '';        //0被拒绝  1审核中  2通过
        if (this.props.licenseData) {
            if (this.props.licenseData.status == 0) {
                statusStr = '审核不通过';
            }else if (this.props.licenseData.status == 1) {
                statusStr = '审核中';
            }
        }

        var uploadViewAuthorization = <View style={[styles.centerView, {width:'100%', height:'100%', borderRadius:4, backgroundColor:'#F6F6F6'}]}>
            <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../../img/icon/imageAdd.png')}/>
            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginTop:Display.w1(8)}}>{'上传授权书'}</TextView>
        </View>

        return (
            <View>
                <View style={[styles.line, styles.middle, styles.flex, {paddingHorizontal:Display.w1(16), height:Display.w1(48)}]}>
                    <Image style={{width:Display.w1(18), height:Display.w1(18), tintColor:'#a0a0a0'}} source={require('../../img/merchant/checkinCertificate.png')}/>
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>{'营业执照备案'}</TextView>
                    <TextView style={{fontSize:16,color:"#A0A0A0"}}>{'（选填）'}</TextView>
                    <View style={styles.flex}/>
                    {
                        statusStr ?
                            <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#FF3B30', marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                            :null
                    }
                    <TextView style={{fontSize:14, color:'#FF3B30'}} onPress={this.showLicenseMemo}>{statusStr}</TextView>
                </View>
                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14), marginBottom:Display.w1(8)}}>{'注：提现金额包含推广企业入驻提成，需上传营业执照。'}</TextView>
                <View style={{width:Display.w1(343), height:1, backgroundColor:'#EEEEEE', marginLeft:Display.w1(16)}}/>
                <View style={{marginVertical:Display.w1(16), marginHorizontal:Display.w1(16)}}>
                    {
                        this.props.license ?
                            <MediaView width={Display.w1(343)} height={Display.w1(156)} source={{uri:this.props.license}} data={0} index={0} list={[this.props.license]} key={0}
                                       showDelete={true} borderRadius={4}
                                       onSave={
                                           (index, url)=>{
                                               if (this.props.onSetStateFunc) {
                                                   this.props.onSetStateFunc({license:''});
                                               }
                                           }
                                       }/>
                            :
                            <ImageUploadView key={"" + 0} customUploadView={uploadViewLicense}
                                                      isCompress = {true}
                                                      borderColor={"#a0a0a0"}
                                                      textIntro={''}
                                                      width={Display.w1(343)} height={Display.w1(156)} mediaType={'image'} showAdd={true} showDelete={true}
                                                      source={{uri:this.props.license}} data={0} borderRadius={4}
                                                      count={1}
                                                      onSave={
                                                          (index, url)=>{
                                                              var path = url ? url : '';
                                                              if (this.props.onSetStateFunc) {
                                                                  this.props.onSetStateFunc({license:path});
                                                              }
                                                          }
                                                      }  upload={api.uploadFile} uploads={api.uploadFiles}
                                                      uploadPath={'merchant/enter'}/>
                    }
                </View>
                {/*<View style={[styles.line, styles.middle, styles.flex, {paddingHorizontal:Display.w1(16), height:Display.w1(48)}]}>*/}
                    {/*<TextView style={{fontSize:12,color:"#37424D"}}>{'企业法人授权委托书'}</TextView>*/}
                    {/*<View style={styles.flex}/>*/}
                    {/*<TextView style={{fontSize:12, color:global_mainColor.mainColor}} onPress={this.downloadLicense}>{'下载授权书模板'}</TextView>*/}
                {/*</View>*/}
                {/*<View style={{width:Display.w1(343), height:1, backgroundColor:'#EEEEEE', marginLeft:Display.w1(16)}}/>*/}
                {/*<View style={{marginVertical:Display.w1(16), marginHorizontal:Display.w1(16)}}>*/}
                    {/*{*/}
                        {/*this.props.authorization ?*/}
                            {/*<MediaView width={Display.w1(343)} height={Display.w1(156)} source={{uri:this.props.authorization}} data={0} index={0} list={[this.props.authorization]} key={0}*/}
                                       {/*showDelete={true} borderRadius={4}*/}
                                       {/*onSave={*/}
                                           {/*(index, url)=>{*/}
                                               {/*if (this.props.onSetStateFunc) {*/}
                                                   {/*this.props.onSetStateFunc({authorization:''});*/}
                                               {/*}*/}
                                           {/*}*/}
                                       {/*}/>*/}
                            {/*:*/}
                            {/*<ImageUploadView key={"" + 0} customUploadView={uploadViewAuthorization}*/}
                                                      {/*isCompress = {true}*/}
                                                      {/*borderColor={"#a0a0a0"}*/}
                                                      {/*textIntro={''}*/}
                                                      {/*width={Display.w1(343)} height={Display.w1(156)} mediaType={'image'} showAdd={true} showDelete={true}*/}
                                                      {/*source={{uri:this.props.authorization}} data={0} borderRadius={4}*/}
                                                      {/*count={1}*/}
                                                      {/*onSave={*/}
                                                          {/*(index, url)=>{*/}
                                                              {/*var path = url ? url : '';*/}
                                                              {/*if (this.props.onSetStateFunc) {*/}
                                                                  {/*this.props.onSetStateFunc({authorization:path});*/}
                                                              {/*}*/}
                                                          {/*}*/}
                                                      {/*}  upload={api.uploadFile} uploads={api.uploadFiles}*/}
                                                      {/*uploadPath={'merchant/enter'}/>*/}
                    {/*}*/}
                {/*</View>*/}
            </View>
        )
    }

    render() {
        return(
            <View style={{width:'100%',borderRadius:12,backgroundColor:"#ffffff"}}>
                {
                    this.renderIdCardView()
                }
                {
                    this.renderLicenseView()
                }
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'审核不通过'}/>
            </View>
        )
    }

}

export default CertificateUploadView;
