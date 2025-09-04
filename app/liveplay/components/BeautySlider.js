/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    StyleSheet,
    Text,
    View,
    Image,
    Slider,
    Animated, Easing, Dimensions, Modal, TouchableOpacity,
} from 'react-native';
import PropTypes from 'prop-types';
import UI from './BarrageUI';
import api from "../../core/api";
import TextView from "../../component/TextView";
import constant from "../../core/constant";
const w1 = constant.WINDOW.width / 375;
import Display from "../../core/Display";
import styles from "../../core/styles";
import storage from "../../core/storage";

export default class BeautySlider extends Component {
    constructor(props) {
        super(props);
        this.state ={
            positionValue: new Animated.Value(0),
            mainSelected:0,
            selected:0,
            value1:0,
            value2:0,
            value3:0,
            value4:0,
            show:false,
            data:null,

        }
        this.isFreeState = false; // 是否空闲
        this.width = 0; // 弹幕本身的宽度
    }

    static propTypes = {
        data: PropTypes.object, // 数据
        width:PropTypes.number,
        height:PropTypes.number,
        callBack:PropTypes.func,
    }

    static defaultProps = {
        data: null,
        width:Display.w1(375),
        height:Display.w1(236),
        callBack:null,
    }

    componentWillMount =()=>{
    }

    componentDidMount=()=>{
    }


    showBeatySlider = (visible) =>{
        if(this.props.data && !this.state.data){
            let d = this.props.data;
            if(d.style != null && d.style != undefined && d.beautyLevel != null && d.beautyLevel != undefined && d.whiteningLevel != null && d.whiteningLevel != undefined && d.ruddyLevel != null && d.ruddyLevel != undefined && d.faceSlimLevel != null && d.faceSlimLevel != undefined ){
                this.setState({mainSelected:d.style,value1:d.beautyLevel,value2:d.whiteningLevel,value3:d.ruddyLevel,value4:d.faceSlimLevel})
            }
            this.setState({data:d});
        }
        this.setState({show:visible});
    }

    complete0 =(num)=>{
        this.setState({value1:num});
        let obj = {};
        obj.style = this.state.mainSelected;
        obj.beautyLevel = num;
        obj.whiteningLevel = this.state.value2;
        obj.ruddyLevel = this.state.value3;
        obj.faceSlimLevel = this.state.value4;
        if(this.props.callBack){
            this.props.callBack(obj)
        }
        storage.setItem(
            "beautySlider",
            JSON.stringify(obj),
            (error) => {
            }
        );
    }

    complete1 =(num)=>{
        let obj = {};
        this.setState({value2:num});
        obj.style = this.state.mainSelected;
        obj.beautyLevel = this.state.value1;
        obj.whiteningLevel = num;
        obj.ruddyLevel = this.state.value3;
        obj.faceSlimLevel = this.state.value4;
        if(this.props.callBack){
            this.props.callBack(obj)
        }
        storage.setItem(
            "beautySlider",
            JSON.stringify(obj),
            (error) => {
            }
        );
    }
    complete2 =(num)=>{
        this.setState({value3:num});
        let obj = {};
        obj.style = this.state.mainSelected;
        obj.beautyLevel = this.state.value1;
        obj.whiteningLevel = this.state.value2;
        obj.ruddyLevel = num;
        obj.faceSlimLevel = this.state.value4;
        if(this.props.callBack){
            this.props.callBack(obj)
        }
        storage.setItem(
            "beautySlider",
            JSON.stringify(obj),
            (error) => {
            }
        );
    }
    complete3 =(num)=>{
        this.setState({value4:num});
        let obj = {};
        obj.style = this.state.mainSelected;
        obj.beautyLevel = this.state.value1;
        obj.whiteningLevel = this.state.value2;
        obj.ruddyLevel = this.state.value3;
        obj.faceSlimLevel = num;
        if(this.props.callBack){
            this.props.callBack(obj)
        }
        storage.setItem(
            "beautySlider",
            JSON.stringify(obj),
            (error) => {
            }
        );
    }

