import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    TouchableOpacity,
    Text,
    View,
    Image
} from "react-native";
import NavView from "../../core/NavView";
import liveApi from "../service";
import styles from "../../core/styles";
import constant from "../../core/constant";
import TextView from "../../component/TextView";
import liveUtil from "../liveUtil";
import LiveRecordedItem from "../view/LiveRecordedItem";
import Display from "../../core/Display";
import press from "../../core/press";
import TitleBar from "../../component/TitleBar";
import NomalEmpty from "../../empty/NomalEmpty";
import MultiView from "../../component/multiview";
import React from "react";
import ImageEditor from "../../component/ImageEditor";
import api from "../../core/api";
import TextInput from "../../component/textinput";
import ButtonSubmit from "../../component/ButtonSubmit";
import DatePicker from "../../component/DatePicker";
import ArrowRight from "../../component/ArrowRight";
import util from "../../core/util";
import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class LiveInfoEditor extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        this.infodata = null;
        this.goBackKey = null;
        this.typePage = 'save';
        this.newSuccessCallback = null;
        this.chatroomId = null;
        const { data, infodata, newSuccessCallback, chatroomId, typePage } = this.props.navigation.state.params;
        if (data) {
            this.data = data;
        }
        if (infodata){
            this.infodata = infodata;
        }
        if (newSuccessCallback){
            this.newSuccessCallback = newSuccessCallback;
        }
        if (chatroomId) {
            this.chatroomId = chatroomId;
        }
        if (typePage) {
            this.typePage = typePage;
        }

        let promptTitle = '历史';
        let name = this.data && this.data.description && this.data.description != '未设置' ? this.data.description : this.data && this.data.title ? this.data.title : '';
        if (name == '' && this.infodata && this.infodata.name && this.infodata.name != null && this.infodata.name != undefined) {
            name = this.infodata.name;
            promptTitle = '企业';
        }

        let imageTitle = '历史';
        let bgUrl = this.data && this.data.bgUrl && this.data.bgUrl != '' ? this.data.bgUrl : '';
        if (bgUrl == '' && this.infodata && this.infodata.headimg && this.infodata.headimg != null && this.infodata.headimg != undefined) {
            bgUrl = this.infodata.headimg;
            imageTitle = '企业';
        }
        let auditUrl = this.data && this.data.auditUrl && this.data.auditUrl != '' ? this.data.auditUrl : '';
        let timestamp = this.data && this.data.beginTime ? util.date(this.data.beginTime*1000)  : Date.parse(new Date()) / 1000;
        this.state = {
            status:"content",
            bgUrl:bgUrl,
            trialImg:'',
            liveTitle:name,
            endTime:this.data && this.data.beginTime ? this.data.beginTime : timestamp,
            timeStamp:timestamp,
            auditUrl:auditUrl,
            promptTitle:promptTitle,
            imageTitle:imageTitle,
            frequent:false,
            reviewStatus:0,
            auditStatus:this.data.auditStatus
        };
        this.whetherChangeText = false;
        this.whetherChangeImage = false;
    }

    componentDidMount() {
    }

    componentWillUnmount(){
        if(this.timer){
            clearTimeout(this.timer)
        }
    }

    saveLiveDescription = () => {
        let params = {};
        let txt = this.state.liveTitle;
        if (txt.replace(/\ +/g, "").length == ''  || txt.replace(/\ +/g, "").trim()=="" || txt == null || txt == undefined || txt == '' || txt.length < 0) {
            Toast.show('直播标题不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (this.state.bgUrl == '' || this.state.bgUrl == null || this.state.bgUrl == undefined){
            Toast.show('直播间封面不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        // 新增预播和直播封面设置是同一页面 typeView=new ？新增预播 ： 开播设置
        if (this.typePage == 'new' || this.typePage == 'check'){
            params.bgUrl = this.data.bgStatus != 2 ? this.state.bgUrl : this.state.auditUrl;
            let curTime = Date.parse(new Date()) / 1000;
            if (curTime >= this.state.endTime) {
                Toast.show('开播时间必须大于当前时间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (this.chatroomId){
                params.title = this.state.liveTitle;
                params.beginTime = this.state.endTime;
                if (this.data && this.data.id){
                    // 预播编辑
                    params.id = this.data.id;
                    liveApi.recordingPrecastUpdate(params,this.recordingPrecastSuccess, this.recordingPrecastError);
                } else {
                    // 预播新增
                    params.chatroomId = this.chatroomId;
                    liveApi.recordingPrecastInsert(params,this.recordingPrecastSuccess, this.recordingPrecastError);
                }
            }
        } else {
            if (this.whetherChangeImage || this.whetherChangeText){
                if (this.data && this.data.id){
                    if (this.whetherChangeText) {
                        params.description = this.state.liveTitle;
                    }
                    if (this.whetherChangeImage) {
                        params.bgUrl = this.data.bgStatus != 2 ? this.state.bgUrl : this.state.auditUrl;
                    }
                    params.chatroomId = this.data.id;
                    if (this.data.file_id){
                        let bgUrl = this.data.bgStatus != 2 ? this.state.bgUrl : this.state.auditUrl;
                        liveApi.recordingHistoryUpdateFile(this.data.file_id,this.state.liveTitle,bgUrl, this.saveLiveDescriptionSuccess, this.saveLiveDescriptionError);
                    } else {
                        // 直播间设置封面与标题
                        api.updateChatroomInfo(params, this.saveLiveDescriptionSuccess, this.saveLiveDescriptionError);
                    }
                }
            }else {
                this.onPressSkip();
            }
        }
    }

    saveLiveDescriptionSuccess = (status, resultCode, message, data) => {
        if (this.typePage == 'editor' || this.data.file_id){
            let params = {};
            params.liveTitle = this.state.liveTitle;
            if (this.data && this.data.bgStatus != 2){
                params.bgUrl = this.state.bgUrl;
            }
            if (this.newSuccessCallback){
                this.newSuccessCallback(params);
            }
            this.exitView();
        } else {
            this.data.description = this.state.liveTitle;
            if (this.data && this.data.bgStatus != 2){
                this.data.bgUrl = this.state.bgUrl;
            }
            this.onPressSkip();
        }
    }

    saveLiveDescriptionError = (status, resultCode, message, data) => {
        console.warn(message, data);
        this.onPressSkip();
    }

    recordingPrecastSuccess = (status, resultCode, message, data) => {
        console.warn('Success', message, data);
        Toast.show('保存成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if (this.newSuccessCallback){
            this.newSuccessCallback();
        }
        this.exitView();
    }

    recordingPrecastError = (status, resultCode, message, data) => {
        console.warn('Error', message, data);
    }

    onPressSkip = () => {
        if (this.state.frequent){
            Toast.show('需要等待5S才能再次开启直播，请稍后重试', {duration: Toast.durations.SHORT, position: -120});
            return;
        }
        if (this.data && this.infodata){
            let goBackKey = this.props.navigation && this.props.navigation.state && this.props.navigation.state.key  ? this.props.navigation.state.key : null ;
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "LivePushRoomView", options: { data: this.data, infodata: this.infodata, goBackKey: goBackKey, selectDoctorCallBack:(status)=>{
                        if (status && this.data.timePack != -1){
                            this.setState({frequent:true});
                            if(this.timer){
                                clearTimeout(this.timer)
                            }
                            // 给后台点时间重新统计时长
                            this.timer = setTimeout(()=>{
                                this.checkRoomInfo();
                            },5000)
                        }
            }}});
        }
    }

    checkRoomInfo = () => {
        if (this.data && this.data.owner) {
            api.ImChatroomInfo(this.data.owner,this.ImChatroomInfoSuccess, this.ImChatroomInfoError);
        }
    }

    ImChatroomInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            this.data = data;
        }
        this.setState({frequent:false});
    }

    ImChatroomInfoError  = (status, resultCode, message, data) => {
        console.warn( message, data)
        this.setState({frequent:false});
    }

    changeText = (content) => {
        let text = content;
        this.setState({liveTitle:text});
        this.whetherChangeText = true;
    }

    editSave = (key, data)=>{
        if (this.typePage == 'new' || this.typePage == 'check'){
            this.setState({bgUrl:data,auditUrl:data});
        }else {
            this.setState({bgUrl:data,auditUrl:data,auditStatus:1});
        }
        this.whetherChangeImage = true;
    };

    onSelectDate = (data) => {
        if (data) {
            let endTime = new Date(data).getTime();
            let curTime = new Date().getTime();
            if (curTime >= endTime) {
                Toast.show('开播时间必须大于当前时间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            this.setState({endTime:endTime/1000,timeStamp:data});
        }
    }

    livetitleView = () => {
        return(
            <View style={{marginTop:15}}>
                <TextView style={[styles.fontTitle16,styles.nomalDFontColor]}>直播间标题</TextView>
                <View style={[styles.line,styles.middle,
                    {
                        borderRadius:4,
                        borderWidth:1,
                        borderColor:"#eeeeee",
                        marginTop:21,
                        width:Display.w1(345),
                        height:Display.w1(45),
                        marginRight:Display.w1(15)
                    }]}>
                    <TextInput onChangeText={this.changeText}
                               placeholder="请填写直播间标题"
                               underlineColor='#32323200'
                               style={{
                                   flex: 1,
                                   height: 40,
                                   fontSize: 16,
                                   color:'#999999'
                               }}
                               blurOnSubmit={true}
                               returnKeyType ='done'
                               value={this.state.liveTitle}
                               maxLength={10}
                    />
                    <View style={[styles.bottom,{marginLeft:5,marginRight:16}]}>
                        <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0'
                        }}>{this.state.liveTitle.length + '/10'}</TextView>
                    </View>
                </View>
                <Text style={[styles.fontNomal12,{marginTop:12,color:'#fc3f66'}]}>
                    *
                    <Text style={[styles.fontNomal12]}>
                        {'如不设置标题，则默认显示'+this.state.promptTitle+'标题'}
                    </Text>
                </Text>
            </View>
        );
    }

    liveCoverView = () => {
        let cuW = screenW;
        let cuH = screenW * 4 / 3;
        let showImage = this.data.bgStatus != 2 ? this.state.bgUrl : this.state.auditUrl;
        return(
            <View style={[{backgroundColor:'#ffffff',marginTop:30}]}>
                <View style={[styles.line,styles.middle]}>
                    <TextView style={[styles.fontTitle16,styles.nomalDFontColor]}>直播间封面</TextView>
                    {
                        this.state.auditStatus == 0 ?
                            <View style={[styles.line,styles.middle,{marginLeft: 8}]}>
                                <Image style={{width: Display.w1(54), height: Display.w1(16),zIndex: 2}}
                                       source={require("../image/reviewing.png")}/>
                                {/*<View style={[styles.absolute,styles.center,styles.bottom,{width:Display.w1(51),height:Display.w1(14),backgroundColor:'#f1f9ff',borderBottomRightRadius:10,borderTopRightRadius:10,marginLeft:6}]}>*/}
                                {/*    <TextView style={[styles.fontBlue10,{marginRight:4}]}>审核中</TextView>*/}
                                {/*</View>*/}
                            </View> : null
                    }
                    {
                        this.state.auditStatus == 2 ?
                            <View style={[styles.line,styles.middle,{marginLeft: 8}]}>
                                <Image style={{width: Display.w1(74), height: Display.w1(16),zIndex: 2}}
                                       source={require("../image/beRejected.png")}/>
                                {/*<View style={[styles.absolute,styles.center,styles.bottom,{width:Display.w1(71),height:Display.w1(14),backgroundColor:'#fff6ee',borderBottomRightRadius:10,borderTopRightRadius:10,marginLeft:6}]}>*/}
                                {/*    <TextView style={[styles.fontBlue10,{marginRight:4,color:'#FF6F00'}]}>未通过审核</TextView>*/}
                                {/*</View>*/}
                            </View> : null
                    }
                </View>
                <View style={[styles.line,styles.middle,{height:90,marginTop:21}]}>
                    <ImageEditor width={90} height={90} showAdd={true} showDelete={false}
                                 source={api.toSource(showImage)} data="headimg"
                                 onSave={this.editSave} upload={api.uploadFile}
                                 borderRadius={8}
                                 miniSize={10*1024}
                                 miniWidth={300}
                                 uploadPath="merchant/bgUrl"
                                 imageWidth={Display.w(cuW)}
                                 imageHeight={Display.w(cuH)}
                    />
                    {/*{*/}
                    {/*    this.data.bgStatus == 2 ?*/}
                    {/*        <View style={[{maxWidth:Display.w1(150), marginLeft: Display.w1(15)}]}>*/}
                    {/*            <Text style={[styles.fontNomal14,{color:'#fc3f66'}]}>*/}
                    {/*                {'*您上传的图片不符合平台审查要求, 我们将为您显示历史图片'}*/}
                    {/*            </Text>*/}
                    {/*        </View> : null*/}
                    {/*}*/}
                </View>
                <Text style={[styles.fontNomal12,{marginTop:12,color:'#fc3f66'}]}>
                    *
                    <Text style={[styles.fontNomal12]}>
                        {this.typePage == 'new' || this.typePage == 'check' ?
                            '如不上传直播间封面图，则默认显示'+this.state.imageTitle+'封面图'
                            :
                            '默认为企业头像，自定义直播间封面需要平台审核后使用'
                        }
                    </Text>
                </Text>
            </View>
        );
    }

    livePlayTimeView = () => {
        return(
            <View style={{marginTop:30}}>
                <TextView style={[styles.fontTitle16,styles.nomalDFontColor]}>开播时间</TextView>
                <View style={[styles.center, {height:Display.w1(48),width:'100%',paddingLeft:Display.w1(15),paddingRight:Display.w1(15),borderWidth:1,borderRadius:12,borderColor:'#EEEEEE',marginTop:22}]}>
                    {/*{*/}
                    {/*    this.typePage == 'save' ?*/}
                    {/*        <DatePicker ref={(picker)=>{this.picker=picker}} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false} onSelect={this.onSelectDate} time={this.state.timeStamp}/>*/}
                    {/*        :*/}
                    {/*        <TextView style={{fontSize:14, color:'#323232'}}>{util.format(this.state.timeStamp, "YYYY-MM-DD HH:mm")}</TextView>*/}
                    {/*}*/}
                    <DatePicker ref={(picker)=>{this.picker=picker}} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false} onSelect={this.onSelectDate} time={this.state.timeStamp}/>
                </View>
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"视频间开播信息"}/>
                <View style={[styles.flex,{padding:Display.w1(15)}]}>
                    {this.livetitleView()}
                    {this.liveCoverView()}
                    { this.typePage == 'new' || this.typePage == 'check' ? this.livePlayTimeView() : null}
                    <View style={styles.flex}/>
                    {/*<View style={[{alignSelf:'center',width:constant.WINDOW.width*0.9}]}>*/}
                    {/*    <ButtonSubmit textColor={'#323232'} backgroundColor={'#D8D8D8'} height={Display.w1(44)} borderRadius={22} onPress={this.onPressSkip} label="跳过"/>*/}
                    {/*</View>*/}
                    <View style={[{alignSelf:'center',width:constant.WINDOW.width*0.9}]}>
                        <ButtonSubmit height={Display.w1(44)} borderRadius={22} onPress={this.saveLiveDescription} label="保存"/>
                    </View>
                </View>
            </View>
        )
    }

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
