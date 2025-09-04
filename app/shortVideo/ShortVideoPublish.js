'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient'

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import press from '../core/press';
import util from '../core/util';
import api from '../core/api';
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import MultiView from "../component/multiview";
import TextInput from "../component/textinput";
import TitleBar from "../component/TitleBar";
import ShortVideoEventSelectPage from "./ShortVideoEventSelectPage";
import ShortVideoImageSelect from "./ShortVideoImageSelect";
import shortVideoApi from './services/api';

//短视频发布
class ShortVideoPublish extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        let eventData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.event)
        {
            eventData = this.props.navigation.state.params.event;
        }

        this.videoUrl = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.videoUrl)
        {
            this.videoUrl = this.props.navigation.state.params.videoUrl;
        }

        let Image = null;
        if (this.videoUrl) {
            Image = util.videoShotImg(this.videoUrl);
        }

        this.state={
            status:'content',
            title:'',
            event:eventData,
            videoImage:Image,
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    openImageSelect = () => {
        this.openView('ShortVideoImageSelect', {videoUrl:this.videoUrl, videoImage:this.state.videoImage, onPressSure:this.selectImageFunc})
    }

    openEventPage = () => {
        let eventCode = this.state.event ? this.state.event.code : null;
        this.openView('ShortVideoEventSelectPage', {eventCode:eventCode, onPressSure:this.selectEventFunc})
    }

    selectImageFunc = (data) => {
        this.setState({videoImage:data});
    }

    selectEventFunc = (data) => {
        this.setState({event:data});
    }

    btnPublish = (isDraft) => {
        if (!this.videoUrl) {
            Toast.show("未选择视频", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!this.state.event && isDraft == 0) {
            Toast.show("请选择商品", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var params = {};

        var jsonArr = [];
        let videoItem = {type:"video", value:this.videoUrl};
        if (this.state.videoImage) {
            videoItem.image = this.state.videoImage;
        }
        jsonArr.push(videoItem);
        if (this.state.title.length > 0) {
            jsonArr.push({type:"text",value:this.state.title});
            params.description = this.state.title;
        }

        params.merchantCode = this.merchantCode;
        params.url = this.videoUrl;
        if (this.state.event) {
            params.eventCodes = this.state.event.code;
        }
        params.isDraft = isDraft;
        params.jsonUrl = util.jsonStringify(jsonArr);
        shortVideoApi.shortVideoPublish(params, this.publishSuccess, this.publishError);
        this.setState({status:'loading'})
    }

    publishSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('shortVideoPublish');
        this.exitView();
    };

    publishError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    };

    renderVideoView = () => {
        return (
            <View style={[styles.editLine, {
                marginLeft: Display.w1(12),
                marginTop: Display.w1(16),
                width: Display.w1(351),
                height: Display.w1(114),
                padding: Display.w1(12),
                borderRadius: Display.w1(12),
                backgroundColor: 'rgba(255,255,255,0.3)'
            }]}>
                {
                    this.state.videoImage ?
                        <View style={[styles.editLine]}>
                            <TouchableOpacity style={{borderRadius:8, overflow:'hidden'}} onPress={this.openImageSelect}>
                                <ImageCache thumbnailRatio={1} width={Display.w1(90)} borderRadius={8}
                                            height={Display.w1(90)} resizeMode={'cover'}
                                            source={api.toSource(this.state.videoImage)}/>
                                <TextView style={[styles.absolute, {
                                    left: 0,
                                    bottom: 0,
                                    paddingHorizontal: Display.w1(8),
                                    paddingVertical: 1,
                                    backgroundColor: 'rgba(39,41,43,0.6)',
                                    borderTopRightRadius:8,
                                    fontSize:12, color:'#fff'
                                }]}>
                                    更换封面
                                </TextView>
                            </TouchableOpacity>
                            <TextInput onChangeText={(content) => { this.setState({title: content})}}
                                       placeholder="请添加视频标题" placeholderTextColor={"#FFF"}
                                       style={[{color:'#FFF', flex: 1,fontSize: 16, marginLeft:Display.w1(8), height:Display.w1(90)}]}
                                       maxLength={26}
                                       value={this.state.title}
                                       multiline = {true}
                                       blurOnSubmit={true}
                            />
                        </View>
                        :null
                }
            </View>
        )
    };

    renderEventItem = () => {
        if (!this.state.event) {
            return null;
        }
        let data = this.state.event;
        let fileUrls = null;
        try {
            if (data.fileJson) {
                fileUrls = JSON.parse(data.fileJson)
            }
        } catch (e) {
        }

        let fileImg = ""
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }

        //价格区间
        var minPrice = 0
        if (data.minPrice !== undefined && data.minPrice !== null) {
            //价格区间
            minPrice = util.fen2yuan(data.minPrice)
        } else if (data && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0) {
            for (var i = 0; i < data.onshelf.onshelfSkus.length; i++) {
                var sku = data.onshelf.onshelfSkus[i];
                if (i > 0 && sku.price < minPrice) {
                    minPrice = sku.price;
                } else {
                    minPrice = sku.price;
                }
            }
            minPrice = util.fen2yuan(minPrice);
        }
        let productTypeCodeName = '';
        let product = data.product;
        let typeCode = product ? product.typeCode : null;
        if (typeCode == 'virtual') {
            productTypeCodeName = '虚拟商品';
        } else if (typeCode == 'deposit') {
            productTypeCodeName = '定金商品';
        } else if (typeCode == 'logistics') {
            productTypeCodeName = '物流商品';
            if (data.addressType && data.addressType == 'merchant') {
                productTypeCodeName = '到店商品';
            }
        } else if (typeCode == 'service') {
            productTypeCodeName = '到店商品';
        } else if (typeCode === 'estate') {
            productTypeCodeName = '定金商品';
        }

        let eventTypeCodeName = data && data.typeCode === 'original' ? '原价商品' : data.typeCodeName

        return (
            <View style={[styles.editLine]}>
                <View style={{borderRadius:8, overflow:'hidden'}}>
                    <ImageCache thumbnailRatio={1} width={Display.w1(100)} borderRadius={8}
                                height={Display.w1(100)} resizeMode={'cover'}
                                source={api.toSource(fileImg)}/>
                    <TextView style={[styles.absolute, {
                        left: 0,
                        bottom: 0,
                        paddingHorizontal: Display.w1(8),
                        paddingVertical: 1,
                        backgroundColor: 'rgba(39,41,43,0.6)',
                        borderTopRightRadius:8,
                        fontSize:12, color:'#fff'
                    }]}>
                        更换商品
                    </TextView>
                </View>
                <View style={{marginLeft:Display.w1(8), height:'100%'}}>
                    {
                        data.title ?
                            <TextView style={{fontSize:16, color:'#fff', width:Display.w1(210)}} numberOfLines={2}>{data.title}</TextView>
                            :null
                    }
                    <View style={[styles.line, styles.bottom, {marginTop: Display.w1(5)}]}>
                        <TextView style={{fontSize:10, color:'#FF3B30', fontWeight:'500'}}>¥</TextView>
                        <TextView style={{fontSize:18, color:'#FF3B30', fontWeight:'500'}}>{minPrice}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[styles.editLine]}>
                        <View style={[styles.centerView, { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: Display.w1(4), borderRadius:9, height:Display.w1(18), marginRight:Display.w1(4)}]}>
                            <TextView style={{ fontSize: 12, color: '#fff'}}>{productTypeCodeName}</TextView>
                        </View>
                        {
                            api.d.event_hidden == 1 && Platform.OS === "ios" ? null :
                                <View style={[styles.centerView, { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: Display.w1(4), borderRadius:9, height:Display.w1(18)}]}>
                                    <TextView style={{ fontSize: 12, color: '#fff'}}>{eventTypeCodeName}</TextView>
                                </View>
                        }
                    </View>
                </View>
            </View>
        )
    }

    renderEventView = () => {
        return (
            <React.Fragment>
                <TextView style={{fontSize:14, color:'#fff', marginLeft: Display.w1(12), marginTop:Display.w1(24)}}>链接商品</TextView>
                <TouchableOpacity style={[styles.editLine, {
                    marginLeft: Display.w1(12),
                    marginTop: Display.w1(10),
                    width: Display.w1(351),
                    height: Display.w1(124),
                    padding: Display.w1(12),
                    borderRadius: Display.w1(12),
                    backgroundColor: 'rgba(255,255,255,0.3)'
                }]} onPress={this.openEventPage}>
                    {
                        this.state.event ?
                            this.renderEventItem()
                            :
                            <View style={[styles.editLine]}>
                                <View style={{height:Display.w1(90), width:Display.w1(90), borderRadius:8, backgroundColor:'#d8d8d8'}}/>
                                <TextView style={{fontSize:16, color:'#fff', marginLeft:Display.w1(8)}}>
                                    点击添加商品
                                </TextView>
                            </View>
                    }
                </TouchableOpacity>
            </React.Fragment>
        )
    };

    renderBottomView = () => {
        return (
            <View style={[styles.editLine, {height:Display.w1(80), backgroundColor:'#252537'}]}>
                <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress(this.btnPublish, 1)}>
                    <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/draft.png')}/>
                    <TextView style={{fontSize:15, color:'#fff', marginTop:Display.w1(4)}}>草稿箱</TextView>
                </TouchableOpacity>
                <TouchableOpacity style={{marginRight:Display.w1(12)}} onPress={press.onPress(this.btnPublish, 0)}>
                    <LinearGradient colors={['#5ABDFF', '#2E6DFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.centerView, {height:Display.w1(44), width:Display.w1(254), borderRadius:Display.w1(22)}]}>
                        <TextView style={{fontSize:18, color:'#fff', fontWeight:'500'}}>发布上平台审核</TextView>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        )
    }

    renderContentView = () => {
        return (
            <LinearGradient colors={['rgba(12,24,50,1)', 'rgba(39,41,43,1)']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{height:'100%', width:'100%'}}>
                <TitleBar leftView={this.getBackView('bgWhite')} titleColor={'#ffffff'} titleView={"发布"} backgroundColor={'transparent'}/>
                {this.renderVideoView()}
                {this.renderEventView()}
                <View style={styles.flex}/>
                {this.renderBottomView()}
            </LinearGradient>
        )
    };

    render() {
        return (
            <View style={{flex:1}}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}

export default ShortVideoPublish;
