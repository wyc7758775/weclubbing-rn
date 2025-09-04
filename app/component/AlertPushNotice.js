/**
 *
 */
import React, {Component} from 'react';
import {
    View,
    Image,
    ScrollView,
    TouchableOpacity,
    DeviceEventEmitter,
    Modal
} from "react-native";
import styles from '../core/styles';
import TextView from "./TextView";
import Display from "../core/Display";
import api from "../core/api";
import IndustryConstant from "../industry/IndustryConstant";
class AlertPushNotice extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            showAlert:false,
            title:'',
            text:"",
            alertArr:[],
        };
        this.alertArr = {};

    }

    componentDidMount() {
        this.noticeAll = DeviceEventEmitter.addListener('noticeAll',this.checkNoticeStatus);
    }

    componentWillUnmount() {
        this.noticeAll && this.noticeAll.remove();
        this.timer && clearTimeout(this.timer);
    }

    //验证通知是否过期或者重复
    checkNoticeStatus = (e) => {
        if(e && e.id && e.time){
            //检查时间是否过期
            let time = new Date().getTime();
            if(time < e.time){
                //如果是空则不检测，检查app字段是否是这个app的推送,如weclubbing
                if(e.app){
                    if(e.app == IndustryConstant.APP_NAME){
                        let param ={};
                        param.id = e.id;
                        api.noticeAllCheck(param,this.checkSuccess,this.checkError)
                    }
                }else{
                    let param ={};
                    param.id = e.id;
                    api.noticeAllCheck(param,this.checkSuccess,this.checkError)
                }
            }

        }
    }

    setVisible =()=>{
        let arr = this.state.alertArr;
        if(!this.state.showAlert && arr.length>0){
            if(arr[0] && arr[0].title && arr[0].content){
                let title = arr[0].title;
                let content = arr[0].content;
                this.setState({alertArr:arr,showAlert:true,title:title,text:content});
            }
            arr.shift();
        }
    }

    checkSuccess =(status, resultCode, message, data)=>{
        if(data && data.id){
            let d = this.alertArr;
            let arr = this.state.alertArr;
            if(!d[data.id]){
                d[data.id] = data;
                arr.push(data);
                this.alertArr = d;
                this.setState({alertArr:arr},()=>{
                    if(this.state.alertArr && this.state.alertArr.length > 0){
                        this.setVisible();
                    }
                });
            }

        }
    }
    checkError =(status, resultCode, message, data)=>{

    }

    onClose = () =>{
        this.setState({showAlert:false});
        ///间隔一秒播放下一个
        if(this.state.alertArr.length>0){
            if(this.timer){
                clearTimeout(this.timer);
            }
            this.timer = setTimeout(()=>{
                this.setVisible();
            },1000);
        }else{
            //五秒内防止重复的推送
            this.timer = setTimeout(()=>{
                this.alertArr = {};
            },5000);
        }
    }

    render() {

        return (
            <View>
                {
                    this.state.showAlert ?
                        <Modal
                            animationType="slide"
                            position={"fixed"}
                            transparent={true}
                            hardwareAccelerated={true}
                            visible={this.state.showAlert}
                            supportedOrientations={['portrait', 'landscape']}
                            onBackButtonPress = {
                               this.onClose
                            }
                            onRequestClose={this.onClose}

                        >
                            <View style={[styles.centerView,{backgroundColor:"#00000099",width:'100%',height:'100%'}]}>
                                <View style={[{width:Display.w1(280),height:Display.w1(336)}]}>
                                    <Image style={[styles.absolute,{resizeMode:'contain',top:0,width:Display.w1(280),height:Display.w1(336)}]} source={require("../img/noticemessege/alertNoticeBg.png")}></Image>
                                    <ScrollView style={{marginRight:Display.w1(12),marginLeft:Display.w1(12),marginBottom:Display.w1(24),marginTop:Display.w1(140)}}>
                                        <TextView lineHeight={20} style={[styles.fontDeep14,{lineHeight:25}]}>{this.state.title}</TextView>
                                        <TextView lineHeight={20} style={[styles.fontDeep14,{lineHeight:25}]}>{this.state.text}</TextView>
                                    </ScrollView>
                                </View>
                                <TouchableOpacity onPress={this.onClose} style={{marginTop:Display.w1(10),padding:Display.w1(16)}}>
                                    <Image style={{width:Display.w1(36),height:Display.w1(36)}} source={require("../img/noticemessege/alertClose.png")}></Image>
                                </TouchableOpacity>
                            </View>

                        </Modal>:null
                }
            </View>

        );
    }
}

export default AlertPushNotice;
