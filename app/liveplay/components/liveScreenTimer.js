import React, {PureComponent,} from 'react';
import {
    StyleSheet,
    View,
    DeviceEventEmitter,
    TouchableOpacity,
} from 'react-native';
import styles from "../../core/styles";
import press from "../../core/press";
import TextView from "../../component/TextView";
import liveApi from "../service"
import PropTypes from "prop-types";
import Toast from "react-native-root-toast";
import AlertPopupBox from "../../component/AlertPopupBox";
import LiveAnimatedTime from "./LiveAnimatedTime";

export default class liveScreenTimer extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            hour: 0,
            minute: 0,
            second: 0,
            showTemplate:false,
            openTimer:false,
            durationTime:0,
            totalMinute:0,//总分数
            totalSecond:0,//总秒数
            mp4Data:null,
            canRecord:false,
            showAlert:false,
            alertData:null,
        }
    }

    componentDidMount() {

    }

    componentWillMount(){
        const { chatroomId, templateArr } = this.props;
        if (chatroomId) {
            // 判断是否是录播状态
            liveApi.recordingTaskInfo(chatroomId,this.recordingTaskInfoSuccess, this.recordingTaskInfoError);
        }
        let mp4Data = null;
        let duration = 0;
        try{
            if (templateArr.length > 0){
                templateArr.map((item,index)=>{
                    if (item && item.templateName && item.templateName == 'MP4') {
                        mp4Data = item;
                    }
                });
                if (mp4Data && mp4Data.duration){
                    duration = parseInt(mp4Data.duration / 60);
                }
                this.setState({mp4Data:mp4Data,durationTime:duration});
            }
        }catch(e){}
    }

    componentWillUnmount() {
        // this.time && clearInterval(this.time);
    }

    // 开始计时
    starTime = () => {
        // try{
        //     this.time = setInterval(() => {
        //         this.setState({second:this.state.second + 1,totalSecond:this.state.totalSecond + 1},()=>{
        //             if (this.state.second == 60){
        //                 this.setState({second:0,minute:this.state.minute + 1,totalMinute:this.state.totalMinute + 1},()=>{
        //                     if (this.state.minute == 60){
        //                         this.setState({second:0,minute:0,hour:this.state.hour + 1});
        //                     }
        //                     // 判断如果当前录制时间等于规定录制时间，自动停止录制并保存
        //                     if (this.state.totalMinute == 125 && this.props.startOverAgainCallback){
        //                         this.props.startOverAgainCallback();
        //                     }
        //                 });
        //             }
        //         });
        //     }, 1000);
        // }catch(e){}
    }

    // 无缝衔接录屏
    seamlessConnection = () => {
        const { mp4Data, canRecord } = this.state;
        const { recordNumber, chatroomId, startPush, recordingTheCallback, recordingData } = this.props;
        let recordingCount = 0;
        try{
            recordingCount = recordingData && recordingData.count ?  parseInt(recordingData.count) : 0;
            // 判断是否开启了录制
            if (canRecord){
                if (recordNumber >= recordingCount){
                    this.setState({openTimer:false,second:0,minute:0,hour:0,totalMinute:0,totalSecond:0,canRecord:false},()=>{
                        // this.time && clearInterval(this.time);
                        recordingTheCallback && recordingTheCallback(false);
                        let param = {
                            title:'直播录制上限通告',
                            sureText:'前往购买',
                            cancelText:'取消',
                            type:'buy',
                            content:'录播数量已达上限（'+ recordNumber +'个），请购买更多数量或删除已有录播',
                        }
                        this.setState({alertData:param,showAlert:true});
                    });
                } else {
                    // console.warn('衔接')
                    this.setState({openTimer:false,second:0,minute:0,hour:0,totalMinute:0,totalSecond:0},()=>{
                        // this.time && clearInterval(this.time);
                        if (canRecord && startPush) {
                            this.clickTemplate(mp4Data,'cohesion');
                        }
                    });
                }
            }
        }catch(e){}

    }

    // 点击开始录屏
    startRecording = () => {
        const { startPush, recordNumber, recordingData, eventType } = this.props;
        let recordingCount = 0;
        let recordingStatus = 0;
        try{
            recordingCount = recordingData && recordingData.count ?  parseInt(recordingData.count) : 0;
            recordingStatus = recordingData && recordingData.status ?  parseInt(recordingData.status) : 0;
            const { durationTime, mp4Data } = this.state;
            if (recordingStatus == -1){
                let param = {
                    title:'未开通直播录制',
                    sureText:'前往购买',
                    cancelText:'取消',
                    type:'buy',
                    content:'直播录制功能属于增值服务，请先购买',
                }
                this.setState({alertData:param,showAlert:true});
            } else if (recordingStatus == 0){
                let param = {
                    title:'直播录制功能已过期',
                    sureText:'前往续费',
                    cancelText:'取消',
                    type:'buy',
                    content:'直播录制功能服务已过期',
                }
                this.setState({alertData:param,showAlert:true});
            } else if (recordingStatus == 1){
                if (recordingCount > 0){
                    let remainderCount = recordingCount - recordNumber;
                    if (recordNumber >= recordingCount){
                        let param = {
                            title:'直播录制上限通告',
                            sureText:'前往购买',
                            cancelText:'取消',
                            type:'buy',
                            content:'录播数量已达上限（'+ recordNumber +'个），请购买更多数量或删除已有录播',
                        }
                        this.setState({alertData:param,showAlert:true});
                    } else {
                        let promptContent = mp4Data.description+'，剩余可录制数'+'（'+remainderCount+'）';
                        if (eventType == 9){
                            promptContent = '当前为暂停直播状态，开始录制会导致画面无法生成，是否确定录制？';
                        }
                        if (durationTime && mp4Data && mp4Data.description) {
                            let param = {
                                title:'提示',
                                sureText:'确定录制',
                                cancelText:'取消',
                                type:'start',
                                content:promptContent,
                            }
                            this.setState({alertData:param,showAlert:true});
                        }
                    }
                }
            }else {
                Toast.show('数据异常，请重新开启直播或联系客服为您解决', {duration: Toast.durations.SHORT, position: -120});
            }
        }catch(e){}
    }

    // 确定开始录制
    clickTemplate = (data,cohesion) => {
        const { chatroomId, liveTitle, liveImage, recordNumber } = this.props;
        try{
            if (data && data.templateId && chatroomId){
                let fileName = liveTitle;
                let params = {
                    templateId:data.templateId,
                    chatroomId:chatroomId,
                    fileName:fileName,
                    fileBg:liveImage,
                };
                liveApi.recordingTaskStart(params,this.recordingTaskStartSuccess, this.recordingTaskStartError);
            }
        }catch(e){}
    }

    // 点击停止录制
    endRecording = () => {
        try{
            if (this.liveAnimatedTime) {
                let totalSecond = this.liveAnimatedTime.requestSecond();
                if (totalSecond > 10){
                    let cuTime = this.liveAnimatedTime.animateStop();
                    let param = {
                        title:'是否结束录制',
                        sureText:'确定保存',
                        cancelText:'继续录制',
                        type:'stop',
                        content:"当前录制时长  "+ cuTime + ',是否结束并保存当前录制视频',
                    }
                    this.setState({alertData:param,showAlert:true});
                } else {
                    let param = {
                        title:'录制时长过短',
                        sureText:'确定结束',
                        cancelText:'继续录制',
                        type:'stop',
                        content:"录制时长必须大于10s，否则无法生成视频文件，是否结束？",
                    }
                    this.setState({alertData:param,showAlert:true});
                }
            }
        }catch(e){}
    }

    // 结束所有录制
    endOfTheRecording = () => {
        const { chatroomId, recordingTheCallback } = this.props;
        try{
            liveApi.recordingTaskStop(chatroomId,(status, resultCode, message, data) => {
                Toast.show('视频录制结束', {duration: Toast.durations.SHORT, position: -120});
            },(status, resultCode, message, data) => {
                Toast.show(message, {duration: Toast.durations.SHORT, position: -120});
            });
            this.setState({openTimer:false,second:0,minute:0,hour:0,totalMinute:0,totalSecond:0,canRecord:false},()=>{
                // this.time && clearInterval(this.time);
                recordingTheCallback && recordingTheCallback(false);
            });
        }catch(e){}
    }


    recordingTaskStartSuccess  = (status, resultCode, message, data) => {
        const { recordingTheCallback } = this.props;
        this.setState({openTimer:true,showTemplate:false,canRecord:true},()=>{
            recordingTheCallback && recordingTheCallback(true);
            // this.starTime();
            Toast.show('开启成功，开始录制', {duration: Toast.durations.SHORT, position: -120});
        });
    }

    recordingTaskStartError  = (status, resultCode, message, data) => {
        console.warn('录制错误', message, data);
        Toast.show(message, {duration: Toast.durations.SHORT, position: -120});
    }

    recordingTaskInfoSuccess  = (status, resultCode, message, data) => {
        const { chatroomId } = this.props;
        if (data){
            liveApi.recordingTaskStop(chatroomId,(status, resultCode, message, data) => {
                console.warn('停止成功',message, data)
            },(status, resultCode, message, data) => {
                console.warn('停止失败',message, data)
            });
        }
    }

    recordingTaskInfoError  = (status, resultCode, message, data) => {
        console.warn('Errorddd', message, data);
    }

    // 暂时不用
    // templateView = () => {
    //     const { templateArr } = this.props;
    //     let arr = [];
    //     arr.push(
    //         <TouchableOpacity key={'indexk'} style={[style.templateStyle,{height:50}]}>
    //             <TextView style={[styles.fontTitle16]}>{'请选择视频格式'}</TextView>
    //         </TouchableOpacity>
    //     )
    //     templateArr.map((item,index)=>{
    //         arr.push(
    //             <TouchableOpacity key={'index'+index} style={[style.templateStyle]} onPress={press.onPress(this.clickTemplate,item)}>
    //                 <TextView style={[styles.fontBlueMin16]}>{item.templateName}</TextView>
    //                 <TextView style={[styles.fontNomal12,{marginTop:5, marginLeft: 16, marginRight: 16}]}>{'*注：'+item.description}</TextView>
    //             </TouchableOpacity>
    //         )
    //     });
    //     return arr;
    // }

    alertOnPressSure = () => {
        const { startPush } = this.props;
        const { mp4Data, alertData } = this.state;
        try{
            this.setState({showAlert:false});
            if (alertData && alertData.type){
                if (alertData.type == 'buy'){
                    DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MerchantAddServices", options:{defSelectServicesCode:['merchant.live.record']}});
                } else if (alertData.type == 'start'){
                    if (startPush){
                        this.clickTemplate(mp4Data);
                    } else {
                        Toast.show('请开启直播后录制', {duration: Toast.durations.SHORT, position: -120});
                    }
                } else if (alertData.type == 'stop'){
                    this.endOfTheRecording();
                }
            }
        }catch(e){}
    }

    alertOnPressCancel = () => {
        this.setState({showAlert:false});
    }

    render() {
        const { alertData, showAlert } = this.state;
        return (
            <View>
                {
                    this.state.openTimer ?
                        <TouchableOpacity onPress={press.onPress(this.endRecording)} style={style.rootViewStyle}>
                            <View style={style.redDotStyle}></View>
                            <View style={{flexDirection: 'row'}}>
                                <LiveAnimatedTime
                                    ref={(ref) => {this.liveAnimatedTime = ref;}}
                                    text={60}
                                    fontSize={11}
                                    isStartAnimation={true}
                                    textStyle={[{color:"#ffffff", textAlign: 'center' }]}
                                    startOverAgainCallback={this.props.startOverAgainCallback}
                                />
                            </View>
                            <View style={style.outsideSquareStyle}>
                                <View style={style.whiteSquareStyle}></View>
                            </View>
                        </TouchableOpacity>
                        :
                        <TouchableOpacity onPress={press.onPress(this.startRecording)}  style={style.rootViewStyle}>
                            <View style={style.startWhiteCircleStyle}>
                                <View style={style.startRedCircleStyle}></View>
                            </View>
                            <View style={style.cellViewStyle}>
                                <TextView style={{color : '#ffffff',
                                    fontSize : 11}}>{'开始录制'}</TextView>
                            </View>
                        </TouchableOpacity>
                }
                <AlertPopupBox alertData={alertData} showAlert={showAlert} onPressSure={this.alertOnPressSure} onPressCancel={this.alertOnPressCancel}/>
            </View>
        );
    }
}
const FormatZero = (num, len) => { // 当前数字位数不足即向数值前面位数补零
    /**
     * 例如：
     * <Text>{formatZero(数值,位数)}</Text>
     */
    if(String(num).length > len) return num;
    return (Array(len).join(0) + num).slice(-len);
}

