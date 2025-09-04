import {ListView, Platform, TouchableOpacity, Image, View} from "react-native";
import constant from "../core/constant";
import React, {Component} from 'react';
import ImageEditor from "../component/ImageEditor";
import MediaView from "../component/MediaView";
import PropTypes from 'prop-types';
import Display from "../core/Display";
import util from "../core/util";
import MediaEditor from "../component/MediaEditor";
import ImageCache from "../component/ImageCache";
import api from "../core/api";
import styles from "../core/styles";
import press from "../core/press";
import TextView from "../component/TextView";
import ActionSub from "../component/ActionSub";

class ActivityNewMedia extends Component<{}> {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2});
    }

    static defaultProps = {
        off: 40,
        data: null,//图片数组
        size: 9,//图片允许多少张
        line: 5,//每行显示多少个
        contentWidth: null,
        onSave: null,//图片保存
        upload: null,
        uploads: null,

        uploadPath: "merchant/event",
        count: 1,
        mediaType: null,
        width: 0,//图片上传宽度
        height: 0,//图片上传高度
        showAdd: true,
        showDelete: true,
        videoPath:null,
        dataVideo: '',
        onSaveVideo: null,
        video: true,

        longFigure: false,
        showImageAdd: true,//是否允许编辑图片
        parentWidth: constant.WINDOW.width,
        videoText: "封面视频",//视频封面提示语
        imageText: "图片",//视频封面提示语
        isEnableUpload: '允许上传' // 是否允许上传操作
    };

    props: {
        off: PropTypes.number,
        data: any,
        size: PropTypes.number,
        line: PropTypes.number,
        contentWidth: any,
        onSave: PropTypes.func,
        upload: PropTypes.func,
        uploads: PropTypes.func,
        uploadPath: PropTypes.string,
        showAdd: PropTypes.bool,
        showDelete: PropTypes.bool,
        longFigure: PropTypes.bool,
        width: PropTypes.number,
        height: PropTypes.number,
        count: PropTypes.number,
        dataVideo: any,
        videoPath:PropTypes.string,
        onSaveVideo: PropTypes.func,
        video: PropTypes.bool,
        showImageAdd: PropTypes.bool,
        parentWidth: PropTypes.number,
        videoText: PropTypes.string,
        imageText: PropTypes.string,
        isEnableUpload: PropTypes.string
    };

    editSaves = (key, data, Path) => {
        var src = this.src;
        if (key != -1) {
            src = [];
        }
        for (var i = 0; i < data.length; i++) {
            if (data[i]) {
                src.push(data[i]);
            }
            if (src && src.length >= this.props.size) {
                break;
            }
        }
        this.props.onSave(this.check(src),Path);
    };

    editSave = (key, data, Path) => {
        var src = this.src;
        if (key == -1) {
            src.push(data);
        } else {
            src[key] = data;
        }
        this.props.onSave(this.check(src),Path);
    };


    editSaveVideo = (key, data , Path) => {
        var arr = [data];
        this.props.onSaveVideo(this.check(arr),Path);
    };

    check = (src) => {
        var des = [];
        for (var i = 0; i < src.length; i++) {
            if (src[i]) {
                des.push(src[i]);
            }
            if (des && des.length >= this.props.size) {
                break;
            }
        }
        return des;
    };

    render() {
        let data = this.props.data;
        let urls = data ? data : [];
        let list = [];
        let fileList = [];
        let index = 0;
        let src = [];


        for (var i = 0; i < urls.length; i++) {
            if (urls[i]) {
                var url = urls[i].trim();
                if (url.length > 0) {
                    var uri = api.toUrl(url);
                    var item = {index: index, uri: url, source: {uri: uri}};
                    list.push(item);
                    fileList.push(uri);
                    src.push(url);
                    index++;
                    if (list.length >= this.props.size) {
                        break;
                    }
                }
            }
        }
        this.src = src;
        //图片少于长度或者不准上图了才会给上图
        if (list.length < this.props.size && this.props.showImageAdd) {
            list.push({index: -1, uri: null, source: null});
        }

        //处理视频
        if (this.props.video) {
            if (this.props.dataVideo && this.props.dataVideo.length > 0) {
                list.unshift({index: -2, uri: this.props.dataVideo[0], source: {uri: this.props.dataVideo[0]}});
            } else if (this.props.showImageAdd) {
                list.unshift({index: -2, uri: null, source: {uri: null}});
            }

        }

        let dataSource = this.ds.cloneWithRows(list);
        let iw = (this.props.parentWidth - (this.props.line - 1) * Display.w1(15)) / this.props.line - 3;
        let ih = iw;

        //上传成功的照片点击能放大查看
        return (
            <View style={{backgroundColor: 'transparent'}}>
                <ListView dataSource={dataSource}
                          renderRow={(data) => {
                              // 判断ios count为1时才能裁剪图片
                              let count = data.index == -1 ? this.props.size - src.length : 1;
                              if (Platform.OS === 'ios' && !this.props.longFigure) {
                                  count = 1;
                              }
                              return (
                                  <View key={"v" + data.index}>
                                      {
                                          data.index == -2 ?
                                              <View>
                                                  {
                                                      data.uri == null ?
                                                          <View style={{
                                                              marginRight: this.props.isEnableUpload === '允许上传'? Display.w1(15): 0,
                                                              marginTop: Display.w1(15)
                                                          }}>
                                                              {
                                                                  this.props.isEnableUpload === '允许上传' ?
                                                                      <ActivityMediaEditor key={"" + data.index}
                                                                                           isCompress={true}
                                                                                           borderColor={global_mainColor.mainColor}
                                                                                           textIntro={this.props.videoText}
                                                                                           width={iw} height={ih} mediaType={'video'}
                                                                                           showAdd={this.props.showAdd}
                                                                                           showDelete={this.props.showDelete}
                                                                                           source={data.source} data={data.index}
                                                                                           count={count}
                                                                                           onSave={this.editSaveVideo}
                                                                                           upload={this.props.upload}
                                                                                           uploads={this.props.uploads}
                                                                                           uploadPath={this.props.uploadPath}/>: null
                                                              }

                                                          </View>
                                                          :
                                                          <View style={{
                                                              marginRight: Display.w1(15),
                                                              marginTop: Display.w1(15)
                                                          }}>
                                                              <MediaView width={iw} height={ih} source={data.source}
                                                                         data={data.index} index={data.index}
                                                                         list={[data.uri]}
                                                                         videoPath={this.props.videoPath}
                                                                         showDelete={this.props.showDelete}
                                                                         onSave={this.editSaveVideo}/>
                                                          </View>
                                                  }
                                              </View> :
                                              <View>
                                                  {
                                                      data.index == -1 ?
                                                          <View style={{
                                                              marginRight: Display.w1(15),
                                                              marginTop: Display.w1(15)
                                                          }}>
                                                              {
                                                                  this.props.isEnableUpload === '允许上传'?
                                                                      <ActivityImageEditor key={"" + data.index}
                                                                                           imageWidth={this.props.width}
                                                                                           imageHeight={this.props.height}
                                                                                           miniWidth={300}
                                                                                           miniHeight={300}
                                                                                           isCompress={true}
                                                                                           textIntro={this.props.imageText}
                                                                                           width={iw} height={ih} mediaType={'image'}
                                                                                           showAdd={this.props.showAdd}
                                                                                           showDelete={this.props.showDelete}
                                                                                           source={data.source} data={data.index}
                                                                                           count={count}
                                                                                           onSave={this.editSave}
                                                                                           onSaves={this.editSaves}
                                                                                           upload={this.props.upload}
                                                                                           uploads={this.props.uploads}
                                                                                           uploadPath={this.props.uploadPath}/>: null
                                                              }

                                                          </View>
                                                          :
                                                          <View style={{
                                                              marginRight: Display.w1(15),
                                                              marginTop: Display.w1(15)
                                                          }}>
                                                              <MediaView width={iw} height={ih} source={data.source}
                                                                         data={data.index} index={data.index}
                                                                         list={fileList}
                                                                         showDelete={this.props.showDelete}
                                                                         onSave={this.editSave}
                                                                         onSaves={this.editSaves}/>
                                                          </View>
                                                  }
                                              </View>
                                      }
                                  </View>
                              );
                          }}
                          initialListSize={this.props.size}
                          enableEmptySections={true} removeClippedSubviews={false}
                          contentContainerStyle={{
                              flexDirection: 'row',
                              flexWrap: 'wrap',
                              alignItems: 'flex-start',
                              width: this.props.parentWidth ? this.props.parentWidth : iw
                          }}
                          scrollEnabled={false}/>
            </View>
        );
    }
}

