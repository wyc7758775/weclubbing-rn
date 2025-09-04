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
import CheckinConstant from "../../merchantCheckin/CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//身份证，营业执照
class IdentityUploadView extends NavView{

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
    };

    props : {
        onSetStateFunc:PropTypes.func,
        idcard_front:PropTypes.string,
        idcard_back:PropTypes.string,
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

        return (
            <View>
                <View style={[styles.editLine, {marginHorizontal:Display.w1(16)}]}>
                    {/*身份证反面*/}
                    <View style={[styles.middle]}>
                        <TextView style={{fontSize:12, color:'#808080'}}>拍摄/上传身份证人像面</TextView>
                        <View style={{height:Display.w1(8)}}/>
                        {
                            this.props.idcard_back && this.props.idcard_back.length > 0 ?
                                <MediaView width={Display.w1(164)} height={Display.w1(96)}
                                           source={{uri: this.props.idcard_back}} data={0} index={0}
                                           list={[this.props.idcard_back]} key={0}
                                           showDelete={true}
                                           onSave={
                                               (index, url) => {
                                                   //删除操作
                                                   if (this.props.onSetStateFunc) {
                                                       this.props.onSetStateFunc({idcard_back:''});
                                                   }
                                               }
                                           }
                                           onSaves={
                                               (index, list)=>{
                                                   //删除操作
                                                   if (index == -2) {
                                                       if (this.props.onSetStateFunc) {
                                                           this.props.onSetStateFunc({idcard_back:''});
                                                       }
                                                   }
                                               }
                                           }
                                />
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
                        <TextView style={{fontSize:12, color:'#808080'}}>拍摄/上传身份证国徽面</TextView>
                        <View style={{height:Display.w1(8)}}/>
                        {
                            this.props.idcard_front && this.props.idcard_front.length > 0 ?
                                <MediaView width={Display.w1(164)} height={Display.w1(96)} source={{uri:this.props.idcard_front}} data={0} index={0} list={[this.props.idcard_front]} key={0}
                                           showDelete={true}
                                           onSave={
                                               (index, url)=>{
                                                   //删除操作
                                                   if (this.props.onSetStateFunc) {
                                                       this.props.onSetStateFunc({idcard_front:''});
                                                   }
                                               }
                                           }
                                           onSaves={
                                               (index, list)=>{
                                                   //删除操作
                                                   if (index == -2) {
                                                       if (this.props.onSetStateFunc) {
                                                           this.props.onSetStateFunc({idcard_front:''});
                                                       }
                                                   }
                                               }
                                           }
                                />
                                :
                                <TouchableOpacity onPress={press.onPress(this.idCardCamera, true)}>
                                    {
                                        uploadView1
                                    }
                                </TouchableOpacity>
                        }
                    </View>
                </View>
            </View>
        );
    }

    render() {
        return(
            <View style={{width:'100%',borderRadius:12,backgroundColor:"#ffffff"}}>
                {
                    this.renderIdCardView()
                }
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'审核不通过'}/>
            </View>
        )
    }

}

export default IdentityUploadView;
