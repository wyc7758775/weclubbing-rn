import {
    Alert,
    DeviceEventEmitter,
    Dimensions, Linking, NativeModules, PermissionsAndroid, Platform,
    View
} from "react-native";
import NavView from "../../../core/NavView";
import util from "../../../core/util";
import Toast from "react-native-root-toast";
import api from "../../../core/api";
import styles from "../../../core/styles";
import MultiView from "../../../component/multiview";
import React from "react";
import LiveRules from "./components/rules";
import StatusBarAndroid from "../../../component/StatusBarAndroid";
import StatusBarIos from "../../../component/StatusBar";
import CoverTitle from "./components/coverTitle";
import LiveStatistical from "./components/statistical";
import LivePrivatePosters from "./components/privatePosters";
import LiveStartButton from "./components/start";
import LiveShare from "./components/share";
import ScrollView from "../../../component/scrollview";
import * as RequestPermissionAndroid from "../../../RequestPermissionAndroid";
import {AudioRecorder} from "react-native-audio";
import {connect} from "react-redux";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
class LiveStartSet extends NavView {

    constructor(props) {
        super(props);

        this.roomDetailsData = null;
        this.merchantData = null;
        this.goBackKey = null;
        this.newSuccessCallback = null;
        this.chatroomId = null;

        let data = null;
        let infodata = null;
        let newSuccessCallback = null;
        let chatroomId = null;
        if (this.props && this.props.navigation && this.props.navigation.state && this.props.navigation.state.params) {
            if (this.props.navigation.state.params.data) {
                this.roomDetailsData = data;
            }
            if (this.props.navigation.state.params.infodata) {
                this.merchantData = infodata;
            }
            if (this.props.navigation.state.params.newSuccessCallback) {
                this.newSuccessCallback = newSuccessCallback;
            }
            if (this.props.navigation.state.params.chatroomId) {
                this.chatroomId = chatroomId;
            }
        }

        let name = this.roomDetailsData && this.roomDetailsData.description && this.roomDetailsData.description != '未设置' ? this.roomDetailsData.description : this.roomDetailsData && this.roomDetailsData.title ? this.roomDetailsData.title : '';
        if (name == '' && this.merchantData && this.merchantData.name && this.merchantData.name != null && this.merchantData.name != undefined) {
            name = this.merchantData.name;
        }

        let imageTitle = '历史';
        let bgUrl = this.roomDetailsData && this.roomDetailsData.bgUrl && this.roomDetailsData.bgUrl != '' ? this.roomDetailsData.bgUrl : '';
        if (bgUrl == '' && this.merchantData && this.merchantData.headimg && this.merchantData.headimg != null && this.merchantData.headimg != undefined) {
            bgUrl = this.merchantData.headimg;
            imageTitle = '企业';
        }
        let auditUrl = this.roomDetailsData && this.roomDetailsData.auditUrl && this.roomDetailsData.auditUrl != '' ? this.roomDetailsData.auditUrl : '';
        this.state = {
            status:"content",
            bgUrl:bgUrl,
            trialImg:'',
            liveTitle:name,
            auditUrl:auditUrl,
            imageTitle:imageTitle,
            frequent:false,
            reviewStatus:0,
            roomDetailsData:this.roomDetailsData,
            merchantData:this.infodata
        };
        this.whetherChange = false;
    }

    componentDidMount() {
        let { MerchantInfoReducer } = this.props;
        if (this.roomDetailsData == null && MerchantInfoReducer && MerchantInfoReducer != undefined && MerchantInfoReducer.code && MerchantInfoReducer.name) {
            //创建
            let obj = { name: MerchantInfoReducer.name, description: '未设置', maxusers: 5000, merchantCode: MerchantInfoReducer.code };
            let jsonStr = JSON.stringify(obj);
            api.ImCreateChatroom(jsonStr, this.ImCreateChatroomSuccess,this.ImCreateChatroomErrors);
        }
    }

    componentWillUnmount(){

    }

    ImCreateChatroomSuccess = (status, resultCode, message, data) => {
        let { MerchantInfoReducer } = this.props;
        if (data && data.id) {
            let name = data.description && data.description != '未设置' ? data.description : data && data.title ? data.title : '';
            if (name == '' && MerchantInfoReducer && MerchantInfoReducer.name && MerchantInfoReducer.name != null && MerchantInfoReducer.name != undefined) {
                name = MerchantInfoReducer.name;
            }

            let imageTitle = '历史';
            let bgUrl = data.bgUrl && data.bgUrl != '' ? data.bgUrl : '';
            if (bgUrl == '' && MerchantInfoReducer && MerchantInfoReducer.headimg && MerchantInfoReducer.headimg != null && MerchantInfoReducer.headimg != undefined) {
                bgUrl = MerchantInfoReducer.headimg;
                imageTitle = '企业';
            }
            let auditUrl = data.auditUrl && data.auditUrl != '' ? data.auditUrl : '';

            this.setState({
                roomDetailsData:data,
                merchantData:MerchantInfoReducer,
                imageTitle:imageTitle,
                bgUrl:bgUrl,
                liveTitle:name,
                auditUrl:auditUrl,
            });
        }
    }

    ImCreateChatroomErrors = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    checkRoomInfo = () => {
        if (this.state.roomDetailsData && this.state.roomDetailsData.owner) {
            api.ImChatroomInfo(this.state.roomDetailsData.owner,(status, resultCode, message, data) => {
                if (data) {
                    this.setState({roomDetailsData:data});
                }
                this.setState({frequent:false});
            }, (status, resultCode, message, data) => {
                console.warn( message, data)
                this.setState({frequent:false});
            });
        }
    }