export default ActivityNewMedia;

class ActivityImageEditor extends ImageEditor {

    constructor(props) {
        super(props);

        this.state = {status:"content", uploadPercent:'0%', curUploadIndex:0, totalUploadCount:0};
    }

    static defaultProps = {
        source:null,
        data:undefined,
        width: 100,
        height: 100,
        borderRadius:3,
        borderWidth:1,
        borderColor:'#cccccc',
        backgroundColor:'#ffffff',

        showAdd:true,
        showDelete:true,

        onSaves:null,
        onSave:null,
        upload:null,
        uploadPath:"image",
        imageWidth:0,
        imageHeight:0,
        isCompress:true,
        count:1,
        miniSize:0,//图片小于100k
        maxSize:1024*1024*10,//大于10M对鉴黄接口有影响
        miniWidth:500,//图片宽度不小于500
        miniHeight:200,
        maxDoubleWidth:4096,//图片宽度不同时大于4096
        maxSingleWidth:4096*4,//图片单边不能超4096*4
        textIntro:"图片",
    }

    props : {
        source:any,
        data:any,
        width: PropTypes.number,
        height: PropTypes.number,
        borderRadius:PropTypes.number,
        borderWidth:PropTypes.number,
        borderColor:any,
        backgroundColor:any,

        showAdd:PropTypes.bool,
        showDelete:PropTypes.bool,
        onSaves:PropTypes.func,
        onSave:PropTypes.func,
        upload:PropTypes.func,
        uploadPath:PropTypes.string,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        count: PropTypes.number,
        isCompress:PropTypes.bool,
        miniSize:PropTypes.number,
        maxSize:PropTypes.number,
        miniWidth:PropTypes.number,
        miniHeight:PropTypes.number,
        maxDoubleWidth:PropTypes.number,
        maxSingleWidth:PropTypes.number,
        textIntro:PropTypes.string,
    };

