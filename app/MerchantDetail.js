'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';

import {
    View, Image, TouchableOpacity, ImageBackground, ListView, ScrollView, Dimensions, Linking
} from 'react-native';

import styles from "./core/styles";
import NavView from './core/NavView';
import press from "./core/press";
import api from "./core/api"
import constant from "./core/constant";
import Display from "./core/Display";
import util from "./core/util";
import TextView from "./component/TextView";
import ImageCache from "./component/ImageCache";
import VideoCache from "./component/VideoCache";
import DropDownMenu from "./component/DropDownMenu";
import PopupWindow from "./component/PopupWindow";
import ArrowRight from "./component/ArrowRight";
import MerchantExhibition from "./merchantNews/MerchantExhibition";
import NomalEmpty from "./empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//动态
class MerchantDetail extends NavView {

    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        this.state = {
            showLine:false,
            showIntro:false,
            dynamicTypeNameArr:[],//动态类型名称列表
            refreshView:true,
            selectDyTypeIndex:-1,
        };
        this.isRefreshing = false;

        //动态类型列表
        this.dynamicTypeArr = [];
        //动态类型高度列表
        this.dyTypeHeight = [];
        this.code = this.props.code;
        this.phoneList = [];

        this.videoSource = {};

        if (this.props.data) {
            if (this.props.data && this.props.data.data && this.props.data.data.phone && this.props.data.data.phone.length > 0) {
                var arr = this.props.data.data.phone.split(',');
                for(var i = 0;i<arr.length;i++){
                    var item = arr[i];
                    if(item.length>0){
                        this.phoneList.push(item);
                    }
                }
            }
        }
        this.bInitData = false;
        this.bShow = this.props.bShow;
    }

    static defaultProps = {
        data:null,
        code:null,
        dyTypeArr:[],
        onPressRefresh:null,
        onLayoutDynamicTypeName:null,
        onPressScrollToDynamic:null,
        bShow: false,
        backgroundColor:'transparent',
    };

    props : {
        code:any,
        data:any,
        dyTypeArr:any,
        onPressRefresh:PropTypes.func,
        onLayoutDynamicTypeName:PropTypes.func,
        onPressScrollToDynamic:PropTypes.func,
        bShow: PropTypes.bool,
        backgroundColor:PropTypes.string,
    };

    componentDidMount() {
        this.initData();
    }

    componentWillUnmount() {
    }

    shouldComponentUpdate(nextProps, nextState) {
        this.bShow = nextProps.bShow;
        if (nextProps.bShow) {
            if (this.bShow && !this.bInitData) {
                this.initData();
            }
        }
        return true;
    }

    initData = () => {
        if (!this.bShow) {
            return;
        }

        if (this.props.dyTypeArr && this.props.dyTypeArr.length > 0) {
            this.bInitData = true;
            this.load();
        }
    }

    load = () => {
        if (!this.bShow) {
            return;
        }

        this.dynamicTypeArr = [];
        this.dyTypeHeight = [];
        this.state.dynamicTypeNameArr = [];
        for(var j = 0;j<this.props.dyTypeArr.length;j++){
            if(!this.props.dyTypeArr[j].tagCode){
                this.state.dynamicTypeNameArr.push(this.props.dyTypeArr[j]);
            }
        }
        for (var i = 0; i < this.state.dynamicTypeNameArr.length; i++) {
            this.dynamicTypeArr.push([]);
            this.dyTypeHeight.push(null);
        }

        for (var i = 0; i < this.state.dynamicTypeNameArr.length; i++) {
            let index = i;
            if(this.state.dynamicTypeNameArr[i] && this.state.dynamicTypeNameArr[i].type && !this.state.dynamicTypeNameArr[i].tagCode){
                var params = {merchantCode:this.code, type:this.state.dynamicTypeNameArr[i].type, skip:0, limit:6, hidden:1, setMerchant:true, cache:false};
                api.bizUserMerchantNewList(params,
                    (status, resultCode, message, data)=>{
                        this.merchantNewListSuccess(data, index);
                    },
                    (status, resultCode, message, data)=>{
                        this.merchantNewListError(data, index);
                    },
                );
            }
        }
    }

    merchantNewListSuccess = (data, index) =>{
        try{
            if (data) {
                this.dynamicTypeArr[index] = data;
                this.setState({refreshView:true});

                for (var i = 0; i < data.length; i++) {
                    let subIndex = i;
                    var itemData = data[i];

                    var firstFile = null;
                    if (itemData.json && itemData.json.length > 0) {
                        var jsonArr = JSON.parse(itemData.json);
                        for (var j = 0; j < jsonArr.length; j++) {
                            var item = jsonArr[j];
                            if ((item.type == 'image' || item.type == 'video') && !firstFile) {
                                firstFile = item.value;
                                break;
                            }else if (item.type == 'link' && item.image) {
                                firstFile = item.image;
                                break;
                            }else if (item.type == 'web' && item.value && item.value.image) {
                                firstFile = item.image;
                                break;
                            }
                        }
                    }else if (itemData.fileUrls && itemData.fileUrls.length > 0) {
                        var fileUrls = JSON.parse(itemData.fileUrls);
                        firstFile = fileUrls[0];
                    }

                    if (firstFile && util.isVideo(firstFile)) {
                        let mainIndex = index;
                        //请求转换点播地址
                        api.convert_vod_info(
                            firstFile,
                            (status, resultCode, message, data) => {
                                this.convertSuccess(mainIndex, subIndex, status, resultCode, message, data)
                            },
                            this.convertError
                        );
                    }
                }
            }
        }catch (e) {
        }
    }

    merchantNewListError = (data, index) =>{
    }

    convertSuccess = (mainIndex, subIndex, status, resultCode, message, data) =>{
        if(data && data.desUri){
            var typeArr = {};
            if (this.videoSource[mainIndex]) {
                typeArr = this.videoSource[mainIndex];
            }
            typeArr[subIndex] = data.desUri;
            this.videoSource[mainIndex] = typeArr;
            this.setState({refreshView:true});
        }
    }

    convertError =(status, resultCode, message, data) =>{
    }

    _onLayoutDyTypeName = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if (height > 0) {
            if (this.props.onLayoutDynamicTypeName) {
                this.props.onLayoutDynamicTypeName({x:x, y:y, width:width, height:height});
            }
        }
    }

    _onLayoutDyType = (e, index) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.dyTypeHeight[index] = {x:x, y:y, width:width, height:height};
    }

    showLine = () =>{
        this.setState({showLine:true});
    }

    showLineOff = (line) =>{
        this.setState({showLine: false});
        if (this.phoneList.length > 0 && this.phoneList[line]) {
            this.callPhone(this.phoneList[line]);
        }
    }

    btnCallPhone = () => {
        if (this.phoneList.length == 1) {
            this.callPhone(this.phoneList[0]);
        }else if (this.phoneList.length > 0) {
            this.showLine();
        }
    }

    callPhone = (phone) => {
        Linking.canOpenURL("tel:"+phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:"+phone);
            }
        }).catch((err) => {
        });
    }

    btnOpenMerchantExhibitioinDetail = (data) => {
        if (data) {
            var listData = this.dynamicTypeArr[data.typeIndex];
            if (listData[data.index]) {
                this.openView('MerchantNewsDetail', {data:listData[data.index]});
            }
        }
    }

    btnOpenMerchantExhibition = (type) => {
        if (this.code) {
            this.openView('MerchantExhibition', {code:this.code, type});
        }
    }

    getDynamicTypeHeight = (index) => {
        if (this.dynamicTypeArr[index] && this.dynamicTypeArr[index].length > 0 && this.dyTypeHeight[index]) {
            var y = this.dyTypeHeight[index].y;
            return y;
        }
        return 0;
    }

    selectDyType = (index) => {
        this.setState({selectDyTypeIndex:index});
        var y = 0;
        if (this.props.onPressScrollToDynamic) {
            var y = this.getDynamicTypeHeight(index);
            this.props.onPressScrollToDynamic(y);
        }
    }

    btnExhibitionNew = (id) => {
        if (this.props.data && this.props.data.tagCode) {
            this.openView("MerchantNewsAdd",{tagCode:this.props.data.tagCode});
        }
    }

    getEmptyView = () => {
        //商家自己看
        if (api.d.user && this.code == api.d.user.merchantCode) {
            return (
                <View style={[styles.flex, styles.centerView]}>
                    <View style={[styles.flex, styles.right, {width:screenW}]}>
                        <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                        <TouchableOpacity onPress={press.onPress(this.btnExhibitionNew)} style={[styles.centerView, {backgroundColor: global_mainColor.mainColor , height:Display.w1(48)}]}>
                            <TextView style={{color:'#ffffff', fontSize:16}}>发布动态</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }

        //别人看
        return (
            <View style={[styles.flex, styles.centerView]}>
                <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
            </View>
        );
    }

    getDynamicTypeNameView = (text, typeIndex) => {
        if (!text) {
            return null;
        }

        var ViewObj = [];
        for (var i = 0; i < text.length;) {
            var textView = [];
            for (var j = 0; j < 2; j++) {
                if (!text[i]) {
                    i++;
                    break;
                }
                textView.push(<TextView key={j} style={{fontSize:14, color:this.state.selectDyTypeIndex == typeIndex ? global_mainColor.mainColor : '#a0a0a0'}}>{text[i]}</TextView>);
                i++;
            }
            var lineView = <View key={i} style={[styles.line]}>
                {
                    textView
                }
            </View>
            ViewObj.push(lineView);
        }

        return(
            <View style={[styles.centerView]}>
                {
                    ViewObj
                }
            </View>
        );
    }

    //单个动态view typeIndex:动态类型index, index：动态index
    getDynamicImageView = (data, typeIndex, index) => {
        if (!data) {
            return null;
        }


        if ((!data.fileUrls || (data.fileUrls && data.fileUrls.length == 0)) && (!data.json || (data.json && data.json.length == 0))) {
            return null;
        }

        var file = null;
        var file3D = null;
        var fileLength = 0;
        var bIs3DImg = false;
        var description = data.description ? data.description : '';
        try{
            if (data.json && data.json.length > 0) {
                var jsonArr = JSON.parse(data.json);
                for (var i = 0; i < jsonArr.length; i++) {
                    var item = jsonArr[i];
                    if ((item.type == 'image' || item.type == 'video') && !file) {
                        file = item.value;
                        if (util.isVideo(item.value)) {
                            if (this.videoSource[typeIndex] && this.videoSource[typeIndex][index]) {
                                file = this.videoSource[typeIndex][index];
                            }
                        }
                    }else if (item.type == 'link' && item.image && !file3D) {
                        if (item.is3D) {
                            file3D = item.image;
                            bIs3DImg = true;
                        }
                    }else if (item.type == 'web' && item.value && item.value.image && !file3D) {
                        file3D = item.value.image;
                        bIs3DImg = true;
                    }else if (item.type == 'text' && description.length == 0) {
                        description = item.value;
                    }
                }
                for (var i = 0; i < jsonArr.length; i++) {
                    var item = jsonArr[i];
                    if (item.type == 'image' || item.type == 'video') {
                        fileLength++;
                    }else if (item.type == 'link' && item.image) {
                        fileLength++;
                    }else if (item.type == 'web' && item.value && item.value.image) {
                        fileLength++;
                    }
                }
            }else if (data.fileUrls && data.fileUrls.length > 0) {
                var fileUrls = data.fileUrls;
                file = fileUrls[0];
                fileLength = data.fileUrls.length;
            }
        }catch (e) {
        }
        var cache = null;
        if (!file3D && file && util.isAudio(file)) {
            cache = <VideoCache width={Display.w1(170)} height={Display.w1(210)} source={api.toSource(file)} muted={true} showPoster={true} repeat={false} autoPlay={false} resizeMode="cover"/>;
        } else if (!file3D && file && util.isVideo(file)) {
            cache = <View>
                <ImageCache width={Display.w1(170)} height={Display.w1(210)} source={api.toSource(util.videoShotImg(file))} borderRadius={3}/>
                <View style={[styles.center,styles.middle,styles.absolute,{width:Display.w1(170),height:Display.w1(210)}]}>
                    <Image style={{width:Display.w1(40),height:Display.w1(40),borderRadius:2}} source={require("./img/merchant/videoDefault.png")}></Image>
                </View>
            </View>
        } else if (util.isImage(file3D)) {
            if (bIs3DImg) {
                cache = <View>
                    <ImageCache resizeMode ={'cover'} width={Display.w1(170)} height={Display.w1(210)} source={api.toSource(file3D)}borderRadius={3}/>
                    <View style={[styles.center,styles.middle,styles.absolute,{width:Display.w1(170),height:Display.w1(210)}]}>
                        <Image style={{width:Display.w1(32),height:Display.w1(32)}} source={require("./merchantNews/newItem/icon/icon_panorama.png")}></Image>
                    </View>
                </View>
            }else {
                cache = <ImageCache resizeMode ={'cover'} width={Display.w1(170)} height={Display.w1(210)} source={api.toSource(file)}borderRadius={3}/>
            }
        } else if (util.isImage(file)) {
            cache = <View>
                <ImageCache resizeMode ={'cover'} width={Display.w1(170)} height={Display.w1(210)} source={api.toSource(file)}borderRadius={3}/>
            </View>
        }else {
            cache = <View style={{width:Display.w1(170), height:Display.w1(210), borderRadius:3}}/>
        }

        return(
            <TouchableOpacity onPress={press.onPress(this.btnOpenMerchantExhibitioinDetail, {typeIndex, index})} activeOpacity={1}>
                {
                    cache
                }
                {/*<MediaView width={iw} height={iw} source={api.toSource(data)}/>*/}
                {/*<Image style={{width:Display.w1(170), height:Display.w1(210), borderRadius:3}} source={api.toSource(data.fileUrls[0])}/>*/}
                <ImageBackground style={[styles.absolute, styles.line, styles.middle, {width:Display.w1(40), height:Display.w1(20), right:Display.w1(10), top:Display.w1(10)}]}
                    source={require('./img/icon/imgBg.png')} resizeMode={'stretch'}
                >
                    <View style={styles.flex}/>
                    <View style={[styles.flex, styles.centerView]}>
                        <TextView style={{fontSize:12, color:'#ffffff'}}>{fileLength}</TextView>
                    </View>
                </ImageBackground>
                <View style={[styles.absolute, {bottom:0, paddingLeft:Display.w1(5), paddingRight:Display.w1(5), paddingBottom:Display.w1(5)}]}>
                    <Image resizeMode={"stretch"} source ={require("./img/merchant/hyitem.png")} style={[styles.absolute, {bottom:0, width:Display.w1(170), height:Display.w1(100)}]}></Image>
                    <TextView style={{width:Display.w1(160), fontSize:14, color:'#ffffff',textShadowOffset:{width:0.4, height:0.4},
                        textShadowColor:'#323232'}} ellipsizeMode={"tail"} numberOfLines={3}>{description}</TextView>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(5)}]}>
                        <View style={[styles.flex]}/>
                        <View style={[styles.padding2, styles.centerView, {borderWidth:1, borderColor:'#ffffff', borderRadius:3}]}>
                            <TextView style={{fontSize:10, color:'#ffffff',textShadowOffset:{width:0.4, height:0.2},
                                textShadowColor:'#323232'}}>{data.typeName}</TextView>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    getDynamicTypeView = (arr, index) => {
        if (arr && arr.length > 0) {
            var typeName = arr[0].typeName;
            var dyArr = [];

            var ViewObj = [];
            for (var i = 0; i < arr.length;) {
                var dyArr = [];
                for (var j = 0; j < 2; j++) {
                    if (!arr[i]) {
                        i++;
                        break;
                    }
                    dyArr.push(
                        <View style={{marginRight:Display.w1(5), marginTop:Display.w1(10)}} key={j}>
                            {
                                this.getDynamicImageView(arr[i], index, i)
                            }
                        </View>
                    );
                    i++;
                }
                var lineView = <View key={i} style={[styles.line]}>
                    {
                        dyArr
                    }
                </View>
                ViewObj.push(lineView);
            }

            return (
                <View style={[{paddingLeft:Display.w1(15), paddingRight:Display.w1(15), marginTop:Display.w1(20)}]} key={index} onLayout={ (e)=>{this._onLayoutDyType(e, index);} }>
                    <TouchableOpacity style={[styles.flex, styles.line, styles.middle]} onPress={press.onPress(this.btnOpenMerchantExhibition, arr[0].type)}
                                      activeOpacity={0.95}
                    >
                        <TextView style={{fontSize:18, color:'#323232'}}>{typeName}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#323232', marginRight:Display.w1(10)}}>更多</TextView>
                        <ArrowRight stroke={'#323232'}/>
                    </TouchableOpacity>
                    {
                        ViewObj
                    }
                </View>
            );
        }else {
            return null;
        }
    }

    render() {
        if (!this.bShow) {
            return null;
        }

        var data = this.props.data;
        if (!data) {
            return null;
        }
        var strDistanceArr = [];
        for (var i = 0; i < data.data.addr.length; i++) {
            strDistanceArr.push(<TextView key={'a'+i} style={{fontSize:14, color:"#323232"}}>{data.data.addr[i]}</TextView>);
        }
        for (var i = 0; i < data.distance.length; i++) {
            if (i == 0) {
                strDistanceArr.push(<TextView key={'c'+i} style={{fontSize:14, color:"#eeeeee", marginLeft:5, marginRight:5}}>{'|'}</TextView>);
            }
            strDistanceArr.push(<TextView key={'b'+i} style={{fontSize:14, color:global_mainColor.mainColor}}>{data.distance[i]}</TextView>);
        }

        var intro = data.data.intro ? data.data.intro : '';
        if (!this.state.showIntro && intro.length > 50) {
            intro = intro.substring(0, 50);
            intro = intro + '...'
        }

        //分类型展示动态
        var arrDynamic = [];
        for (var i = 0; i < this.dynamicTypeArr.length; i++) {
            arrDynamic.push(this.getDynamicTypeView(this.dynamicTypeArr[i], i));
        }

        //动态类型名
        var arrDynamicTypeName = [];
        var dynamicTypeNameArr = this.state.dynamicTypeNameArr;
        for (var i = 0; i < dynamicTypeNameArr.length;) {
            var arrStateLine = [];
            for (var j = 0; j < 4; j++) {
                if (!dynamicTypeNameArr[i]) {
                    i++;
                    break;
                }
                let index = i;
               // var textView = this.getDynamicTypeNameView(dynamicTypeNameArr[i].typeName, index);
                arrStateLine.push(<TouchableOpacity style={[styles.line,styles.centerView,{marginRight:Display.w1(20), height:Display.w1(30)}]} key={i} onPress={press.onPress(this.selectDyType, index)}>
                    {
                        util.isEmojiCharacter(dynamicTypeNameArr[i].typeName) ?
                            <TextView style={{fontSize:14, color:'#a0a0a0'}}>{dynamicTypeNameArr[i].typeName}</TextView>
                            :
                            <TextView key={j} style={{fontSize:14, color:this.state.selectDyTypeIndex == index ? global_mainColor.mainColor : '#a0a0a0'}}>{dynamicTypeNameArr[i].typeName}</TextView>
                    }
                </TouchableOpacity>);
                i++;
            }
            var arrStateView =  <View key={i} style={[styles.line]}>
                {
                    arrStateLine
                }
            </View>
            arrDynamicTypeName.push(arrStateView);
        }

        return (
            <View style={{overflow: 'hidden',backgroundColor:this.props.backgroundColor}}>
                {/*<View style={[styles.line, {paddingLeft:Display.w1(15), marginTop:Display.w1(16)}]}>*/}
                    {/*<View>*/}
                        {/*<View style={[styles.line, styles.middle]}>*/}
                            {/*<TouchableOpacity style={[styles.line, {marginTop:Display.w1(10)}]} onPress={press.onPress( ()=>{ this.openView('LocationFullScreen',{location:{lng:data.data.lng, lat:data.data.lat, addr:data.data.addr, name:data.data.name}}); } )}>*/}
                                {/*<Image source={require("./img/icon/location.png")}  style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}}/>*/}
                                {/*/!*<TextView style={{fontSize:14, color:"#323232", marginRight:5}}>地点:</TextView>*!/*/}
                                {/*<View style={[styles.line, {flexWrap:'wrap', width:Display.w1(240)}]}>*/}
                                    {/*{*/}
                                        {/*strDistanceArr*/}
                                    {/*}*/}
                                {/*</View>*/}
                            {/*</TouchableOpacity>*/}
                            {/*{*/}
                                {/*this.phoneList.length > 0 ?*/}
                                    {/*<TouchableOpacity style={{marginLeft:Display.w1(40)}} onPress={press.onPress(this.btnCallPhone)}>*/}
                                        {/*<Image source={require("./img/icon/phone.png")}  style={{width:Display.w1(20), height:Display.w1(20), marginRight:Display.w1(8)}}/>*/}
                                    {/*</TouchableOpacity>*/}
                                    {/*:*/}
                                    {/*null*/}
                            {/*}*/}
                        {/*</View>*/}
                        {/*<View style={[styles.line, {marginTop:Display.w1(10)}]}>*/}
                            {/*<Image source={require("./img/icon/notice.png")}  style={{width:Display.w1(15), height:Display.w1(16), marginRight:Display.w1(8)}}/>*/}
                            {/*/!*<TextView style={{fontSize:14, color:"#323232", marginRight:5}}>企业公告:</TextView>*!/*/}
                            {/*<TextView style={{fontSize:14, color:"#323232", marginRight:5, width:Display.w1(240)}}>{intro}</TextView>*/}
                            {/*{*/}
                                {/*intro.length > 50 ?*/}
                                    {/*<View>*/}
                                    {/*{*/}
                                        {/*this.state.showIntro ?*/}
                                            {/*<TouchableOpacity style={{padding:10}} onPress={()=>{this.setState({showIntro:!this.state.showIntro})}}>*/}
                                                {/*<ArrowUp/>*/}
                                            {/*</TouchableOpacity>*/}
                                            {/*:*/}
                                            {/*<TouchableOpacity style={{padding:10}} onPress={()=>{this.setState({showIntro:!this.state.showIntro})}}>*/}
                                                {/*<ArrowDown/>*/}
                                            {/*</TouchableOpacity>*/}
                                    {/*}*/}
                                    {/*</View>*/}
                                    {/*:*/}
                                    {/*null*/}
                            {/*}*/}
                        {/*</View>*/}
                    {/*</View>*/}
                {/*</View>*/}
                {
                    arrDynamic.length>0?
                        <View style={{paddingBottom:Display.w1(25)}}>
                            {/*动态类型名字列表*/}
                            <View style={{marginBottom:Display.w1(10),marginTop:Display.w1(10),marginRight:Display.w1(15),marginLeft:Display.w1(15),height:Display.w1(30)}} onLayout={this._onLayoutDyTypeName}>
                                {
                                    <ScrollView
                                        horizontal={true}
                                        showsHorizontalScrollIndicator={false}
                                        style={{height:Display.w1(30)}}
                                    >
                                        {arrDynamicTypeName}
                                    </ScrollView>
                                }
                            </View>
                            {
                                arrDynamic
                            }
                        </View>
                        :
                        this.getEmptyView()
                }
                {
                    this.state.showLine ?
                        <PopupWindow visible={this.state.showLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showLineOff} mText = {this.phoneList} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );
    }

}

export default MerchantDetail;
