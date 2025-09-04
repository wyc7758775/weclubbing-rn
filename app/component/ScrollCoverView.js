import React,{Component} from "react";
import {PanResponder, View} from 'react-native';
import styles from "../core/styles";
import constant from "../core/constant";
class ScrollCoverView extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            isCover:true,
            height:this.props.topHeight,
            isRefreshing:false,
            bottomHeight:0,
            scroll:false,

        }
        this.scorllSpeed = 0;
        this.lastTimestamp = 0;
        this.canForceScroll = false;
        this.direction = 0;
        this.speedDown = true;
    }

    static defaultProps = {
        topHeight:300,
        topView:null,
        bottomView:null,
    }

    props : {
        topHeight: PropTypes.number,
        topView:any,
        bottomView:any,
    };

    componentWillMount(){
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            //onStartShouldSetPanResponder: this.onStartShouldSetPanResponder,
            onMoveShouldSetPanResponder: this.onMoveShouldSetPanResponder,
            onPanResponderMove: this.onScroll,
            onPanResponderRelease: this.onRelease,
        });
        this.onStartArr =[];

        //this.timeI = setInterval(this.timeScroll,10);
    }

    componentWillUnmount(){
        //clearInterval(this.timeI);
    }
    // onStartShouldSetPanResponder = (evt, gestureState) =>{
    //     return false;
    // }
    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        if(!this.pageY){
            this.pageY = evt.nativeEvent.pageY;
        }else{
            var distance = Math.abs(this.pageY - evt.nativeEvent.pageY);
            if(distance>3 && !this.state.scroll){
               this.setState({scroll:true});
            }
        }
        return this.state.scroll;
    }
    onRelease = (e) =>{
        // this.lastTimestamp = 0;
        // this.direction = 0;
        // if(this.scorllSpeed != 0){
        //     this.canForceScroll = true;
        //     return;
        // }
        this.onStartArr =[];
        var mHeight = this.props.topHeight;
        if(mHeight/2>this.state.height  &&  this.state.height >=0){
            this.setState({height:0});

        }else if(mHeight/2<this.state.height){
            this.setState({height:this.props.topHeight});
        }else{
            this.setState({height:this.state.height});
        }
        this.setState({scroll:false});
        this.pageY = null;
        return true;
    }

    timeScroll= () =>{
        if(this.canForceScroll){
            if(Math.abs(this.scorllSpeed)>10 && this.speedDown){
                this.scorllSpeed = this.scorllSpeed - this.scorllSpeed/30;
                this.forceScroll(this.scorllSpeed);
            }else{
                this.scorllSpeed = 0;
                this.lastTimestamp = 0;
                this.canForceScroll = false;
                this.onRelease();
            }
        }
    }


    forceScroll = (scorllHeight) =>{
        var height = this.state.height +scorllHeight;

        if(height>=0 && height<=this.props.topHeight){
            this.setState({height:height});
        }else if(height> this.props.topHeight){
            this.setState({height:this.props.topHeight});
            this.speedDown = false;
        }else{
            if(this.bottomHeight < constant.WINDOW.height){
                this.setState({height:0});
                this.speedDown = false;
            }else{
                if( height >constant.WINDOW.height-this.bottomHeight){
                    this.setState({height:height});
                }else{
                    this.setState({height:constant.WINDOW.height-this.bottomHeight});
                    this.speedDown = false;
                }
            }
        }
    }
    onScroll = (e) =>{
        this.scorllSpeed = 0;
        this.canForceScroll = false;
        this.speedDown = true;
        if( this.onStartArr.length == 0){
            this.onStartArr.push(e.nativeEvent.pageY);
        }
        if(this.state.isCover){
            var height = this.state.height +( e.nativeEvent.pageY - this.onStartArr[0]);
           if(height>=0 && height<=this.props.topHeight){
               this.setState({height:height});
           }else if(height> this.props.topHeight){
               this.setState({height:this.props.topHeight});
               this.speedDown = false;
           }else{
               if(this.bottomHeight < constant.WINDOW.height){
                   this.setState({height:0});
                   this.speedDown = false;
               }else{
                   if( height >constant.WINDOW.height-this.bottomHeight){
                       this.setState({height:height});
                   }else{
                       this.setState({height:constant.WINDOW.height-this.bottomHeight});
                       this.speedDown = false;
                   }
               }
           }
        }
        if(this.lastTimestamp != 0){
            var speed =200 - (e.nativeEvent.timestamp - this.lastTimestamp);
            this.direction = this.direction  + e.nativeEvent.pageY - this.onStartArr[0];
            if(this.direction > 0){
                this.scorllSpeed = speed < 0 ? 0:speed;
            }
            else{
                this.scorllSpeed = speed < 0 ? 0:-speed;
            }
        }
        this.lastTimestamp = e.nativeEvent.timestamp;

        if( this.onStartArr.length == 1){
            this.onStartArr[0] = e.nativeEvent.pageY;
        }
        return true;
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.bottomHeight = height;
        if(!this.bottom){
            this.bottom = this.bottomHeight >this.props.topHeight ? null:<View style={[{backgroundColor:"#ffffff",height:this.props.topHeight-this.bottomHeight+20}]}></View>
        }

    }

    render() {
        let bottom = this.bottom;
        return (
            <View  {...this._panResponder.panHandlers} style={[styles.container]}>
                {this.props.topView}
                <View onLayout={this._onLayout} style={[styles.absolute,{backgroundColor:"#ffffff",top:this.state.height,borderRadius:6,width:constant.WINDOW.width}]}>
                    {this.props.bottomView}
                    {bottom}
                </View>

            </View>
        );
    }
}

export default ScrollCoverView;