    render() {
        let iw = this.props.width - 2 * this.props.borderWidth;
        let ih = this.props.height - 2 * this.props.borderWidth;
        var img = null;

        if(this.props.source && this.props.source.uri) {
            img = <ImageCache width={iw} height={ih} borderRadius={this.props.borderRadius} onErrorDefault={true} source={this.props.source}/>
        }
        var addWidth = this.props.width/3;
        if(this.props.width > this.props.height){
            addWidth = this.props.height/3;
        }

        if (this.state.status == "loading") {
            return (
                <View style={[styles.centerView, {width:this.props.width, height:this.props.height, backgroundColor:'rgba(102,102,102,0.2)'}]}>
                    <TextView style={{fontSize:12, color:"#999999"}}>{this.state.curUploadIndex+'/'+this.state.totalUploadCount}</TextView>
                    <TextView style={{fontSize:12, color:"#999999"}}>{this.state.uploadPercent}</TextView>
                </View>
            );
        }

        return (
            <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.editImage)} width={this.props.width} height={this.props.height}
                               style={[
                                   {
                                       justifyContent: 'center',
                                       alignItems: 'center',
                                   }]}>
                <View width={this.props.width} height={this.props.height} style={{
                    justifyContent: 'flex-start',
                    alignItems: 'flex-end',
                    width:this.props.width,
                    height:this.props.height,
                    borderColor:this.props.borderColor,
                    borderWidth:this.props.borderWidth,
                    borderRadius:this.props.borderRadius,
                }} >
                    {
                        this.props.showAdd  && (!this.props.source || (this.props.source && !this.props.source.uri)) ?
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, bottom:0, left:0, right:0,}} >
                                {/*<ShapeAdd width={addWidth} height={addWidth} stroke='#999999'/>*/}
                                <Image source={require("../img/merchant/group/addImgBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                <TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro}</TextView>
                            </View>
                            :
                            null
                    }
                    {img}
                    {
                        this.props.showDelete && this.props.source && this.props.source.uri ?
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, right:0, }} >
                                <ActionSub onPress={this.editDelete} backgroundColor="#fb5d55" stroke="#ffffff" padding={6} width={12} height={12}/>
                            </View>
                            :
                            null
                    }
                </View>
            </TouchableOpacity>
        );
    }
}

class ActivityMediaEditor extends MediaEditor<{}> {

    constructor(props) {
        super(props);

        this.state = {status:"content", uploadPercent:'0%', curUploadIndex:0, totalUploadCount:0};
    }

    static defaultProps = {

        source:null,
        data:undefined,

        width: 100,
        height: 100,
        borderRadius:3,
        borderWidth:1,
        borderColor:'#cccccc',
        backgroundColor:'#ffffff',

        showAdd:true,
        showDelete:true,

        onSaves:null,
        onSave:null,
        upload:null,
        uploadPath:"media",//商家板块 uploadPath 路径必须带有'merchant'字符串，因为图片上传限制级别和个人板块不同
        count:1,
        isCompress:true,
        miniSize:0,//图片小于100k
        maxSize:1024*1024*10,//大于10M对鉴黄接口有影响
        miniWidth:500,//图片宽度不小于500
        miniHeight:200,
        maxDoubleWidth:4096,//图片宽度不同时大于4096
        maxSingleWidth:4096*4,//图片单边不能超4096*4
        mediaType:null,
        textIntro:"图片/视频",
        uptime: 1000*60,
        durationLimit:60*60*3,//视频筛选最大秒数
    }

