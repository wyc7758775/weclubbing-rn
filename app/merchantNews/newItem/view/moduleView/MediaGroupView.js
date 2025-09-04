import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, ListView, Image, TouchableOpacity, Keyboard, DeviceEventEmitter, FlatList, View} from "react-native";

import NavView from "../../../../core/NavView";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import api from "../../../../core/api";
import util from "../../../../core/util";
import NewsImageScale from "../../../NewsImageScale";
import MediaView from "../../../../component/MediaView";
import ImageCache from "../../../../component/ImageCache";

import NewsUtil from "../../../NewsUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//图片视频组view
class MediaGroupView extends NavView{

    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    static defaultProps = {
        data:null,
        bOpenPicture:false,
        itemHeightData:null,
        imageWidth:Display.w1(0)
    };

    props : {
        data:any,   //动态item数据
        bOpenPicture:PropTypes.bool,
        itemHeightData:any,
        imageWidth:PropTypes.number
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        let imageHeight = 0;        //单张图片高度
        let imageParentHeight = 0;
        let imageViewTotalHeight = 0;
        if (this.props.itemHeightData) {
            if (this.props.itemHeightData.imageHeight) {
                imageHeight = this.props.itemHeightData.imageHeight;
            }
            if (this.props.itemHeightData.imageParentHeight) {
                imageParentHeight = this.props.itemHeightData.imageParentHeight;
            }
            if (this.props.itemHeightData.imageViewTotalHeight) {
                imageViewTotalHeight = this.props.itemHeightData.imageViewTotalHeight;
            }
        }

        var fileUrls = [];
        var fileList = [];
        if (this.props.data && this.props.data.json) {
            var jsonDataArr = util.jsonParse(this.props.data.json);
            if (jsonDataArr && jsonDataArr.length > 0) {
                for (var i = 0; i < jsonDataArr.length; i++) {
                    if (jsonDataArr[i].type == 'image' && util.isImage(jsonDataArr[i].value)) {
                        fileUrls.push(jsonDataArr[i].value)
                        fileList.push(jsonDataArr[i]);
                    }else if (jsonDataArr[i].type == 'video' || (jsonDataArr[i].type == 'image' && util.isVideo(jsonDataArr[i].value))) {
                        fileUrls.push(jsonDataArr[i].value)
                        fileList.push(jsonDataArr[i]);
                    }else if (jsonDataArr[i].type == 'link') {
                        fileUrls.push(jsonDataArr[i].image)
                        if (jsonDataArr[i].is3D) {
                            fileList.push({type:'3DImg', value:jsonDataArr[i].image});
                        }else {
                            fileList.push({type:'link', value:jsonDataArr[i].image});
                        }
                    }else if (jsonDataArr[i].type == 'web' && jsonDataArr[i].value && jsonDataArr[i].value.value && jsonDataArr[i].value.image) {
                        //web类型是旧数据,3d全景图地址
                        fileList.push({type:'3DImg', value:jsonDataArr[i].value.image});
                        fileUrls.push(jsonDataArr[i].value.image)
                    }
                }
            }
        }else if (this.props.data && this.props.data.fileUrls && this.props.data.fileUrls.length) {
            fileUrls = this.props.data.fileUrls;
            for (var i = 0; i < this.props.data.fileUrls.length; i++) {
                fileList.push({type:'media', value:this.props.data.fileUrls[i]});
            }
        }

        if (fileUrls.length == 0) {
            return null;
        }

        if (fileUrls && fileUrls.length == 1 && fileList[0]) {
            let is3D = fileList[0].type == '3DImg';
            //封面图
            let image = fileList[0].image ? fileList[0].image : null;
            return (
                <View style={{marginLeft:Display.w1(2),height:imageParentHeight, marginTop:NewsUtil.ex_marginTopImgHeight}}>
                    <NewsImageScale imageWidth={this.props.imageWidth} resizeMode={this.props.data && this.props.data.action && this.props.data.action == 'merchant' ? 'contain':'cover'} source={fileUrls[0]} onPress={ ()=> {
                        if(fileUrls[0] && util.isVideo(fileUrls[0])){
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'AliyunPlayView', options:{url:fileUrls[0],downLoadVideo:true}});
                        }else{
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MediaPageView', options:{list:fileUrls, index:0}});
                        }
                    }} is3D={is3D} bOpenPicture={this.props.bOpenPicture} image={image}/>
                </View>
            );
        }

        var ll = [];
        for(var i = 0; i < fileList.length ; i++){
            if (fileList[i]) {
                ll.push({index:i, data:fileList[i]});
                if(ll.length >= 9){
                    break;
                }
            }
        }
        let lls = this.ds.cloneWithRows(ll);

        return (
            <View style={{height:imageViewTotalHeight, marginTop:NewsUtil.ex_marginTopImgHeight}}>
                <ListView dataSource={lls}
                          renderRow={(data) => {
                              var itemData = data.data;
                              if (!itemData || !itemData.value) {
                                  return <View/>;
                              }
                              var obj = <View/>
                              if (!this.props.bOpenPicture) {
                                  var cache = null;
                                  let source = itemData.value
                                  if(fileList[data.index] && fileList[data.index].type == '3DImg'){
                                      cache = <View style={[styles.centerView, {width:imageParentHeight, height:imageParentHeight}]}>
                                          <ImageCache width={imageHeight} onErrorDefault={true} height={imageHeight} source={api.toSource(source)}/>
                                          <View style={[styles.center,styles.middle,styles.absolute,{width:imageHeight,height:imageHeight,borderRadius:4}]}>
                                              <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../../icon/icon_panorama.png")}></Image>
                                          </View>
                                      </View>
                                  }else if (util.isVideo(source)) {
                                      if (itemData.image) {
                                          source = itemData.image;
                                      }else {
                                          source = util.videoShotImg(source)
                                      }
                                      cache = <View style={[styles.centerView, {width:imageParentHeight, height:imageParentHeight}]}>
                                          <ImageCache width={imageHeight} height={imageHeight} source={api.toSource(source)} />
                                          <View style={[styles.center,styles.middle,styles.absolute,{width:imageHeight,height:imageHeight,borderRadius:4}]}>
                                              <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require("../../../../img/merchant/videoDefault.png")}></Image>
                                          </View>
                                      </View>
                                  } else if(util.isImage(source)) {
                                      cache = <View style={[styles.centerView, {width:imageParentHeight, height:imageParentHeight}]}>
                                          <ImageCache width={imageHeight} height={imageHeight} source={api.toSource(source)} />
                                      </View>
                                  }
                                  obj = cache;
                              }else {
                                  let source = itemData.value;
                                  //是否有封面图
                                  let videoImage = null;
                                  if (itemData.image) {
                                      videoImage = api.toSource(itemData.image)
                                  }
                                  obj =
                                      <View>
                                          <MediaView width={imageParentHeight}
                                                     height={imageParentHeight}
                                                     borderWidth={Display.w1(2)} source={api.toSource(source)}
                                                     borderRadius={0}
                                                     index={data.index} list={fileUrls} videoImage={videoImage}/>
                                          {
                                              fileList[data.index] && fileList[data.index].type == '3DImg' ?
                                                  <View style={[styles.absolute, styles.centerView, {flex:1, width:imageParentHeight, height:imageParentHeight}]}>
                                                      <Image style={{width:Display.w1(32),height:Display.w1(32)}} source={require("../../icon/icon_panorama.png")}></Image>
                                                  </View>
                                                  :null
                                          }
                                      </View>
                              }
                              return (obj);
                          }}
                          initialListSize={9}
                          enableEmptySections={true}
                          removeClippedSubviews={false}
                          contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:Display.w1(375)+Display.w1(5)}}
                          scrollEnabled={false}/>
            </View>
        );
    }

}

export default MediaGroupView;