    mainSelPress =(num)=>{
        this.setState({mainSelected:num,value1:0,value2:0,value3:0,value4:0},()=>{
            let obj = {};
            obj.style = this.state.mainSelected;
            obj.beautyLevel = this.state.value1;
            obj.whiteningLevel = this.state.value2;
            obj.ruddyLevel = this.state.value3;
            obj.faceSlimLevel = this.state.value4;
            if(this.props.callBack){
                this.props.callBack(obj)
            }
            storage.setItem(
                "beautySlider",
                JSON.stringify(obj),
                (error) => {
                }
            );
        })
    }

    skinCareContentView =()=>{
        const image1 = <Image source={require("../../img/huanxinIM/beauty/icon_mopi.png")} style={{width: Display.w1(30),
            height: Display.w1(30),
            resizeMode:"contain"}}/>;
        const image2 = <Image source={require("../../img/huanxinIM/beauty/icon_meibai.png")}  style={{width: Display.w1(30),
            height: Display.w1(30),
            resizeMode:"contain"}}/>;
        const image3 =<Image source={require("../../img/huanxinIM/beauty/icon_congzhi-1.png")}  style={{width: Display.w1(30),
            height: Display.w1(30),
            resizeMode:"contain"}}/>;
        const image4 =<Image source={require("../../img/huanxinIM/beauty/icon_congzhi-1.png")}  style={{width: Display.w1(30),
            height: Display.w1(30),
            resizeMode:"contain"}}/>;
        return(
            <View style={{marginRight:Display.w1(24),marginLeft:Display.w1(24),marginTop:Display.w1(10),marginBottom:Display.w1(10)}}>
                <View style={{height:Display.w1(40),marginTop:10,flexDirection: 'row', alignItems: 'center'}}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        {image1}
                        <TextView style={{fontSize:12,color:'#ffffff',marginLeft:4}}>磨皮</TextView>
                    </View>
                    <Slider style={{flex:1}}
                            minimumValue={0}
                            maximumValue={9}
                            step={1}
                            value={this.state.value1}
                            minimumTrackTintColor={global_mainColor.mainColor}
                            maximumTrackTintColor={'#ffffff'}
                            onSlidingComplete={this.complete0}
                        //trackImage={require('../img/all_normal_location.png')}
                        //thumbImage={require('../img/t11.png')}
                    >
                    </Slider>
                    <TouchableOpacity onPress={()=>{
                        this.complete0(0);
                    }}>
                        <Image source={require("../../img/huanxinIM/beauty/icon_congzhi.png")}  style={{width: Display.w1(24),
                            height: Display.w1(24),
                            resizeMode:"contain"}}/>
                    </TouchableOpacity>
                </View>
                <View style={{height:Display.w1(40),marginTop:10,flexDirection: 'row', alignItems: 'center'}}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        {image2}
                        <TextView style={{fontSize:12,color:'#ffffff',marginLeft:4}}>美白</TextView>
                    </View>
                    <Slider style={{flex:1}}
                            minimumValue={0}
                            maximumValue={9}
                            step={1}
                            value={this.state.value2}
                            minimumTrackTintColor={global_mainColor.mainColor}
                            maximumTrackTintColor={'#ffffff'}
                            onSlidingComplete={this.complete1}
                        //trackImage={require('../img/all_normal_location.png')}
                        //thumbImage={require('../img/t11.png')}
                    >
                    </Slider>
                    <TouchableOpacity onPress={()=>{
                        this.complete1(0);
                    }}>
                        <Image source={require("../../img/huanxinIM/beauty/icon_congzhi.png")}  style={{width: Display.w1(24),
                            height: Display.w1(24),
                            resizeMode:"contain"}}/>
                    </TouchableOpacity>
                </View>
                <View style={{height:Math.floor(40 * w1),marginTop:10,flexDirection: 'row', alignItems: 'center'}}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        {image3}
                        <TextView style={{fontSize:12,color:'#ffffff',marginLeft:4}}>润肤</TextView>
                    </View>
                    <Slider style={{flex:1}}
                            minimumValue={0}
                            maximumValue={9}
                            step={1}
                            value={this.state.value3}
                            minimumTrackTintColor={global_mainColor.mainColor}
                            maximumTrackTintColor={'#ffffff'}
                            onSlidingComplete={this.complete2}
                        //trackImage={require('../img/all_normal_location.png')}
                        //thumbImage={require('../img/t11.png')}
                    >
                    </Slider>
                    <TouchableOpacity onPress={()=>{
                        this.complete2(0);
                    }}>
                        <Image source={require("../../img/huanxinIM/beauty/icon_congzhi.png")}  style={{width: Display.w1(24),
                            height: Display.w1(24),
                            resizeMode:"contain"}}/>
                    </TouchableOpacity>
                </View>
                {/*<View style={{height:Math.floor(40 * w1),marginTop:10,flexDirection: 'row', alignItems: 'center'}}>*/}
                {/*    <View style={{flexDirection: 'row', alignItems: 'center'}}>*/}
                {/*        {image4}*/}
                {/*        <TextView style={{fontSize:12,color:'#ffffff',marginLeft:4}}>瘦脸</TextView>*/}
                {/*    </View>*/}
                {/*    <Slider style={{flex:1}}*/}
                {/*            minimumValue={0}*/}
                {/*            maximumValue={9}*/}
                {/*            step={1}*/}
                {/*            value={this.state.value4}*/}
                {/*            minimumTrackTintColor={global_mainColor.mainColor}*/}
                {/*            maximumTrackTintColor={'#ffffff'}*/}
                {/*            onSlidingComplete={this.complete3}*/}
                {/*        //trackImage={require('../img/all_normal_location.png')}*/}
                {/*        //thumbImage={require('../img/t11.png')}*/}
                {/*    >*/}
                {/*    </Slider>*/}
                {/*    <TouchableOpacity onPress={()=>{*/}
                {/*        this.complete3(0);*/}
                {/*    }}>*/}
                {/*        <Image source={require("../../img/huanxinIM/beauty/icon_congzhi.png")}  style={{width: Display.w1(24),*/}
                {/*            height: Display.w1(24),*/}
                {/*            resizeMode:"contain"}}/>*/}
                {/*    </TouchableOpacity>*/}
                {/*</View>*/}
            </View>
        );
    }