    props : {

        source:any,
        data:any,

        width: PropTypes.number,
        height: PropTypes.number,
        borderRadius:PropTypes.number,
        borderWidth:PropTypes.number,
        borderColor:any,
        backgroundColor:any,

        showAdd:PropTypes.bool,
        showDelete:PropTypes.bool,
        onSaves:PropTypes.func,
        onSave:PropTypes.func,
        upload:PropTypes.func,
        uploadPath:PropTypes.string,
        count: PropTypes.number,
        mediaType:PropTypes.string,
        isCompress:true,
        miniSize:PropTypes.number,//图片小于150k
        maxSize:PropTypes.number,//大于10M对鉴黄接口有影响
        miniWidth:PropTypes.number,//图片宽度不小于750
        miniHeight:PropTypes.number,
        maxDoubleWidth:PropTypes.number,//图片宽度不同时大于4096
        maxSingleWidth:PropTypes.number,//图片单边不能超4096*4
        textIntro:PropTypes.string,
        uptime: PropTypes.number,
        durationLimit: PropTypes.number,
    };

    render() {
        let iw = this.props.width - 2 * this.props.borderWidth;
        let ih = this.props.height - 2 * this.props.borderWidth;
        var cache = null;
        if(this.props.source && this.props.source.uri) {
            if (util.isVideo(this.props.source.uri)) {
                //cache = <VideoCache width={iw} height={ih} borderRadius={this.props.borderRadius} source={this.props.source} muted={true} showPoster={true}/>
                cache = <View style={{backgroundColor:"#eeeeee",width:iw, height:ih,borderRadius:this.props.borderRadius}}>
                    <ImageCache width={iw} height={ih} borderRadius={this.props.borderRadius} source={util.videoShotImg(this.props.source.uri)}/>
                    <View style={[styles.center,styles.middle,styles.absolute,{width:iw, height:ih}]}>
                        <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                    </View>
                </View>
            } else {
                cache = <ImageCache width={iw} height={ih} borderRadius={this.props.borderRadius} source={this.props.source}/>
            }
        }

        var addWidth = this.props.width/3;
        if(this.props.width > this.props.height){
            addWidth = this.props.height/3;
        }

        if (this.state.status == 'loading') {
            return (
                <View style={[styles.centerView, {width:this.props.width, height:this.props.height, backgroundColor:'rgba(102,102,102,0.2)'}]}>
                    <TextView style={{fontSize:12, color:"#999999"}}>{this.state.curUploadIndex+'/'+this.state.totalUploadCount}</TextView>
                    <TextView style={{fontSize:12, color:"#999999"}}>{this.state.uploadPercent}</TextView>
                </View>
            );
        }

        return (
            <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.editMedia)} width={this.props.width} height={this.props.height}
                               style={[
                                   {
                                       justifyContent: 'center',
                                       alignItems: 'center',
                                   }]}>
                <View width={this.props.width} height={this.props.height} style={{
                    justifyContent: 'flex-start',
                    alignItems: 'flex-end',
                    width:this.props.width,
                    height:this.props.height,
                    borderColor:this.props.borderColor,
                    borderWidth:this.props.borderWidth,
                    borderRadius:this.props.borderRadius,
                }} >
                    {
                        this.props.showAdd && (!this.props.source || (this.props.source && !this.props.source.uri)) && this.state.status != "loading" ?
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, bottom:0, left:0, right:0,}} >
                                {/*<ShapeAdd width={addWidth} height={addWidth} stroke='#999999'/>*/}
                                {
                                    this.props.mediaType == "image"?
                                        <View style={[styles.centerView]}>
                                            <Image source={require("../img/merchant/group/addImgBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                            <TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro == "图片/视频"?"图片":this.props.textIntro}</TextView>
                                        </View>:null
                                }
                                {
                                    this.props.mediaType == 'video'?
                                        <View style={[styles.centerView]}>
                                            <Image source={require("../img/merchant/group/addVideoBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                            <TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro == "图片/视频"?"视频":this.props.textIntro}</TextView>
                                        </View>:null
                                }

                                {
                                    this.props.mediaType == null || this.props.mediaType == undefined?
                                        <View style={[styles.centerView]}>
                                            <Image source={require("../img/merchant/group/addImgBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                            <TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro}</TextView>
                                        </View>:null
                                }
                            </View>
                            :
                            null
                    }
                    {cache}
                    {
                        this.props.showDelete && this.props.source && this.props.source.uri ?
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, right:0, }} >
                                <ActionSub onPress={this.editDelete} backgroundColor="#fb5d55" stroke="#ffffff" padding={6} width={12} height={12}/>
                            </View>
                            :
                            null
                    }
                </View>
            </TouchableOpacity>
        );
    }
}
