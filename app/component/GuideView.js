import React,{Component} from "react";
import {Animated, Modal, TouchableOpacity, ART, View, Platform, DeviceEventEmitter} from "react-native";
import constant from "../core/constant";
import styles from "../core/styles";
import TextView from "./TextView";
import api from "../core/api";
import press from '../core/press';
var {
    Surface,
    Shape,
    Path,
    Group
} = ART;
class GuideView extends Component<{}> {

    constructor(props) {
        super(props);
        this.state={
            pointX:this.props.positions[0].x,
            pointY:this.props.positions[0].y,
            hideMe:true,

        }
        this.index = 0;
    }

    static defaultProps = {
        onClose:null,
        mOpacity:0.6,
        boxWidth:100,
        pointX:constant.WINDOW.width/2,
        pointY:60,
        positions:null,
        type:null,
        texts:null,
        tab:null,
        callback:null,

    };

    props : {
        onClose:PropTypes.func,
        mOpacity:PropTypes.number,
        boxWidth:PropTypes.number,
        pointX:PropTypes.number,
        pointY:PropTypes.number,
        type:any,
        positions:any,
        texts:any,
        tab:PropTypes.string,
        callback:PropTypes.func,
    };

    onClose = () => {
        if(this.props.onClose){
            this.props.onClose();
        }
    }
    componentDidMount(){
      this.timer = setInterval(this.moveToPoint,1);
    }

    componentWillUnmount(){
        if(this.timer){
            clearInterval(this.timer);
        }
    }

    moveToPoint=()=>{

        var x = this.state.pointX;
        var y = this.state.pointY;
        var dx = this.props.positions[this.index].x - this.state.pointX;
        var dy = this.props.positions[this.index].y - this.state.pointY;

        if(Math.abs(dx)<8){
            x = this.props.positions[this.index].x;
            dx = 0;
        }
        if(Math.abs(dy)<8){
            y = this.props.positions[this.index].y;
            dy = 0;
        }
        if(dx>0){
            x = this.state.pointX + 12;
        }else if(dx < 0){
            x = this.state.pointX - 12;
        }

        if(dy>0){
            y = this.state.pointY + 12;
        }else  if(dy < 0){
            y = this.state.pointY - 12;
        }

        if(this.state.pointX !=x ||this.state.pointY != y){
            this.setState({pointX: x,pointY: y});
        }
    }

    onTouchPoint =()=>{

        if(this.index == this.props.positions.length-1 && this.props.positions[this.index].x == this.state.pointX && this.props.positions[this.index].y == this.state.pointY){
            var guide = {};
            if(this.props.tab == "main"){
                api.save("guideMainShow",false);
            }else if(this.props.tab == "addon"){
                // guide.main = api.d.showGuide.main;
                // guide.addon = false;
                // guide.mine = api.d.showGuide.mine;
                api.save("guideShow",guide);
            }else if(this.props.tab == "mine"){
                // guide.main = api.d.showGuide.main;
                // guide.addon = api.d.showGuide.mine;
                // guide.mine = false;
                api.save("guideMineShow",false);
            }

            this.setState({hideMe:false});

            if(this.timer){
                clearInterval(this.timer);
            }

            if(this.props.callback){
                this.props.callback();
            }
        }
        if(this.index<this.props.positions.length-1 && this.props.positions[this.index].x == this.state.pointX && this.props.positions[this.index].y == this.state.pointY){
            DeviceEventEmitter.emit('guideTouch',{type:this.props.type, index:this.index});
            this.index = this.index +1;
        }

    }

    render() {

        var windowH  = Platform.OS === 'android'? constant.WHEIGHT:constant.WINDOW.height;

        var leftRect = new Path()
            .moveTo(0,0)
            .lineTo(0,windowH)
            .lineTo(this.state.pointX,windowH)
            .lineTo(this.state.pointX,this.state.pointY+this.props.boxWidth)
            .lineTo(this.state.pointX-this.props.boxWidth,this.state.pointY+this.props.boxWidth)
            .lineTo(this.state.pointX-this.props.boxWidth,this.state.pointY)
            .lineTo(this.state.pointX,this.state.pointY)
            //.arc(0,-this.props.boxWidth,this.props.boxWidth/2)
            .lineTo(this.state.pointX,0)
            .lineTo(0,0)
            .close();

        var rightRect = new Path()
            .moveTo(constant.WINDOW.width,0)
            .lineTo(this.state.pointX,0)
            .lineTo(this.state.pointX,this.state.pointY)

            .lineTo(this.state.pointX+this.props.boxWidth,this.state.pointY+this.props.boxWidth)
            .lineTo(this.state.pointX+this.props.boxWidth,this.state.pointY)
            .lineTo(this.state.pointX,this.state.pointY)
            //.arc(0,this.props.boxWidth,this.props.boxWidth/2)
            .lineTo(this.state.pointX,windowH)
            .lineTo(constant.WINDOW.width,windowH)
            .lineTo(constant.WINDOW.width,0)
            .close();

        return (

            <View style={[styles.absolute,{width:constant.WINDOW.width,height:windowH,top:0,bottom:0,left:0,right:0}]}>
                {
                    this.state.hideMe ?
                        <View style={[styles.absolute,{width:constant.WINDOW.width,height:windowH,top:0,bottom:0,left:0,right:0}]}>
                            <Surface width={constant.WINDOW.width} height={windowH}>
                                <Group>
                                    <Shape d={leftRect} stroke="#000000A0" fill="#000000A0" strokeWidth={0}/>
                                    <Shape d={rightRect} stroke="#000000A0" fill="#000000A0" strokeWidth={0}/>
                                </Group>
                            </Surface>
                            <TouchableOpacity  onPress={press.onPress(this.onTouchPoint)} activeOpacity={this.props.mOpacity}
                                               style={[styles.absolute,{backgroundColor:'#ffffff00',width:constant.WINDOW.width,height:windowH}]}>
                            </TouchableOpacity>
                            {
                                this.props.positions[this.index].x == this.state.pointX &&  this.props.positions[this.index].y == this.state.pointY ?
                                    <View style={[styles.absolute,{width:constant.WINDOW.width,top:this.state.pointY < constant.WINDOW.height/2 ? (this.state.pointY+this.props.boxWidth):(this.state.pointY-this.props.boxWidth/2)}]}>
                                        <View style={[styles.line,styles.middle,styles.center]}>
                                            <TextView style={[{margin:10,fontSize:20,color:'#ffffff'}]}>{this.props.texts[this.index]}</TextView>
                                        </View>
                                    </View>:null
                            }
                        </View>:null
                }

            </View>

        );
    }

}
export default GuideView;