    skipSet = () => {
        if (this.state.frequent){
            Toast.show('需要等待5S才能再次开启直播，请稍后重试', {duration: Toast.durations.SHORT, position: -120});
            return;
        }
        if (this.state.roomDetailsData && this.state.merchantData){
            let goBackKey = this.props.navigation && this.props.navigation.state && this.props.navigation.state.key  ? this.props.navigation.state.key : null ;
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "LivePushRoomView", options: { data: this.state.roomDetailsData, infodata: this.state.merchantData, goBackKey: goBackKey, selectDoctorCallBack:(status)=>{
                        if (status && this.state.roomDetailsData.timePack != -1){
                            this.setState({frequent:true});
                            this.timer && clearTimeout(this.timer)
                            // 给后台点时间重新统计时长
                            this.timer = setTimeout(()=>{
                                this.checkRoomInfo();
                                this.timer && clearTimeout(this.timer)
                            },5000)
                        }
                    }}});
        }
    }

    openLiveCheck = async () =>{

        if(Platform.OS == "android"){
            //判断是否获取了权限
            const granted = await PermissionsAndroid.requestMultiple([
                PermissionsAndroid.PERMISSIONS.CAMERA,
                PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
            ])
            if (granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED) {
                if(granted['android.permission.RECORD_AUDIO'] != PermissionsAndroid.RESULTS.GRANTED){
                    util.AlertDialog('麦克风权限没打开',"请在-应用设置-权限-中，麦克风权限没打开，否则影响使用该功能,开启后关闭并重新打开该功能",()=>{
                        NativeModules.OpenSettings.openNetworkSettings(data => {
                        })
                    },()=>{
                        this.openLive();
                    })
                }else{
                    this.openLive();
                }

            } else {
                util.AlertDialog('相机权限被禁止',"请在-应用设置-权限-中，开启相机权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                    NativeModules.OpenSettings.openNetworkSettings(data => {
                    })
                })
            }
        }else{
            util.iosPermissionsToDetect('Camera',()=>{

            },(access)=>{
                if(access){
                    this.openLive();
                }
            });

        }
    }

    openLive = () => {
        let txt = this.state.liveTitle;
        if (txt.replace(/\ +/g, "").length == ''  || txt.replace(/\ +/g, "").trim()=="" || txt == null || txt == undefined || txt == '' || txt.length < 0) {
            Toast.show('直播标题不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (this.state.bgUrl == '' || this.state.bgUrl == null || this.state.bgUrl == undefined){
            Toast.show('直播间封面不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.whetherChange){
            if (this.state.roomDetailsData && this.state.roomDetailsData.id){
                let params = {};
                params.description = this.state.liveTitle;
                params.bgUrl = this.state.roomDetailsData.bgStatus != 2 ? this.state.bgUrl : this.state.auditUrl;
                params.chatroomId = this.state.roomDetailsData.id;
                // 直播间设置封面与标题
                api.updateChatroomInfo(params, this.saveLiveDescriptionSuccess, this.saveLiveDescriptionError);
            }
        }else {
            this.skipSet();
        }
    }

    saveLiveDescriptionSuccess = (status, resultCode, message, data) => {
        this.state.roomDetailsData.description = this.state.liveTitle;
        if (this.state.roomDetailsData && this.state.roomDetailsData.bgStatus != 2){
            this.state.roomDetailsData.bgUrl = this.state.bgUrl;
        }
        this.skipSet();
    }

    saveLiveDescriptionError = (status, resultCode, message, data) => {
        this.skipSet();
    }

    changeCllback = (data) => {
        if (data && data.bgUrl && data.liveTitle) {
            this.whetherChange = true;
            this.setState({liveTitle:data.liveTitle, bgUrl:data.bgUrl, auditUrl:data.bgUrl});
        }
    }

    renderContentView = () => {
        const { liveTitle, bgUrl } = this.state;
        return (
            <View style={[styles.container,{backgroundColor: '#000000'}]}>
                <StatusBarAndroid isWhite={true}/>
                <StatusBarIos isWhite={true}/>
                {
                    this.state.roomDetailsData && this.state.merchantData ?
                        <ScrollView showsHorizontalScrollIndicator={false} style={[styles.container,{backgroundColor: '#000000'}]}>
                            <View style={{height:20}}/>
                            {/*规则*/}
                            <LiveRules exitOnPress={()=>{this.exitView();}}/>
                            {/*封面与标题*/}
                            <CoverTitle roomDetailsData={this.state.roomDetailsData} merchantData={this.state.merchantData} changeCllback={this.changeCllback}/>
                            {/*时长与红包*/}
                            <LiveStatistical roomDetailsData={this.state.roomDetailsData} merchantData={this.state.merchantData}/>
                            {/*私密与海报*/}
                            <LivePrivatePosters roomDetailsData={this.state.roomDetailsData} merchantData={this.state.merchantData}/>
                            {/*开始直播按钮*/}
                            <LiveStartButton openLive={this.openLiveCheck} skipSet={this.skipSet}/>
                            {/*分享栏*/}
                            <LiveShare roomDetailsData={this.state.roomDetailsData} merchantData={this.state.merchantData} liveTitle={liveTitle} liveImage={bgUrl}/>
                            <View style={{height:40}}/>
                        </ScrollView> : null
                }
            </View>
        )
    }

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }
}

export default connect(mapStateToProps)(LiveStartSet);
