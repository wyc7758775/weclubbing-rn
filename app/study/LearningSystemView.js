"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    Dimensions
} from 'react-native';
import Display from "../core/Display";
import Swiper from 'react-native-swiper';
import api from '../core/api';
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
import press
    from "../core/press";
import styles
    from "../core/styles";
import TextView
    from "../component/TextView";
import * as Animatable
    from "react-native-animatable";
import util
    from "../core/util";
import ImageCache
    from "../component/ImageCache";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 带背景的广告
 */
class LearningSystemView extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            adIndex:0,
            typeList:[],
        };

    }
    componentDidUpdate(prevProps, prevState) {
        if(this.swiperRef){
            this.swiperRef.scrollBy(0,false);
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){

    }

    static defaultProps = {
        width:Display.w1(343),
        height:Display.w1(152),
        backgroundWith:Display.w1(375),
        backgroundHeight:Display.w1(220),
        marginTop:Display.w1(96),
        statusBarHeight:Display.w1(56),
        data:[],
        typeConditionSelect:null,
        onPress:null,
        jumpMore:null,
        autoplay:true,
        loop:true,
        type:'garden',
        horizontal:true,
    };

    props : {
        width:PropTypes.func,
        height:PropTypes.func,
        backgroundWith:PropTypes.func,
        backgroundHeight:PropTypes.func,
        onPress:PropTypes.func,
        typeConditionSelect:PropTypes.func,
        jumpMore:PropTypes.func,
        type:PropTypes.string,
        data:any,
        autoplay:PropTypes.bool,
        loop:PropTypes.bool,
        horizontal:PropTypes.bool,
        statusBarHeight:PropTypes.number,
    };

    setAutoplay =(play)=>{

    }

    onSwiperIndexChanged =(index)=>{
        this.setState({adIndex:index});
    }

    typeConditionSelect =(data)=>{
        this.props.typeConditionSelect(data);
    }

    showMore =(data)=>{
        this.props.jumpMore(data);
    }

    //筛选的框
    //小于等于5时候平均，大于五分两行
    conditionView =()=>{
        let messageArr = [];
        let imageHead = 'https://oss.vicpalm.com/upload/biz/learn/2020/06/16/10/36/20001592274999206711.png';
        let num = 5;
        let lineNum = 5;
        if(this.props.data && this.props.data.length){
            let count = this.props.data.length;
            if(count > 5){
                lineNum = 5
                num = 10;
            }else if(count>=3){
                lineNum = count;
                num = count
            }
        }
        //定义两个列表View
        let lineView1 = [];
        let lineView2 = [];
        for(let i = 0;i < num ; i++){
            let item = this.props.data[i];
            if(i < lineNum){
                if(item){
                    lineView1.push(
                        <TouchableOpacity key={'lineView'+i} onPress={press.onPress(this.typeConditionSelect,item)} style={[styles.centerView, {marginTop:Display.w1(8),marginBottom:Display.w1(8),flex:1}]}>
                            <View style={[styles.centerView,{width:Display.w1(40), height:Display.w1(40)}]}>
                                <ImageCache width={Display.w1(30)} height={Display.w1(30)} source={api.toSource(item.icon)}/>
                            </View>
                            <TextView style={{fontSize:12, color:'#37424D',marginTop:Display.w1(8)}}>{item.name ? item.name : ''}</TextView>
                        </TouchableOpacity>
                    )
                }else{
                    lineView1.push(
                        <View key={i} style={[styles.centerView, {marginTop:Display.w1(8),marginBottom:Display.w1(8),flex:1}]}>
                        </View>
                    )
                }
            }else{
                if(item){
                    if(i == 9){
                        lineView2.push(
                            <TouchableOpacity key={'ten'} onPress={press.onPress(this.showMore,this.props.data)} style={[styles.centerView, {marginTop:Display.w1(8),marginBottom:Display.w1(8),flex:1}]}>
                                <View style={[styles.centerView,{width:Display.w1(40), height:Display.w1(40)}]}>
                                    <ImageCache width={Display.w1(30)} height={Display.w1(30)} source={api.toSource(imageHead)}/>
                                </View>
                                <TextView style={{fontSize:12, color:'#37424D',marginTop:Display.w1(8)}}>{'更多资料'}</TextView>
                            </TouchableOpacity>
                        )
                    }else{
                        lineView2.push(
                            <TouchableOpacity key={'lineView'+i} onPress={press.onPress(this.typeConditionSelect,item)} style={[styles.centerView, {marginTop:Display.w1(8),marginBottom:Display.w1(8),flex:1}]}>
                                <View style={[styles.centerView,{width:Display.w1(40), height:Display.w1(40)}]}>
                                    <ImageCache width={Display.w1(30)} height={Display.w1(30)} source={api.toSource(item.icon)}/>
                                </View>
                                <TextView style={{fontSize:12, color:'#37424D',marginTop:Display.w1(8)}}>{item.name ? item.name : ''}</TextView>
                            </TouchableOpacity>
                        )
                    }
                }else{
                    lineView2.push(
                        <View key={i} style={[styles.centerView, {marginTop:Display.w1(8),marginBottom:Display.w1(8),flex:1}]}>
                        </View>
                    )
                }
            }
        }
        return(
            <View style={{marginLeft:Display.w1(16),marginRight:Display.w1(16)}}>
                <View style={[styles.line,styles.middle]}>
                    {
                        lineView1
                    }
                </View>
                <View style={[styles.line,styles.middle]}>
                    {
                        lineView2
                    }
                </View>
            </View>
        )
    }

    render() {
        return(
            <View style={[{alignItems: 'center',width:this.props.backgroundWith}]}>
                <View style={[styles.center,styles.flex,{width:this.props.backgroundWith}]}>
                    {this.props.data && this.props.data.length > 0 ? this.conditionView() : null}
                </View>
            </View>
        );
    }

}

export default LearningSystemView;
