import React,{PureComponent} from 'react';
import {
    View,
    TouchableOpacity, Image,
} from 'react-native'
import pushStyles from "./styles";
import TextView from "../../TextView";
import PropTypes from 'prop-types';
import ImageCache from "../../ImageCache";
import * as Display from "../../../core/Display";
import pushUtil from "../src/util";
import IndustryConstant from "../../../industry/IndustryConstant";

/**
 * socket 推送IM  Item 窗口
 */
class PushTogetherItem extends PureComponent<{}>{
    constructor() {
        super();
    }

    static defaultProps = {
        callBack:null,
        data:[],

    }

    props : {
        callBack:PropTypes.func,
        close:PropTypes.func,
    };


    content = (content) =>{
        let text = '您有一条新的消息'
        try {
            if(content){
                let obj = JSON.parse(content);
                let type = obj.type;
                if(type){
                    switch (type) {
                        case 'text':
                            if(obj.text && obj.text.indexOf('http')>=0){
                                text = '您有新的[链接消息]';
                            }else{
                                text = obj.text ? obj.text :'您有一条新的消息';
                            }
                            break;
                        case 'image':
                            text = '您有新的[图片消息]';
                            break;
                        case 'goods':
                            text = '您有新的[商品消息]';
                            break;
                        case 'Card':
                            text = '您有新的[名片消息]';
                            break;
                        case 'learn':
                            text = '您有新的[学习园地消息]';
                            break;
                        case 'audio':
                            text = '您有新的[语音消息]';
                            break;
                        case 'shareGoods':
                            text = '您有新的[分享商品消息]';
                            break;
                        case 'shareCard':
                            text = '您有新的[分享名片消息]';
                            break;
                        case 'shareMerchant':
                            text = '您有新的[分享直播消息]';
                            break;
                        case 'shareDynamic':
                            text = '您有新的[分享动态消息]';
                            break;
                        case 'dynamic':
                            text = '您有新的[动态消息]';
                            break;
                        case 'shareLearn':
                            text = '您有新的[分享学习园地消息]';
                            break;
                        default:
                            break;

                    }
                }
            }

        }catch (e) {
        }
        return text;
    }

    render() {
        if(!this.props.data){
            return null;
        }
        let data = this.props.data;
        let source = {uri:data && data.headimg ? data.headimg:''};
        let name = data && data.name ? data.name:'昵称';
        let text = data.text;
        let content = this.content(text);
        let number = data && data.count ? data.count:'1';
        if(number >1){
            content = "["+number+"条消息]" + content;
        }
        let time = data && data.timestamp ? pushUtil.formatDate(data.timestamp):'刚刚';
        if(name.length > 14){
            name = name.substring(0,13)+".."
        }
        let kefu = false;
        if(name && name.indexOf('客服')>=0){
            name = IndustryConstant.APP_SHORT_NAME + '客服';
            kefu = true;
        }
        return (
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={()=>{
                    if(this.props.callBack){
                        this.props.callBack(data);
                    }
                }} style={pushStyles.container}>
                <View style={pushStyles.rowMidStyle}>
                    <ImageCache
                        width={Display.w1(18)}
                        height={Display.w1(18)}
                        borderRadius={4}
                        source={source}/>
                    <TextView
                        style={{
                            marginLeft:Display.w1(6),
                            fontSize:14,
                            color:'#808080'
                        }}>{name}</TextView>

                    {
                        kefu ?
                            <TextView
                                style={{
                                    marginLeft:Display.w1(4),
                                    fontSize:10,
                                    color:global_mainColor.mainColor,
                                    backgroundColor:'#f4f4f4',
                                    borderRadius:6,
                                    paddingLeft:3,
                                    paddingRight:3,
                                }}>客服</TextView>:null
                    }

                    {
                        number && number > 1 ?
                            <TextView style={
                                {
                                    fontSize:10,
                                    color:"#ffffff",
                                    backgroundColor:"#FF2D55",
                                    borderRadius:8,
                                    paddingLeft:6,
                                    paddingRight:6,
                                    paddingTop:1,
                                    paddingBottom:1,
                                    marginLeft:Display.w1(3),
                                }
                            }>{number}</TextView>:null
                    }
                </View>
                <View>
                    <TextView
                        numberOfLines = {2}
                        style={{
                            fontSize:16,
                            color:'#323232',
                            fontWeight:'500',
                            marginTop:Display.w1(13)
                        }}>{content}</TextView>
                </View>
                <View style={[pushStyles.rowMidStyle,
                    {
                        height:Display.w1(32),
                        width:"100%",
                        borderRadius:16,
                        marginTop:Display.w1(10),
                        backgroundColor:"#F6F6F6",
                    }]}>
                    <TouchableOpacity
                        onPress = {
                            ()=>{
                                if(this.props.callBack){
                                    this.props.callBack(data);
                                }
                            }
                        }
                        style={[pushStyles.centerStyle,{flex:1}]}>
                        <TextView
                            style={{
                                fontSize:12,
                                color:'#808080'
                            }}>回复</TextView>
                    </TouchableOpacity>
                </View>

                <View
                    style={{
                        position:'absolute',
                        right:Display.w1(16),
                        top:Display.w1(10),
                        padding:Display.w1(5),
                    }}>
                    <TextView
                        style={{
                            fontSize:12,
                            color:'#808080'
                        }}>{time}</TextView>
                </View>
            </TouchableOpacity>
        );
    }

}

export default PushTogetherItem;
