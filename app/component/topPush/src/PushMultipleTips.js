import React,{PureComponent} from 'react';
import {
    View,
    TouchableOpacity,
    Image, DeviceEventEmitter
} from 'react-native'
import pushStyles from "./styles";
import TextView from "../../TextView";
import PropTypes from 'prop-types';
import * as Display from "../../../core/Display";
import PopupWindow from "../../PopupWindow";
import PushTogether from "./PushTogether";
import api from "../../../core/api";

/**
 * 多条消息合并
 */
class PushMultipleTips extends PureComponent<{}>{
    constructor() {
        super();
        this.state={
            showPop:false,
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
    componentDidMount(): void {
    }

    componentWillUnmount(): void {
    }

    jumpMessageList = (d)=>{
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "PushTogether"){
                DeviceEventEmitter.emit('NavView',{func:'replace', name:'PushTogether', options:{data:d}});
            }else{
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'PushTogether', options:{data:d}});
            }
        }else{
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'PushTogether', options:{data:d}});
        }
    }
    render() {

        if(!this.props.data || !this.props.data[0] || !this.props.data[0].data){
            return null;
        }
        let d = this.props.data[0].data;
        let number = d.length;
        let title = "在你离开的这段时间里，有"+ number + "条未读消息";
        return (
            <View style={{paddingBottom:Display.w1(6)}}>
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={()=>{
                        if(this.props.close){
                            this.props.close();
                        }
                        this.jumpMessageList(d);
                        //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'PushTogether', options:{data:d}});
                        //this.setState({showPop:true})
                    }} style={pushStyles.container}>
                    <View style={pushStyles.rowMidStyle}>
                        <Image
                            style={{
                                width:Display.w1(18),
                                height:Display.w1(18),
                            }}
                            source={require("./img/logo.png")}/>
                        <TextView
                            style={{
                                marginLeft:Display.w1(6),
                                fontSize:14,
                                color:'#808080'
                            }}>消息</TextView>
                    </View>
                    <View>
                        <TextView
                            style={{
                                fontSize:16,
                                color:'#323232',
                                fontWeight:'500',
                                marginTop:Display.w1(13)
                            }}>{title}</TextView>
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
                                    if(this.props.close){
                                        this.props.close();
                                    }
                                    this.jumpMessageList(d);
                                    //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'PushTogether', options:{data:d}});
                                }
                            }
                            style={[pushStyles.centerStyle,{flex:1}]}>
                            <TextView
                                style={{
                                    fontSize:12,
                                    color:'#808080'
                                }}>查看详情</TextView>
                        </TouchableOpacity>
                    </View>
                    <View style={[pushStyles.centerStyle,{flex:1}]}>
                        <View style={{
                            marginTop:Display.w1(12),
                            width:Display.w1(70),
                            height:Display.w1(6),
                            backgroundColor: "#e6e6e6",
                            borderRadius: 16,
                        }}></View>
                    </View>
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

                {
                    this.state.showPop ?
                        <PopupWindow visible={this.state.showPop} mOpacity={1} backgroundColor={"#000000"}>
                            <PushTogether close={
                                ()=>{
                                    this.setState({showPop:false})
                                }
                            } data={d}/>
                        </PopupWindow>:null
                }
            </View>
        );
    }

}

export default PushMultipleTips;