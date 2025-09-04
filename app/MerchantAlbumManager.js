'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    TouchableOpacity,
    BackHandler,
    ListView,
    Image,
    Dimensions,
    DeviceEventEmitter,
    Platform
} from 'react-native';
import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "./core/styles";
import util from "./core/util";
import NavView from './core/NavView';
import press from "./core/press";
import api from "./core/api"

import ScrollView from "./component/scrollview";
import Display from "./core/Display";
import MediaEditor from "./component/MediaEditor";
import MediaEditorGroup from "./component/MediaEditorGroup";
import MediaView from "./component/MediaView";
import TextView from "./component/TextView";
import TitleBar from "./component/TitleBar";
import ArrowLeft from "./component/ArrowLeft";
import MultiView from "./component/multiview";
import ImageEditor from "./component/ImageEditor";
import constant from "./core/constant";
import ShapeAdd from "./component/ShapeAdd";
import IndustryConstant from "./industry/IndustryConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MerchantAlbumManager extends NavView {

    constructor(props) {
        super(props);

        //封面背景
        this.bgImg = '';
        if (this.props.navigation.state.params.bgImg){
            this.bgImg = this.props.navigation.state.params.bgImg;
        }
        this.state = {
            status:'content',
            listBgId:null,
            listEnvId:null,
            listOtherId:null,
            listBg:[],
            listEnv:[],
            listOther:[],
            bgImg:this.bgImg,
        }
        this.isEdit = false;
        this.listBgSize = 6;
        this.listOtherSize = 12;
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        this.info();
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    componentWillMount(){
    }

    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitComfirmView);
    };

    exitComfirmView =()=>{
        if(this.isEdit)
        {
            util.AlertDialogSave('提示',"此次编辑的照片未保存，是否保存？",this.btnSave, ()=>{
                this.isEdit = false;
                this.exitView();
            });
        }else{
            this.exitView();
        }
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(this.isEdit)
        {
            if(scenes && scenes.length>0) {
                if (scenes[scenes.length - 1].route.routeName == "MerchantAlbumManager") {
                    util.AlertDialogSave('提示',"此次编辑的照片未保存，是否保存？",this.btnSave,  ()=>{
                        this.isEdit = false;
                        this.exitView();
                    });
                    return true;
                }
            }
            return false;
        }else{
            return false;
        }
    }

    info = () => {
        if (api.d.user) {
            if (this.state.bgImg.length == 0) {
                api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            }
            api.bizUserMerchantAlbumList(null, 0, 50, api.d.user.merchantCode, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var listBg = [];
            var listEnv = [];
            var listOther = [];
            var listBgId = null;
            var listEnvId = null;
            var listOtherId = null;
            for (var i = 0; i < data.length; i++) {
                if (data[i].type == 'bg') {
                    listBg = data[i].fileUrls;
                    listBgId = data[i].id;
                }else if (data[i].type == 'env') {
                    listEnv = data[i].fileUrls;
                    listEnvId = data[i].id;
                }else if (data[i].type == 'other') {
                    listOther = data[i].fileUrls;
                    listOtherId = data[i].id;
                }
            }
            if (listBg.length > 0 || listEnv.length > 0 || listOther.length > 0) {
                this.setState({listBg:listBg, listEnv:listEnv, listOther:listOther, listBgId:listBgId, listEnvId:listEnvId, listOtherId:listOtherId});
            }
        }
    };

    loadError = (status, resultCode, message, data) => {
        if (data) {
        }
    };

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var bgImg = '';
            if (data.bgUrls && data.bgUrls.length > 0){
                bgImg = data.bgUrls[0];
            }
            this.setState({bgImg:bgImg});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        Toast.show('获取封面照片失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    check = (src) => {
        var des = [];
        for(var i = 0; i < src.length; i ++){
            if(src[i]) {
                des.push(src[i]);
            }
            if(des && des.length >= 9){
                break;
            }
        }
        return des;
    };

    editSaves = (key, data, index) => {
        var src = this.src;
        var length = this.listOtherSize;
        if (index == 0) {
            src =  this.srcBg;
            length = this.listBgSize;
        }else if (index == 1) {
            src = this.srcEnv;
        }else if (index == 2) {
            src = this.srcOther;
        }

        if(key != -1){
            src = [];
        }
        for(var i = 0; i < data.length; i ++){
            if(data[i]) {
                src.push(data[i]);
            }
            if(src && src.length >= length){
                break;
            }
        }
        if (index == 0) {
            this.isEdit = true;
            this.setState({listBg:this.check(src)});
        }else if (index == 1) {
            this.isEdit = true;
            this.setState({listEnv:this.check(src)});
        }else if (index == 2) {
            this.isEdit = true;
            this.setState({listOther:this.check(src)});
        }
    };

    editSave = (key, data, index) => {
        var src = this.src;
        if (index == 0) {
            src =  this.srcBg;
        }else if (index == 1) {
            src = this.srcEnv;
        }else if (index == 2) {
            src = this.srcOther;
        }

        if(key == -1){
            src.push(data);
        } else {
            src[key] = data;
        }

        if (index == 0) {
            this.isEdit = true;
            this.setState({listBg:this.check(src)});
        }else if (index == 1) {
            this.isEdit = true;
            this.setState({listEnv:this.check(src)});
        }else if (index == 2) {
            this.isEdit = true;
            this.setState({listOther:this.check(src)});
        }
    };

    btnSave = () => {
        this.saveType = 0;
        if (this.state.listBgId) {
            this.saveType += 1;
            api.bizUserMerchantAlbumEdit(this.state.listBgId, "bg", JSON.stringify(this.state.listBg), this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
            //封面照片
            // if (this.state.listBg.length > 0) {
            //     var arr = [this.state.listBg[0]];
            //     var params = {
            //         item:'bg',
            //         value:JSON.stringify(arr),
            //     }
            //     api.bizMerchantEditItem(params);
            // }
        }else if (this.state.listBg.length > 0){
            this.saveType += 1;
            api.bizUserMerchantAlbumAdd("bg", JSON.stringify(this.state.listBg), this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
            //封面照片
            // var arr = [this.state.listBg[0]];
            // var params = {
            //     item:'bg',
            //     value:JSON.stringify(arr),
            // }
            // api.bizMerchantEditItem(params);
        }

        if (this.state.listEnvId) {
            this.saveType += 1;
            api.bizUserMerchantAlbumEdit(this.state.listEnvId, "env", JSON.stringify(this.state.listEnv), this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }else if (this.state.listEnv.length > 0){
            this.saveType += 1;
            api.bizUserMerchantAlbumAdd("env", JSON.stringify(this.state.listEnv), this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }

        if (this.state.listOtherId) {
            this.saveType += 1;
            api.bizUserMerchantAlbumEdit(this.state.listOtherId, "other", JSON.stringify(this.state.listOther), this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }else if (this.state.listOther.length > 0){
            this.saveType += 1;
            api.bizUserMerchantAlbumAdd("other", JSON.stringify(this.state.listOther), this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
        }
        if (this.saveType > 0) {
            this.setState({status:'loading'});
        }
    }

    bizMerchantEditItemSuccess = (status, resultCode, message, data) => {
        this.saveType -= 1;
        if (this.saveType == 0) {
            this.setState({status:'content'});
            this.isEdit = false;
            this.exitView();
            Toast.show('保存成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    bizMerchantEditItemError = (status, resultCode, message, data) => {
        this.saveType = 0;
        this.setState({status:'content'});
        Toast.show('保存失败！'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    getListViewSource = (list, length, index) => {
        var list = list;
        let src = [];
        var ll = [];
        for(var i = 0; i < list.length ; i++){
            var url = list[i].trim();
            if (url.length > 0) {
                var uri = api.toUrl(url);
                src.push(url);
                ll.push({index: ll.length, url: list[i], source: {uri: uri}});
            }
            if(ll.length >= length){
                break;
            }
        }
        if(list.length < length){
            ll.push({index:-1, uri:null, source:null});
        }
        if (index == 0) {
            this.srcBg = src;
        }else if (index == 1) {
            this.srcEnv = src;
        }else if (index == 2) {
            this.srcOther = src;
        }

        let lls = this.ds.cloneWithRows(ll);
        return lls;
    }

    /**
     * 判断宽度，高度，宽度不能小于750，宽高都不能同时超4096*4096，单边不能超4096*4，单张图片不能小于150k,如果压缩的图不能超10M
     * @param files
     */
    checkImageFile = (files) =>{
        var fs = [];
        var miniWidth = 0;
        var miniHeight = 0;
        var doubleWidth = 0;
        var singleWidth = 0;
        var miniSize = 0;
        var maxSize = 0;
        if(files.length>0){
            for(var i = 0;i<files.length;i++){
                var file = files[i];
                if(file){
                    var width = file.width;
                    var height = file.height;
                    var size = file.size;
                    if(size > 10*1024*1024){
                        maxSize = maxSize +1;
                    }else if(width < 500){
                        miniWidth = miniWidth +1;
                    }else if(height < 200){
                        miniHeight = miniHeight +1;
                    }else if(width > 4068 && height > 4068){
                        doubleWidth = doubleWidth +1;
                    }else if(width >4068*2 || height > 4068*2){
                        singleWidth = singleWidth +1;
                    }else{
                        fs.push(file);
                    }
                }
            }
        }
        var text = "";
        var text1="";
        var text2="";
        var text3="";
        var text4="";
        var text5="";
        if(miniWidth>0){
            text1 = "有"+miniWidth+"张图片像素宽度小于"+500+",";
        }
        if(miniHeight>0){
            text1 = "有"+miniHeight+"张图片像素宽高小于"+200+",";
        }

        if(doubleWidth>0){
            text2 = "有"+doubleWidth+"张图片像素宽度同时大于"+4068+",";
        }
        if(doubleWidth>0){
            text3 = "有"+singleWidth+"张图片像素宽或高大于"+8136+",";
        }
        if(maxSize>0){
            text5 = "有"+maxSize+"张图片经过压缩后仍大于"+10+"M"+",";
        }
        text = text1+text2+text3+text5;
        if(text != ""){
            text = "您"+text+"已取消该图片上传，请修改后重新上传!";
            util.AlertDialogNotice("图片上传错误提示",text,null);
        }
        return fs;
    }

    changeImgOnPress = () => {
        if(this.state.status == "loading")return;
        let wi = 1920;
        let hi = 960;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: true,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err){
                var fs = this.checkImageFile(files);
                if(fs.length > 0) {
                    var list = [];
                    for(var i = 0; i<fs.length; i++){
                        list.push(fs[i].uri);
                    }
                    api.uploadImages(list, 'merchant/bgUrl', wi, hi, this.editMediaSuccess, this.editMediaError);
                }
            }

        });
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if (data) {
            for(var i = 0; i < data.length ; i ++) {
                arr.push(this.getUrl(data[i]));
            }
            if (arr.length > 0) {
                var params = {
                    item:'bg',
                    value:JSON.stringify(arr),
                }
                api.bizMerchantEditItem(params, this.bizEditBgImgSuccess, this.bizEditBgImgError);
                this.setState({bgImg:arr[0]});
            }
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    bizEditBgImgSuccess = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('MerchantManageEdit');
        Toast.show('编辑成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    bizEditBgImgError = (status, resultCode, message, data) => {
        Toast.show('编辑失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    renderContentView = () => {
        // let rightView = this.getPressView(this.state.showDelete ? "完成" : "编辑", () => {this.setState({showDelete:!this.state.showDelete})});
        let rightView = this.getPressView("保存", this.btnSave);
        var bgLls = this.getListViewSource(this.state.listBg, 6, 0);
        var envLls = this.getListViewSource(this.state.listEnv, 12, 1);
        var otherLls = this.getListViewSource(this.state.listOther, 12, 2);


        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getMyBackView()} titleView={'照片墙'} rightView={rightView}/>
                <ScrollView>
                    <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), marginTop:Display.w1(15)}]}>
                        <TextView style={styles.fontTitle18}>主页背景墙</TextView>
                        <TextView style={{marginLeft:Display.w1(15), fontSize:12, color:'#a0a0a0'}}>最多6张</TextView>
                        <View style={styles.flex}/>
                        {/* <TouchableOpacity>
                            <TextView style={{fontSize:12, color:'#9574fb'}}>图片上传规范</TextView>
                        </TouchableOpacity> */}
                    </View>
                    <View style={[styles.middle,styles.center]}>
                        <ListView dataSource={bgLls} style={{marginTop:Display.w1(15), marginLeft:Display.w1(15)}}
                                  renderRow={(data) => {
                                      // 判断ios count为1时才能裁剪图片
                                      let count = data.index == -1 ? this.listBgSize - this.state.listBg.length : 1
                                      if (Platform.OS === 'ios') {
                                          count = 1;
                                      }
                                      return (
                                      data.index == -1 ?
                                          <ImageEditor key={"" + data.index} width={Display.w1(106)} height={Display.w1(106)} showAdd={true} showDelete={true}
                                                       imageWidth={1280}
                                                       imageHeight={960}
                                                       source={api.toSource(data.url)} data={data.index}
                                                       count={count}
                                                       onSave={ (key, data)=>{ this.editSave(key, data, 0); } }
                                                       onSaves={ (key, data)=>{ this.editSaves(key, data, 0); } }
                                                       upload={api.uploadFile} uploads={api.uploadFiles}
                                                       uploadPath={'merchant/album'}/>
                                          :
                                          <MediaView width={Display.w1(106)} height={Display.w1(106)} showDelete={true} borderWidth={Display.w1(3)} source={api.toSource(data.url)} list={this.state.listBg}
                                                     onSave={ (key, data)=>{ this.editSave(key, data, 0); } } onSaves={ (key, data)=>{ this.editSaves(key, data, 0); } } index={data.index} data={data.index}/>
                                  ); }}
                                  enableEmptySections={true} removeClippedSubviews={false}
                                  contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width - Display.w1(30)}}
                                  scrollEnabled={false}/>
                    </View>
                    <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), marginTop:Display.w1(15)}]}>
                        <TextView style={styles.fontTitle18}>企业封面照片</TextView>
                        <View style={styles.flex}/>
                    </View>
                    <View style={{marginTop:Display.w1(15), marginLeft:Display.w1(15)}}>
                        <TouchableOpacity style={{width:Display.w1(106), height:Display.w1(106)}} onPress={press.onPress(this.changeImgOnPress)}>
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, bottom:0, left:0, right:0,}} >
                                <ShapeAdd width={36} height={36} stroke='#999999'/>
                            </View>
                            <Image style={{width:Display.w1(106), height:Display.w1(106), borderRadius:2, resizeMode:'cover'}} source={api.toSource(this.state.bgImg)}/>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.middle, {paddingTop:Display.w1(20), paddingBottom:Display.w1(10)}]}>
                        <TouchableOpacity style={[styles.editLine]} onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})} )}>
                            <TextView style={{fontSize:12, color:'#2E6DFF'}}>点击查看平台《审核标准》</TextView>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default MerchantAlbumManager;