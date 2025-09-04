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
import TextInput from "../../component/textinput";
import ModelAlert from "../../component/ModelAlert";
import api from "../../core/api";

import Toast from "react-native-root-toast";
import ImageUploadView from "../../component/ImageUploadView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//授权委托书
class AuthorizationUploadView extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        onSetStateFunc:null,
        authorization:'',      //委托书
    };

    props : {
        onSetStateFunc:PropTypes.func,
        authorization:PropTypes.string,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    downloadAuthorization = () => {
        this.openView('LicenseTemplate');
    }

    renderAuthorizationView = () => {

        var uploadView = <View style={[styles.centerView, {width:'100%', height:'100%', borderRadius:4, backgroundColor:'#F6F6F6'}]}>
            <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../../img/icon/imageAdd.png')}/>
            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginTop:Display.w1(8)}}>{'上传授权委托书'}</TextView>
        </View>

        return (
            <View style={{marginTop:Display.w1(8), marginLeft:Display.w1(16)}}>
                {
                    this.props.authorization ?
                        <MediaView width={Display.w1(343)} height={Display.w1(156)} source={{uri:this.props.authorization}} data={0} index={0} list={[this.props.authorization]} key={0}
                                   showDelete={true} borderRadius={4}
                                   onSave={
                                       (index, url)=>{
                                           if (this.props.onSetStateFunc) {
                                               this.props.onSetStateFunc('');
                                           }
                                       }
                                   }
                                   onSaves={
                                       (index, list)=>{
                                           //删除操作
                                           if (index == -2) {
                                               if (this.props.onSetStateFunc) {
                                                   this.props.onSetStateFunc('');
                                               }
                                           }
                                       }
                                   }
                        />
                        :
                        <ImageUploadView key={"" + 0} customUploadView={uploadView}
                                                  isCompress = {true}
                                                  borderColor={"#a0a0a0"}
                                                  textIntro={''}
                                                  borderWidth={0}
                                                  width={Display.w1(343)} height={Display.w1(156)} mediaType={'image'} showAdd={true} showDelete={true}
                                                  source={{uri:this.props.authorization}} data={0} borderRadius={4}
                                                  count={1}
                                                  onSave={
                                                      (index, url)=>{
                                                          var path = url ? url : '';
                                                          if (this.props.onSetStateFunc) {
                                                              this.props.onSetStateFunc(path);
                                                          }
                                                      }
                                                  }  upload={api.uploadFile} uploads={api.uploadFiles}
                                                  uploadPath={'merchant/enter'}/>
                }
                <TouchableOpacity style={[styles.absolute, {left:0, top:0, padding:Display.w1(8)}]}
                                  onPress={this.downloadAuthorization}
                >
                    <View style={{paddingHorizontal:Display.w1(4), paddingVertical:1, backgroundColor:'#A0A0A0', borderRadius:9}}>
                        <TextView style={{fontSize:10, color:'#FFFFFF'}}>示例模板</TextView>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }

    render() {
        return(
            <View style={{width:'100%',borderRadius:12,backgroundColor:"#ffffff"}}>
                {
                    this.renderAuthorizationView()
                }
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'审核不通过'}/>
            </View>
        )
    }

}

export default AuthorizationUploadView;