    render() {
        return(
            <View>
                {
                    this.state.show ?
                        <Modal
                            animationType="slide"
                            position={"fixed"}
                            transparent={true}
                            hardwareAccelerated={true}
                            visible={this.state.show}
                            supportedOrientations={['portrait', 'landscape']}
                            onRequestClose={() => {
                                this.setState({show: false});
                            }}

                        >
                            <TouchableOpacity activeOpacity={1} onPress={()=>{this.setState({show:false})}} style={{flex:1}}></TouchableOpacity>
                            <View style={[{width:this.props.width,height:this.props.height,backgroundColor:"#00000090",borderTopLeftRadius:6,borderTopRightRadius:6}]}>
                                {this.skinCareContentView()}
                                <View style={[styles.line,styles.middle,{width:"100%",height:Display.w1(89),backgroundColor:"#1c1c1c90",borderTopLeftRadius:6,borderTopRightRadius:6}]}>
                                    <View style={[styles.line,{paddingBottom:Display.w1(20)}]}>
                                        <View style={[styles.centerView,{flex:1}]}>
                                            <TouchableOpacity onPress={()=>{
                                                this.mainSelPress(0);
                                            }} style={[styles.centerView,{width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(20),backgroundColor:this.state.mainSelected == 0 ? global_mainColor.mainColor : "#2a2a2a"}]}>
                                                <TextView style={{fontSize:12,color:"#ffffff"}}>光滑</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        <View style={[styles.centerView,{flex:1}]}>
                                            <TouchableOpacity onPress={()=>{
                                                this.mainSelPress(1);
                                            }} style={[styles.centerView,{width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(20),backgroundColor:this.state.mainSelected == 1 ? global_mainColor.mainColor : "#2a2a2a"}]}>
                                                <TextView style={{fontSize:12,color:"#ffffff"}}>自然</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        <View style={[styles.centerView,{flex:1}]}>
                                            <TouchableOpacity onPress={()=>{
                                                this.mainSelPress(2);
                                            }} style={[styles.centerView,{width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(20),backgroundColor:this.state.mainSelected == 2 ? global_mainColor.mainColor : "#2a2a2a"}]}>
                                                <TextView style={{fontSize:12,color:"#ffffff"}}>朦胧</TextView>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </Modal> : null
                }
            </View>
        )
    }
}
