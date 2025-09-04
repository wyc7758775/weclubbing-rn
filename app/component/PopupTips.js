import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, Platform} from 'react-native';
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "./TextView";
import PopupWindow from "./PopupWindow";
import constant from "../core/constant";
class PopupTips extends Component {
    constructor(props) {
        super(props);
        this.state={
            tipShow:false,
            title:"提示",
            content:"提示",
            subRedContent:'',
            pContent:"确定",
            nContent:"取消",
            pCallback:null,
            nCallback:null,
        }
    }

    static defaultProps = {
        title:"提示",
        content:"提示",
        subContent:null,
        pContent:"确定",
        nContent:"取消",
        pCallback:null,
        nCallback:null,
        closeCallback:null,
    };
    props : {
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        title:PropTypes.string,
        content:PropTypes.string,
        subContent:PropTypes.string,
        pContent:PropTypes.string,
        nContent:PropTypes.string,
        pCallback:PropTypes.func,
        nCallback:PropTypes.func,
        closeCallback:PropTypes.func,
    };

    componentDidMount() {
        this.setState({
            title:this.props.title,
            content:this.props.content,
            pContent:this.props.pContent,
            nContent:this.props.nContent,
            pCallback:this.props.pCallback,
            nCallback:this.props.nCallback,
        });
    }

    componentWillUnmount(){

    }

    positiveBt = ()=>{
        if(this.state.pCallback){
            this.state.pCallback();
            this.setState({tipShow:false});
        }
    }

    negativeBt = ()=>{
        if(this.state.nCallback){
            this.state.nCallback();
            this.setState({tipShow:false});
        }
    }

    close =()=>{
        if(this.props.closeCallback){
            this.props.closeCallback();
        }
        this.setState({tipShow:false});
    }
    show =(title,content,pContent,nContent,pCallback,nCallback)=>{
        this.setState({
            title:title,
            content:content,
            pContent:pContent,
            nContent:nContent,
            pCallback:pCallback,
            nCallback:nCallback,
            tipShow:true
        });
    }
    subRedContent=(content)=>{
        this.setState({subRedContent:content});
    }

    render() {
        var title = this.state.title;
        var content = this.state.content;
        var rightContent = this.state.nContent;
        var leftContent = this.state.pContent;

        return (
            <View>
                {
                    this.state.tipShow ?
                    <PopupWindow  mOpacity={1} visible={this.state.tipShow} backgroundColor="#40404030">
                        <View style={[styles.centerView,{width:constant.WINDOW.width,height:constant.WINDOW.height}]}>
                            <View style={{width:Display.w1(280),height:Display.w1(260),borderRadius:4}}>
                                <Image style={[styles.absolute,{width:Display.w1(280),height:Display.w1(260)}]} source={require("../img/merchant/group/popupNomal.png")}></Image>
                                <View style={[styles.centerView,{width:Display.w1(280),height:Display.w1(88)}]}>
                                    <TextView style={[styles.fontWhiteTitle18]}>{title}</TextView>
                                </View>
                                <View style={[styles.centerView,{padding:Display.w1(15),width:Display.w1(280),height:Display.w1(128)}]}>
                                    <TextView style={[styles.fontDeep14]}>{content}</TextView>
                                    {
                                        this.props.subContent ?
                                            <TextView style={{color:global_mainColor.mainColor, fontSize:14, marginTop:Display.w1(15)}}>{this.props.subContent}</TextView>
                                            :null
                                    }
                                    {
                                        this.state.subRedContent ?
                                            <TextView style={{color:'#fe2130', fontSize:14, marginTop:Display.w1(15)}}>{this.state.subRedContent}</TextView>
                                            :null
                                    }
                                </View>
                                <View style={{height:1,width:Display.w1(260),marginLeft:Display.w1(10),marginRight:Display.w1(10)}}></View>
                                <View style={[styles.line,{width:Display.w1(280),height:Display.w1(46)}]}>
                                    {
                                        this.state.nCallback ?
                                            <TouchableOpacity onPress={this.negativeBt} style={[styles.centerView,{flex:1}]}>
                                                <TextView style={[{fontSize:16,color:"#A0A0A0",fontWeight:"500"}]}>{leftContent}</TextView>
                                            </TouchableOpacity>:null
                                    }
                                    {
                                        this.state.nCallback ?
                                            <View style={{width:1,height:Display.w1(20),marginTop:Display.w1(6)}}></View>:null
                                    }
                                    <TouchableOpacity onPress={this.positiveBt} style={[styles.centerView,{flex:1}]}>
                                        <TextView style={[styles.fontBlueMin16]}>{rightContent}</TextView>
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity onPress={this.close} style={[styles.absolute,{top:2,right:2}]}>
                                    <Image style={[{width:Display.w1(30),height:Display.w1(30)}]} source={require("../img/merchant/group/popupClose.png")}></Image>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </PopupWindow>:null
                }
            </View>

        )
    }

}

export default PopupTips;