const style = StyleSheet.create({ // 视图样式相关
    rootViewStyle : {
        marginTop:12,
        width:90,
        height:32,
        flexDirection : 'row',
        justifyContent : 'center',
        alignItems : 'center',
        borderRadius: 16,
        backgroundColor : 'rgba(26,26,26,0.44)',
    },
    redDotStyle : {
        width : 8,
        height : 8,
        borderRadius : 4,
        marginRight:4,
        backgroundColor : '#FF3B30',
    },
    outsideSquareStyle : {
        width : 20,
        height : 20,
        justifyContent : 'center',
        alignItems : 'center',
        borderRadius : 10,
        marginLeft:5,
        borderWidth: 1,
        borderColor: '#ffffff',
    },
    whiteSquareStyle : {
        width : 8,
        height : 8,
        borderRadius : 2,
        backgroundColor : '#ffffff',
    },
    startWhiteCircleStyle : {
        width : 20,
        height : 20,
        borderRadius : 10,
        marginRight:4,
        justifyContent : 'center',
        alignItems : 'center',
        borderWidth:1,
        borderColor : '#F6F6F6',
    },
    startRedCircleStyle : {
        width : 14,
        height : 14,
        borderRadius : 7,
        backgroundColor : '#FF3B30',
    },
    peripheralStyle : {
        flexDirection: 'row',
        width : 45,
        height : 16,
        justifyContent : 'center',
        alignItems : 'center',
    },
    cellViewStyle : {
        justifyContent : 'center',
        alignItems : 'center',
    },
    colonViewStyle : {
        justifyContent : 'center',
        alignItems : 'center',
    },
    colonStyle : {
        width : 1,
        height : 1,
        backgroundColor : '#ffffff',
        borderRadius : 0.5,
    },
    textStyle : {
        color : '#ffffff',
        fontSize : 11,
    },
    templateStyle : {
        flex:1,
        height:80,
        borderBottomWidth:1,
        borderBottomColor:'#cfcfcf',
        justifyContent : 'center',
        alignItems : 'center',
    }
});
liveScreenTimer.propTypes = {
    startPush:PropTypes.bool,
    templateArr:PropTypes.array,
    chatroomId:PropTypes.string,
    liveTitle:PropTypes.string,
    liveImage:PropTypes.string,
    recordNumber:PropTypes.number, // 已录制视频总数
    recordingTheCallback:PropTypes.func,
    recordingData:PropTypes.object, // 能录制视频总数
    eventType:PropTypes.number,
    startOverAgainCallback:PropTypes.func,
}
liveScreenTimer.defaultProps = {
    startPush:false,
    templateArr:[],
    chatroomId:null,
    liveTitle:'',
    liveImage:'',
    recordNumber:0,
    recordingTheCallback:null,
    recordingData:null,
    eventType:0,
    startOverAgainCallback:null,
}
