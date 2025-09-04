import React,{PureComponent} from 'react';
import {
    View,
    TouchableOpacity,
    Image, PanResponder
} from 'react-native'
import pushStyles from "./styles";
import TextView from "../../TextView";
import PropTypes from 'prop-types';
import ImageCache from "../../ImageCache";
import * as Display from "../../../core/Display";

/**
 * socket推送常规弹窗
 */
class PushView extends PureComponent<{}>{
    constructor() {
        super();
        this.state = {
            showIndex:0,
        }
    }

    static defaultProps = {
        callBack:null,
        data:[],
        close:null,
    }

    props : {
        callBack:PropTypes.func,
        close:PropTypes.func,
        data:PropTypes.any,
    };

    render() {

        if(!this.props.data || !this.props.data[this.state.showIndex]){
            return null;
        }
        let data = this.props.data[this.state.showIndex];
        let showNext = this.state.showIndex < this.props.data.length-1;
        let number = this.props.data.length - this.state.showIndex;
        let title = data.title ? data.title:'推送消息';
        let content = data.content;
        let source = {uri:data.headimg ? data.headimg:''};
        let name = data.name ? data.name:'名称';
        if(name.length > 14){
            name = name.substring(0,13)+".."
        }

        return (
            <View
                style={{paddingBottom:Display.w1(10)}}>
                {
                    showNext ?
                        <View style={pushStyles.containerMultiple}></View>:null
                }
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={()=>{
                    if(this.props.callBack){
                        this.props.callBack(data);
                    }
                }} style={pushStyles.container}>
                    <View style={pushStyles.rowMidStyle}>
                        {
                            data.headimg ?
                                <ImageCache
                                    width={Display.w1(18)}
                                    height={Display.w1(18)}
                                    borderRadius={4}
                                    source={source}/>
                                    :
                                <Image
                                    style={{
                                        width:Display.w1(18),
                                        height:Display.w1(18),
                                    }}
                                    source={require("./img/logo.png")}/>
                        }

                        <TextView
                            style={{
                                marginLeft:Display.w1(6),
                                fontSize:14,
                                color:'#808080'
                            }}>{name}</TextView>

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
                            style={{
                                fontSize:16,
                                color:'#323232',
                                fontWeight:'500',
                                marginTop:Display.w1(13)
                            }}>{title}</TextView>
                        {
                            content ?
                                <TextView
                                    numberOfLines={1}
                                    style={{
                                        fontSize:14,
                                        color:'#323232',
                                        marginTop:Display.w1(4)
                                    }}>{content}
                                </TextView>
                                :null
                        }

                    </View>
                    {
                        showNext ?
                            <View style={[pushStyles.rowMidStyle,
                                {
                                    height:Display.w1(26),
                                    width:"100%",
                                    marginTop:Display.w1(7),
                                }]}>
                                <TouchableOpacity
                                    onPress = {
                                        ()=>{
                                            if(this.state.showIndex < this.props.data.length-1){
                                                this.setState({showIndex:this.state.showIndex+1});
                                            }
                                        }
                                    }
                                    style={[pushStyles.centerStyle,{flex:1}]}>
                                    <TextView
                                        style={{
                                            fontSize:14,
                                            color:'#808080'
                                        }}>下一条</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress = {
                                        ()=>{
                                            if(this.props.callBack){
                                                this.props.callBack({mqType:'notification_center'});
                                            }
                                        }
                                    }
                                    style={[
                                        pushStyles.centerStyle,
                                        {flex:1}]
                                    }>
                                    <TextView
                                        style={{
                                            fontSize:14,
                                            color:'#808080'
                                        }}>前往消息中心</TextView>
                                </TouchableOpacity>
                            </View>:null
                    }

                    <TouchableOpacity
                        onPress={
                            ()=>{
                                if(this.props.close){
                                    this.props.close();
                                }
                            }
                        }
                        style={{
                        position:'absolute',
                        right:0,
                        top:0,
                        paddingTop:Display.w1(16),
                        paddingRight:Display.w1(16),
                        paddingLeft:Display.w1(16),
                        paddingBottom:Display.w1(16),
                    }}>
                        <Image style={{width:Display.w1(14),height:Display.w1(14)}} source={require('./img/closeBt.png')}></Image>
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>
        );
    }

}

export default PushView;
