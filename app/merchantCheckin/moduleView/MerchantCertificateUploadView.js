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
import api from "../../core/api";
import ImageCache from "../../component/ImageCache";

import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";
import SpecificationMediaEditor from "../../group/SpecificationMediaEditor";
import MediaEditorGroup from "../../merchantNews/moduleView/MediaEditorGroup";
import CheckinOfficeDocTemplate from "../CheckinOfficeDocTemplate";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//证书，身份证，邀请函上传view
class MerchantCertificateUploadView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            docs:[],
            idcard_front:'',
            idcard_back:'',
            uploadFrontPercent:'',
            uploadBackPercent:'',
            bLoadingFront:false,
            bLoadingBack:false,
            checkinType:CheckinConstant.getCheckinType(this.props.data),
        }
        this.setDefault = true;
    }

    static defaultProps = {
        onSetStateFunc:null,
        data:null,
        nature:1,
    };

    props : {
        onSetStateFunc:PropTypes.func,
        data:any,
        nature:PropTypes.number,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
        if(nextProps.data && this.setDefault) {
            //个人
            if (nextProps.data.docs && nextProps.data.docs.length > 0 && nextProps.data.nature == 0) {
                if (nextProps.data.docs[0] && !this.state.idcard_front) {
                    this.setState({idcard_front:nextProps.data.docs[0]});
                }
                if (nextProps.data.docs[1] && !this.state.idcard_back) {
                    this.setState({idcard_back:nextProps.data.docs[1]});
                }
            }
            if (nextProps.data.docs && nextProps.data.docs.length > 0 && nextProps.data.nature == 1 && this.state.docs.length == 0) {
                this.setState({docs:nextProps.data.docs});
            }
            if (this.props.onSetStateFunc) {
                this.props.onSetStateFunc();
            }
            this.setDefault = false;
        }
    }

    getData = () => {
        return {
            docs:this.state.docs,
            idcard_front:this.state.idcard_front,
            idcard_back:this.state.idcard_back,
        };
    }

    idCardCamera = (bIsFront) => {
        CheckinConstant.openIdCardCamera(bIsFront, (path)=>{ this.uploadCardImg(path, bIsFront); });
    }

    downloadAuthorization = () => {
        this.openView('CheckinOfficeDocTemplate');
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
                            this.setState({idcard_front:arr[0], bLoadingFront:false}, this.props.onSetStateFunc);
                        }else if (arr[0]) {
                            this.setState({idcard_back:arr[0], bLoadingBack:false}, this.props.onSetStateFunc);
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

    getUploadView = () => {
        if (this.state.checkinType == CheckinConstant.merchant && this.props.nature == 0) {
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
            return (
                <View style={[styles.editLine, {marginVertical:Display.w1(16), marginHorizontal:Display.w1(16)}]}>
                    {/*身份证反面*/}
                    <View style={[styles.middle]}>
                        <TextView style={{fontSize:12, color:'#808080'}}>反面照(人像面)</TextView>
                        <View style={{height:Display.w1(8)}}/>
                        {
                            this.state.idcard_back && this.state.idcard_back.length > 0 ?
                                <MediaView width={Display.w1(164)} height={Display.w1(96)}
                                           source={{uri: this.state.idcard_back}} data={0} index={0}
                                           list={[this.state.idcard_back]} key={0}
                                           showDelete={true}
                                           onSave={
                                               (index, url) => {
                                                   this.setState({idcard_back: ''}, this.props.onSetStateFunc);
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
                    {/*身份证正面*/}
                    <View style={[styles.middle, {marginLeft:Display.w1(12)}]}>
                        <TextView style={{fontSize:12, color:'#808080'}}>正面照(国徽面)</TextView>
                        <View style={{height:Display.w1(8)}}/>
                        {
                            this.state.idcard_front && this.state.idcard_front.length > 0 ?
                                <MediaView width={Display.w1(164)} height={Display.w1(96)} source={{uri:this.state.idcard_front}} data={0} index={0} list={[this.state.idcard_front]} key={0}
                                           showDelete={true}
                                           onSave={
                                               (index, url)=>{
                                                   this.setState({idcard_front:''}, this.props.onSetStateFunc);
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
                </View>
            )
        }else if (this.state.checkinType == CheckinConstant.official) {
            var uploadView = <View style={[styles.centerView, {width:'100%', height:'100%', borderRadius:12, backgroundColor:'#F6F6F6'}]}>
                <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../../img/icon/imageAdd.png')}/>
                <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginTop:Display.w1(8)}}>{'上传邀请函'}</TextView>
            </View>

            return (
                <View style={{marginVertical:Display.w1(16), marginHorizontal:Display.w1(16)}}>
                    {
                        this.state.docs.length ?
                            <MediaView width={Display.w1(327)} height={Display.w1(156)} source={{uri:this.state.docs[0]}} data={0} index={0} list={[this.state.docs[0]]} key={0}
                                       showDelete={true}
                                       onSave={
                                           (index, url)=>{
                                               this.setState({docs:[]}, this.props.onSetStateFunc);
                                           }
                                       }
                                       onSaves={
                                           (index, list)=>{
                                               //删除操作
                                               if (index == -2) {
                                                   this.setState({docs:[]}, this.props.onSetStateFunc);
                                               }
                                           }
                                       }
                            />
                            :
                            <SpecificationMediaEditor key={"" + 0} customUploadView={uploadView}
                                                      isCompress = {true}
                                                      borderColor={"#a0a0a0"}
                                                      textIntro={''}
                                                      width={Display.w1(327)} height={Display.w1(156)} mediaType={'image'} showAdd={true} showDelete={true}
                                                      source={{uri:this.state.docs[0]}} data={0}
                                                      count={1}
                                                      onSave={
                                                          (index, url)=>{
                                                              var path = url ? url : '';
                                                              this.setState({docs:[path]}, this.props.onSetStateFunc);
                                                          }
                                                      }  upload={api.uploadFile} uploads={api.uploadFiles}
                                                      uploadPath={'merchant/enter'}/>
                    }
                    <TouchableOpacity style={[styles.absolute, {left:0, top:Display.w1(8), padding:Display.w1(8)}]}
                                      onPress={this.downloadAuthorization}
                    >
                        <View style={{paddingHorizontal:Display.w1(4), paddingVertical:1, backgroundColor:'#A0A0A0', borderRadius:9}}>
                            <TextView style={{fontSize:10, color:'#FFFFFF'}}>邀请函模板</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
            )
        }else {
            return (
                <View style={{marginVertical:Display.w1(16), marginHorizontal:Display.w1(16)}}>
                    <MediaEditorGroup
                        data={this.state.docs} size={6} line={4} mediaType={'image'}
                        onSave={
                            (arr)=>{
                                this.setState({docs:arr}, this.props.onSetStateFunc);
                            }
                        }
                        upload={api.uploadFile} uploads={api.uploadFiles}
                        uploadPath="merchant/enter"/>
                </View>
            )
        }

        return <View/>
    }

    render() {
        var icon = <Image style={{width:Display.w1(18), height:Display.w1(18), tintColor:'#a0a0a0'}} source={require('../../img/merchant/checkinCertificate.png')}/>
        var typeStr = "营业执照备案";
        if (this.state.checkinType == CheckinConstant.official) {
            typeStr = "邀请函";
        }else if (this.props.nature == 0) {
            icon = <Image style={{width:Display.w1(18), height:Display.w1(18), tintColor:'#a0a0a0'}} source={require('../../img/merchant/checkinIdcard.png')}/>
            typeStr = "个人身份证";
        }
        return(
            <View style={{width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8), height:Display.w1(48)}]}>
                    {icon}
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>{typeStr}</TextView>
                    <View style={styles.flex}/>
                    {
                        this.props.data && this.props.data.docsAudit == CheckinConstant.auditStatusFail ?
                            <TouchableOpacity style={[styles.editLine]} onPress={press.onPress(this.props.onPressAudit, 'docs')}>
                                <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                                <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                            </TouchableOpacity>
                            :null
                    }
                    {
                        this.props.data && this.props.data.docsAudit == CheckinConstant.auditStatusProgress ?
                            <TextView style={{fontSize:12, color:'#FF3B30'}}>审核中</TextView>
                            :null
                    }
                </View>
                <View style={{width:Display.w1(343), height:0.5, backgroundColor:'#EEEEEE', marginLeft:Display.w1(16)}}/>
                {
                    this.getUploadView()
                }
            </View>
        )
    }

}

export default MerchantCertificateUploadView;
