import React,{Component} from "react";
import {PanResponder,ScrollView, View} from 'react-native';
import styles from "../core/styles";
import constant from "../core/constant";
class ScrollTopCoverView extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            isCover:true,
            height:this.props.topHeight,
            isRefreshing:false,
            bottomHeight:0,
            scroll:false,

        }
        this.topHeight = 300;
    }

    static defaultProps = {
        topView:null,
        bottomView:null,
    }

    props : {
        topView:any,
        bottomView:any,
    };

    componentWillMount(){
        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,

            onPanResponderGrant: (evt, gestureState) => {
                // 开始手势操作。给用户一些视觉反馈，让他们知道发生了什么事情！
                // gestureState.{x,y} 现在会被设置为0
            },
            onPanResponderMove: (evt, gestureState) => {
                // 最近一次的移动距离为gestureState.move{X,Y}
                // 从成为响应者开始时的累计手势移动距离为gestureState.d{x,y}

                if(!this.pageY){
                    this.pageY = gestureState.moveY;
                }else{
                    var distance =  gestureState.moveY-this.pageY;
                    if(gestureState.vy>0){
                        distance = gestureState.moveY;
                    }else{
                        distance = -gestureState.moveY;
                    }
                    this.topHeight = this.topHeight +distance/10;
                    console.warn(this.topHeight);
                    if(this.topHeight<0){
                        this.topHeight = 0;
                    }
                    if(this.topHeight >500){
                        this.topHeight = 500;
                    }
                    if(this.topHeight>=0 && this.topHeight <=500){
                        if(this.topView){
                            this.topView.setNativeProps(
                                {
                                    style:{height:this.topHeight}
                                }
                            )
                        }
                    }
                    //this.pageY = gestureState.moveY;
                }

                this.pageY = gestureState.moveY;


            },
            onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: (evt, gestureState) => {
                // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
                // 一般来说这意味着一个手势操作已经成功完成。

            },
            onPanResponderTerminate: (evt, gestureState) => {
                // 另一个组件已经成为了新的响应者，所以当前手势将被取消。
            },
            onShouldBlockNativeResponder: (evt, gestureState) => {
                // 返回一个布尔值，决定当前组件是否应该阻止原生组件成为JS响应者
                // 默认返回true。目前暂时只支持android。
                return true;
            },
        });
    }

    componentWillUnmount(){

    }

    onScroll = (e) =>{
        // this.scorllSpeed = 0;
        // this.canForceScroll = false;
        // this.speedDown = true;
        // if( this.onStartArr.length == 0){
        //     this.onStartArr.push(e.nativeEvent.pageY);
        // }


        return true;
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.topHeight = height;
    }

    render() {
        return (
            <View  style={[styles.container]}>
                <View ref={(ref)=>{this.topView = ref;}} onLayout={this._onLayout}>
                    {this.props.topView}
                </View>
                <ScrollView ref={(ref)=>{this.scrollView = ref;}} {...this._panResponder.panHandlers}>
                    {this.props.bottomView}
                </ScrollView>

            </View>
        );
    }
}

export default ScrollTopCoverView;
