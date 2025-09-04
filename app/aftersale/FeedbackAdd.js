import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {View, Image, TouchableOpacity, Dimensions, ListView, Platform, DeviceEventEmitter} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import Toast from "react-native-root-toast";
import ButtonSubmit from "../component/ButtonSubmit";
import WordLimitTextArea from "../component/WordLimitTextArea";
import TextInput from "../component/textinput";
import FeedbackAddItem from "./FeedbackAddItem";
import MediaEditorGroup from "../card/MediaEditorGroup";
import util from "../core/util";
import DeviceInfo from "react-native-device-info";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 发布意见反馈
 * author lhf
 * date 2019-12-10 17:23:50
 */
class FeedbackAdd extends NavView{
    //初始化定义
    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        this.type = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type) {
            this.type = this.props.navigation.state.params.type;
        }
        this.state = {
            status:'init',
            listBg:[],
            isYesShow:0,
            intro:"",
            phone:api.d.user.phone,
            account:"",
            compname:"",
            promoterCode:"",
            typeList:[],
            feedTypeId:0,
            companyName:"",
            type:this.type,
        };
        this.listOtherSize = 6;

    }
    componentDidMount() {
        this.loadTypeList();
        this.loadMe();
    }

    componentWillUnmount() {

    }
    //获取企业信息
    loadMe=()=>{
        if(this.state.type==1){
            this.setState({status: 'loading'});
            if(api.d.user.merchantCode){
                api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.loadTypeError);
            }
        }
    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            // console.warn(data.name);
            this.setState({companyName:data.name});
        }
    };
    //获取问题类型
    loadTypeList=()=>{
        this.setState({status: 'loading'});
        var params={};
        api.get_back_type(params,this.loadTypeSuccess,this.loadTypeError);
    }

    loadTypeSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        //console.warn(data);
        var fid=0;
        if(data !=null&&data.length>0){
            var list=[];
            for(var i=0;i<data.length;i++){
                var type=data[i];
                if(i==0){
                    fid=type.id;
                    type.isYesShow=true;
                }else{
                    type.isYesShow=false;
                }
                list.push(type);
            }
            this.setState({typeList:list,feedTypeId:fid});

        }

    };

    loadTypeError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    };
    getListViewSource = (list, length, index) => {
        var list = list;
        let src = [];
        var ll = [];
        if(list&&list.length>0)
        {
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
        }

        if(list.length < length){
            ll.push({index:-1, uri:null, source:null});
        }


        let lls = this.ds.cloneWithRows(ll);
        return lls;
    }
    //图片关联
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
    //图片关联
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
        }
    };
    //图片关联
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
        }
    };

    //选择问题类型
    ckitem =(data)=>{
        if(data){
            var list=[];
            var fid=this.state.feedTypeId;
            for(var i=0;i<this.state.typeList.length;i++){
                var type=this.state.typeList[i];
                if(data.id == type.id){
                    fid=type.id;
                    type.isYesShow=true;
                }else{
                    type.isYesShow=false;
                }
                list.push(type);
            }
            this.setState({typeList:list,feedTypeId:fid});
        }
    }
    //提交
    submit()
    {
        var params=[];
        if(this.state.intro){
            params.content=this.state.intro;
        }else{
            Toast.show("请输入反馈内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if(this.state.companyName){
            params.companyName=this.state.companyName;
        }else{
            params.companyName= api.d.user.nickname;
        }

        if(api.d.user.code){
            params.promoterCode=api.d.user.code;
        }
        if(this.state.phone){
            params.phone=this.state.phone;
        }
        if(this.state.feedTypeId!=0){
            params.feedTypeId=this.state.feedTypeId;
        }else{
            return;
        }
        //console.warn(this.state.listBg);
        if(this.state.listBg.length>0){
            params.url=JSON.stringify(this.state.listBg);
        }

        //软件版本号
        if(api.d.deviceVersion){
            params.version = api.d.deviceVersion;
        }

        //设备名称
        if(DeviceInfo.getDeviceName()){
            params.deviceInfo = DeviceInfo.getDeviceName();
        }

        this.setState({status:'loading'});
       api.post_back_add(params,this.submitSuccess,this.submitError);

    }
    submitSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show("提交成功", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        this.exitView();


    };
    submitError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show("提交失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };
    renderContentView = () => {
        var bgLls = this.getListViewSource(this.state.listBg, 3, 0);
        var typeView=[];
        var name="";
        if(this.state.companyName){
            name=this.state.companyName;
        }else{
            name= api.d.user.nickname;
        }

        if(this.state.typeList&&this.state.typeList.length>0){
            for(var i=0;i<this.state.typeList.length;i++){
                var item=this.state.typeList[i];
                typeView.push(<FeedbackAddItem  onPress={this.ckitem} data={item} key={"key"+i}/>);
            }
        }
        return (
             <View style={styles.container}>
                 <ScrollView style={[{backgroundColor:'#ffffff'}]}>

                     <View style={[styles.container,{padding:Display.w1(15)}]}>
                         <TextView style={styles.fontDeep16}>问题反馈类型</TextView>
                         <View style={[styles.line,styles.middle,{flexDirection:"row", display:'flex',justifyContent: 'flex-start',alignItems: 'flex-start', flexWrap: 'wrap'}]}>
                             {typeView}

                         </View>
                     </View>

                     <View style={[styles.container,{marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                         <TextView style={styles.fontDeep16}>反馈内容</TextView>
                         <View style={[styles.container,styles.marginTop10]}>
                             <WordLimitTextArea ref={(WordLimitTextArea)=>{this.WordLimitTextArea = WordLimitTextArea;}}
                                                maxLength={120}
                                                placeholderString={"不能愉快的使用现有功能？上传相关页面截图能方便我们快速解决问题噢~"}
                                                value={this.state.intro}
                                                onPressChangeText={(text)=>{
                                                    this.state.intro = text;
                                                }}
                                                style={{
                                                    fontSize: 12,
                                                    padding: Display.w1(10),
                                                    flex: 1,
                                                }}
                             />
                         </View>
                     </View>

                     <View style={[styles.line,styles.middle,styles.center,{margin:Display.w1(15)}]}>
                         <MediaEditorGroup
                             mediaType={"image"}
                             borderRadius={4}
                             data={this.state.listBg} size={3}
                             onSave={(arr) =>{ this.setState({listBg:arr})}} upload={api.uploadFile} uploads={api.uploadFiles}
                             uploadPath="service/event"/>
                     </View>

                     <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)} key={"line2"}/>
                     <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15),paddingBottom:Display.w1(10)}}>
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"20%"}]}>
                                 <TextView style={styles.fontDeep16}>手机号码</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"80%"}]}>
                                 <TextInput onChangeText={(content) => {
                                     var re = /^[0-9]*$/;
                                     if(re.test(content)){
                                         this.setState({phone: content});
                                     }
                                 }}
                                            keyboardType="numeric"
                                            placeholder="请输入手机号(选填),便于我们与您联系噢" underlineColor='#32323200'
                                            placeholderTextColor={"#a0a0a0"}
                                            maxLength={11}
                                            style={[styles.fontDeep16,{ flex: 1, height: 40, textAlign:'right'}]}
                                            value={this.state.phone}
                                 />
                             </View>
                         </View>

                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeep16}>名称</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <TextView style={styles.fontDeep16}>{name}</TextView>
                             </View>
                         </View>
                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         {/*<View style={[styles.line,styles.middle,styles.height50]}>*/}
                         {/*    <View  style={[styles.line,{width:"30%"}]}>*/}
                         {/*        <TextView style={styles.fontDeep16}>工号</TextView>*/}
                         {/*    </View>*/}
                         {/*    <View  style={[styles.line,styles.right,{width:"70%"}]}>*/}
                         {/*        <TextView style={styles.fontDeep16}>{api.d.user.code}</TextView>*/}
                         {/*    </View>*/}
                         {/*</View>*/}
                         {/*<View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />*/}
                     </View>

                     <View style={styles.padding30}>
                         <ButtonSubmit label="提交" onPress={press.onPress(() => {  this.submit()})}/>
                     </View>
                 </ScrollView>

            </View>
        );
    };

    render(){
        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="发布意见反馈"/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
            </View>
        )
    }
}
export default FeedbackAdd;