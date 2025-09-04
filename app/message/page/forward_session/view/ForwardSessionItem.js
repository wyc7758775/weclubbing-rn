import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    NativeModules,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import PropTypes, {any} from "prop-types";
import IndustryConstant from "../../../../industry/IndustryConstant";
import api from "../../../../core/api";
import * as OpenNativeModule from "../../../../OpenNativeModule";
import Display from "../../../../core/Display";
import imUtil from "../../../util/imUtil";
import press from "../../../../core/press";
import styles from "../../../../core/styles";
import ImageCache from "../../../../component/ImageCache";
import RedBadge from "../../../../component/RedBadge";
import TextView from "../../../../component/TextView";
import util from "../../../../core/util";
import ForwardingGroupItem from "../../forwarding/view/ForwardingGroupItem";

const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
export default class ForwardSessionItem extends PureComponent {
    constructor(props) {
        super(props);

        this.state = {
            data:null
        };
        this.messageHistory = [];
        this.messageHistoryCount = 0; // 记录消息数
        this.timestampHistory = 0; // 记录最新一条消息的时间戳
    }

    componentDidMount() {
        const { data } = this.props
        this.setState({data:{...data}});
        this.messageHistoryCount = parseInt(data.count);
        this.timestampHistory = parseInt(data.timestamp);
    }

    componentWillReceiveProps(nextProps: Readonly, nextContext: any): void {
        const { data } = this.state;
        if (data) {
            let messageData = nextProps.data;
            let newCount = parseInt(messageData.count);
            //console.warn('messageHistoryCount=='+this.messageHistoryCount,'newCount=='+newCount,'Props.count==='+this.props.data.count)
            if (this.messageHistoryCount != newCount ||
                (this.timestampHistory != messageData.timestamp) ||
                (data.name && messageData.name && data.name != messageData.name) ||
                (data.headimg && messageData.headimg && data.headimg != messageData.headimg)
            ) {
                this.setState({data:{...messageData}});
                this.messageHistoryCount = parseInt(messageData.count);
                this.timestampHistory = parseInt(messageData.timestamp);
            }
        }
    }

    messagePage = (gruopdata) =>{

    }

    render() {

        const { data, onPress, editor, selected } = this.props;
        let obj = null;
        let headimg = '';
        if (!data && data == null && data == undefined){
            return  null;
        }
        let sessionName = '';
        try{
            if (data) {
                if (data.ext){
                    obj = data.ext;
                }else{
                    if (data.text != null && data.text != undefined && data.text.replace(/\s*/g,"") != "") {
                        try{
                            if (data.isCustomer) {
                                obj = data;
                            }else {
                                obj = JSON.parse(data.text);
                            }
                        }catch(e){
                            return null;
                        }
                    }
                }
            }

            sessionName = data && data.name ? data.name :  data.merchantName ? data.merchantName : data.nickname ? data.nickname : '';

            if (data.headimg && data.headimg != null && data.headimg != undefined){
                headimg = data.headimg;
            }

        }catch(e){

        }

        return(
            <TouchableOpacity onPress={()=>{onPress && onPress(data)}}>
                <View style={[styles.center,{width:'100%',height:Display.w1(72),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{width:'100%'}]}>
                        {
                            editor ?
                                <View style={[{marginLeft: Display.w1(8)}]}>
                                    {
                                        selected ?
                                            <Image source={require('../../../../img/message/dot_selected.png')} style={[{width:16, height:16, tintColor:global_mainColor.mainColor}]}/>
                                            :
                                            <Image source={require('../../../../img/message/dot_select.png')} style={[{width:16, height:16, tintColor:'#a0a0a0'}]}/>
                                    }
                                </View> : null
                        }
                        <View style={[styles.center,{width:Display.w1(62),height:Display.w1(72),marginLeft:Display.w1(12)}]}>
                            <ImageCache width={Display.w1(48)} height={Display.w1(48)} source={api.toSource(headimg)} borderRadius={8}/>
                        </View>
                        <View style={[styles.flex]}>
                            <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(30),marginTop: 2}]}>
                                <TextView style={[{fontSize:15,color:'#27292b',fontWeight:'700', maxWidth: Display.w1(160)}]} numberOfLines={1}>{util.filter365Name(sessionName)}</TextView>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={styles.flex}/>
                <View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(80)}]}></View>
            </TouchableOpacity>
        );
    }
}

ForwardSessionItem.propTypes = {
    imageArr:PropTypes.array,
    refreshTheList:PropTypes.func,
    inGroupCallBack:PropTypes.func,
    businessimageArr:PropTypes.array,
    kfUserId:any,
    longPress:PropTypes.func,
    data: PropTypes.object,
    onPress: PropTypes.func,
    index: PropTypes.number,
    currentItemIndex: PropTypes.number,
    editor: PropTypes.bool,
    selected: PropTypes.bool,
}

ForwardSessionItem.defaultProps = {
    refreshTheList:null,
    imageArr:[],
    businessimageArr:[],
    kfUserId:null,
    longPress:null,
    inGroupCallBack:null,
    data:null,
    onPress: null,
    index: 0,
    currentItemIndex: 0,
    editor: false,
    selected: false,
}
