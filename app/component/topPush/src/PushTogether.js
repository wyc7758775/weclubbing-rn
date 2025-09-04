import React,{Component} from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    ScrollView, Animated, Easing, PanResponder, DeviceEventEmitter
} from 'react-native'
import PropTypes from 'prop-types';
import TextView from "../../TextView";
import PushTogetherItem from "./PushTogetherItem";
import * as Display from "../../../core/Display";
import pushUtil from "./util";
import StatusBar from "../../StatusBar";
import StatusBarAndroid from "../../StatusBarAndroid";
/**
 * 聊天推送集合页面
 */
class PushTogether extends Component<{}>{
    constructor(props) {
        super(props);
        let params = this.props.navigation.state.params;
        this.data = [];
        if(params && params.data){
            this.data = params.data;
        }
        this.state={
            data:this.data,
            top:new Animated.Value(0),
            opacity:new Animated.Value(0),
        }
    }

    static defaultProps = {
        callBack:null,
        close:null,
        data:[],

    }

    props : {
        callBack:PropTypes.func,
        close:PropTypes.func,
        data:PropTypes.any,
    };

    componentDidMount(): void {

        this.imListerner = DeviceEventEmitter.addListener("IMPushEvent",this.netIMgListener);
        this.easeOut();
    }

    componentWillUnmount(): void {
        this.imListerner && this.imListerner.remove();
    }

    checkIm = (data) =>{
        let imData = this.state.data;
        let checkDid = -1;
        for(let i = 0;i<imData.length;i++){
            let item = imData[i];
            //相同的消息
            if(item.userId && data.userId && item.userId == data.userId){
                checkDid = i;
            }
        }
        if(checkDid>=0){
            imData[checkDid] = data;
        }else{
            imData.push(data);
        }
        this.setState({data:imData});
    }

    netIMgListener =(obj)=>{
        if(obj){
            try{
                //判断是多数据还是单数据，单数据走原来通道，多数据展开
                if(obj.length>1){
                    for(let i = 0;i<obj.length;i++){
                        let item = obj[i];
                        if(pushUtil.imNotAgain(item)){
                            if(item.type == 0){
                                item.mqType = "im_single";
                            }else{
                                item.mqType = "im_group";
                            }
                            this.checkIm(item);
                        }
                    }
                }else{
                    let data = obj[0];
                    if(data && data.type != null && data.type!=undefined){
                        if(pushUtil.imNotAgain(data)){
                            if(data.type == 0){
                                data.mqType = "im_single";
                            }else{
                                data.mqType = "im_group";
                            }
                            this.checkIm(data);
                        }
                    }
                }
            }catch (e) {
            }
        }
    }

    easeOut = () =>{
        Animated.parallel([
            Animated.timing(this.state.top, {
                toValue: 1,
                duration: 400,
                easing:Easing.out(Easing.cubic),
                useNativeDrive: true
            }),
            Animated.timing(this.state.opacity, {
                toValue: 1,
                duration: 400,
                easing:Easing.out(Easing.cubic),
                useNativeDrive: true
            })
        ]).start();
    }

    easeIn =()=> {
        Animated.parallel([
            Animated.timing(this.state.top, {
                toValue: 0,
                duration: 200,
                easing:Easing.in(Easing.cubic),
                useNativeDrive: true,
            }),
            Animated.timing(this.state.opacity, {
                toValue: 0,
                duration: 200,
                easing:Easing.in(Easing.cubic),
                useNativeDrive: true,
            })
        ]).start(()=>{
            //动画执行完后
            DeviceEventEmitter.emit('NavView', {func:'pop'});
            if(this.props.close){
                this.props.close();
            }
        });
    }

    callBack = (data) =>{
        if(this.props.close){
            this.props.close();
        }

        let imData = this.state.data;
        let array = [];
        for(let i = 0;i<imData.length;i++){
            let item = imData[i];
            //相同的消息
            if(item.userId && data.userId && item.userId != data.userId){
                array.push(item)
            }
        }
        this.setState({data:array});
        //没有消息了就去掉
        if(array.length == 0){
            DeviceEventEmitter.emit('NavView', {func:'pop'});
        }
        let d = data;
        pushUtil.dealRoute(d);
    }

    renderItem =(data)=>{
        return (
            <PushTogetherItem callBack={this.callBack} data={data}/>
        )
    }

    render() {
        let data = this.state.data;
        let viewArr = [];
        for(let i = 0;i<data.length;i++){
            let item = data[i];
            viewArr.push(
                <View key={'index'+i}>
                   {this.renderItem(item)}
                </View>
            )
        }

        return (
            <View ref={(ref)=>this.refMain = ref} style={{flex:1,backgroundColor:"#000000"}}>
                <StatusBar/>
                <StatusBarAndroid/>
                <Animated.View
                    style={
                        [{top:this.state.top.interpolate({
                                inputRange:[0,1],
                                outputRange:[-500,0]
                            }),opacity:this.state.opacity,
                            width:'100%',
                            alignItems:'center',
                        }
                        ]}
                >
                    <View style={[{
                        flexDirection: 'row',
                        alignItems:'center',
                        justifyContent:'center',
                        width:"100%",
                        height:Display.w1(60)
                    }]}>
                        <TextView style={{fontSize:18,color:"#ffffff"}}>消息</TextView>
                    </View>
                    <ScrollView style={{height:Display.w1(560)}}>
                        {viewArr}
                    </ScrollView>
                </Animated.View>
                <View
                    style={[{
                    flexDirection: 'row',
                    alignItems:'center',
                    justifyContent:'center',
                    width:Display.w1(375),
                    height:Display.w1(150)
                }]}>
                    <TouchableOpacity
                        onPress={()=>{
                            this.easeIn();
                        }}
                    >
                        <Image
                            source={require("../../../img/noticemessege/readAll.png")}
                            style={{
                                width:Display.w1(40),
                                height:Display.w1(40),
                                resizeMode:'contain'
                            }}/>
                    </TouchableOpacity>

                </View>
            </View>
        );
    }

}

export default PushTogether;
