import React,{PureComponent} from "react";
import {
    View,
    Image,
    TouchableOpacity,
} from "react-native";
import styles from "../core/styles"
import press from "../core/press"
import api from "../core/api"
import TextView from "../component/TextView";
import Display from "../core/Display";
import {MenuProvider, Menu, MenuTrigger, MenuOptions, renderers} from "react-native-popup-menu/src";
const { SlideInMenu, NotAnimatedContextMenu, Popover, MenuOutside } = renderers;
const dismissKeyboard = require('dismissKeyboard');
class LiveMoreView extends PureComponent<{}> {
    constructor(props) {
        super(props);

        this.state={
            numberCount:0,
        }
        this.currentNumber = 0;
    }

    static defaultProps = {
        data:null,
        infodata:null,
        chatroomData:null,
        isFocus:false,
        liveType:'play',
        cancelMore:null,
        complaints:null,
        liveComplaints:null,
        winWidth: api.d.WWIDTH,
        winHeight: api.d.WHEIGHT,
        clickEnterTheStore:null,
        clickPayAttention:null,
        clickRefresh:null,
        setTitle:null,
        liveTitle:'',
        eventType:0,
        numberCount:0,
        curOrt:'PORTRAIT', //默认竖屏 //LANDSCAPE
    };

    props : {
        data:any,
        infodata:any,
        chatroomData:any,
        liveComplaints:PropTypes.func,
        cancelMore:PropTypes.func,
        complaints:PropTypes.func,
        liveTitle:PropTypes.string,
        liveType:PropTypes.string,
        isFocus:PropTypes.bool,
        winWidth: PropTypes.number,
        winHeight: PropTypes.number,
        eventType: PropTypes.number,
        curOrt:PropTypes.string,
        setTitle:PropTypes.func,
        numberCount:PropTypes.number,
        clickEnterTheStore:PropTypes.func,
        clickPayAttention:PropTypes.func,
        clickRefresh:PropTypes.func,
    };

    componentDidMount() {
        this.chatroomPeopleNumber();
    }

    componentWillMount(){
        this.NetworkTimer = setInterval(this.NetworkUpdate, 5000);
    }

    componentWillUnmount() {
        this.NetworkTimer && clearInterval(this.NetworkTimer);
    }

    changeValue =(value)=>{
        this.setState({numberCount:0});
    }

    NetworkUpdate  =()=>{
        this.chatroomPeopleNumber();
        // if (this.networkStatus == 1) {
        //     this.setState({changeNetworkStatus:1});
        // }else {
        //     this.networkStatus = 0;
        //     this.setState({changeNetworkStatus:0});
        // }
    }

    chatroomPeopleNumber =()=>{
        if( this.props.chatroomData && this.props.chatroomData.chatroomId){
            api.chatroomAffiliationsCount(this.props.chatroomData.chatroomId,this.chatroomAffiliationsCountSuccess, this.chatroomAffiliationsCountError);
        }
    }

    chatroomAffiliationsCountSuccess  = (status, resultCode, message, data) => {
        if (data){
            let count = data;
            if(count !== null && count !== undefined){
                // let changeCount  = 0;
                //  if(count > this.currentNumber){
                //      changeCount = count - this.currentNumber;
                //  }else {
                //      changeCount = this.currentNumber - count;
                //  }
                // if (changeCount > 500){
                //     return;
                // }
                this.setState({numberCount:count},()=>{
                    this.currentNumber = count;
                });
            }
        }
    }

    chatroomAffiliationsCountError = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    render(){
        return(
            <TouchableOpacity onPress={press.onPress(this.props.cancelMore)}  style={[styles.absolute,styles.right,{width:this.props.winWidth, height:this.props.winHeight,backgroundColor:'rgba(75,75,75,0.44)',borderTopRightRadius:12,borderTopLeftRadius:12,zIndex:2}]}>
                <View style={[styles.line,styles.middle,{width:this.props.winWidth, height:Display.w1(90),backgroundColor:'#ffffff',borderTopRightRadius:12,borderTopLeftRadius:12}]}>
                    <TouchableOpacity onPress={press.onPress(this.props.liveComplaints)}   style={[styles.centerView,{width:this.props.winWidth / 6, height:Display.w1(62)}]}>
                        <View style={[styles.centerView]}>
                            <Image source={require("../img/huanxinIM/icon_complain.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                        </View>
                        <TextView style={[styles.fontTitle12,{color:'#637481',marginTop:Display.w1(4)}]}>{'投诉'}</TextView>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        )
    }

}

export default LiveMoreView;
