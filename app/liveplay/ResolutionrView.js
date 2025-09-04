/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Dimensions,
    Easing,
    Animated,
    BackHandler,
    RefreshControl,
    FlatList,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Modal, Platform
} from "react-native";

import styles from "../core/styles";
import Display from '../core/Display';
import constant from "../core/constant";
import api from "../core/api";
import TextView from "../component/TextView";
import NomalEmpty from "../empty/NomalEmpty";
import FolderTopViewItem from "./FolderTopViewItem";
import Orientation from 'react-native-orientation';
import press
    from "../core/press";
/**
 * 分辨率弹窗
 */
class ResolutionrView extends PureComponent<{}> {
    constructor(props) {
        super(props);

        this.state = {
            bShowAnimated:false,
            selectIndex:this.props.resolutionType,
            isSelect:false,
        };
    }

    static defaultProps = {
        winWidth: api.d.WWIDTH,
        winHeight: api.d.WHEIGHT,
        selectOnPress: null,
        curOrt:'PORTRAIT',
        pageType:'play',
        resolutionType:3,

    };

    props : {
        winWidth: PropTypes.number,
        winHeight: PropTypes.number,
        selectOnPress: any,
        curOrt:PropTypes.string,
        pageType:PropTypes.string,
        resolutionType: PropTypes.number,
    };


    componentDidUpdate(){
    }

    componentDidMount() {

    }

    componentWillUnmount(){

    }

    render() {

        let winWidth = this.props.winWidth;
        return (
            <View style={[{width:winWidth,backgroundColor:'#000000', height:Display.w1(this.props.pageType == 'play' ? 120 : 180)}]}>
                {
                    this.props.pageType == 'play' ?
                        <View>
                            <TouchableOpacity style={[styles.line,styles.middle,{width:winWidth, height:Display.w1(60),padding:Display.w1(16)}]} onPress={()=>{
                                this.setState({selectIndex:1})
                                this.props.selectOnPress(1);
                            }}>
                                <Image style={{width:Display.w1(24),height:Display.w1(24),borderRadius:5,tintColor:this.state.selectIndex == 1 ? global_mainColor.mainColor : '#ffffff'}} source={require("../img/huanxinIM/icon_ordinary_24white.png")}/>
                                <TextView style={[styles.fontTitle12,{color:this.state.selectIndex == 1 ? global_mainColor.mainColor : '#ffffff',marginLeft:Display.w1(16)}]}>默认线路</TextView>
                                <View style={styles.flex}/>
                                {
                                    this.state.selectIndex == 1 ?
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/selector.png")}/>
                                        :
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/radio_default.png")}/>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.line,styles.middle,{width:winWidth, height:Display.w1(60),padding:Display.w1(16)}]} onPress={()=>{
                                this.setState({selectIndex:2});
                                this.props.selectOnPress(2);
                            }}>
                                <Image style={{width:Display.w1(24),height:Display.w1(24),borderRadius:5,tintColor:this.state.selectIndex == 2 ? global_mainColor.mainColor : '#ffffff'}} source={require("../img/huanxinIM/icon_fluency_24white.png")}/>
                                <TextView style={[styles.fontTitle12,{color:this.state.selectIndex == 2 ? global_mainColor.mainColor : '#ffffff',marginLeft:Display.w1(16)}]}>流畅线路</TextView>
                                <View style={styles.flex}/>
                                {
                                    this.state.selectIndex == 2 ?
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/selector.png")}/>
                                        :
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/radio_default.png")}/>
                                }
                            </TouchableOpacity>
                        </View>
                        :
                        <View>
                            <TouchableOpacity style={[styles.line,styles.middle,{width:winWidth, height:Display.w1(60),padding:Display.w1(16)}]} onPress={()=>{
                                this.setState({selectIndex:1})
                                this.props.selectOnPress(1);
                            }}>
                                <Image style={{width:Display.w1(24),height:Display.w1(24),borderRadius:5,tintColor:this.state.selectIndex == 1 ? global_mainColor.mainColor : '#ffffff'}} source={require("../img/huanxinIM/icon_480_24blue.png")}/>
                                <TextView style={[styles.fontTitle12,{color:this.state.selectIndex == 1 ? global_mainColor.mainColor : '#ffffff',marginLeft:Display.w1(16)}]}>标清360P</TextView>
                                <View style={styles.flex}/>
                                {
                                    this.state.selectIndex == 1 ?
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/selector.png")}/>
                                        :
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/radio_default.png")}/>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.line,styles.middle,{width:winWidth, height:Display.w1(60),padding:Display.w1(16)}]} onPress={()=>{
                                this.setState({selectIndex:2});
                                this.props.selectOnPress(2);
                            }}>
                                <Image style={{width:Display.w1(24),height:Display.w1(24),borderRadius:5,tintColor:this.state.selectIndex == 2 ? global_mainColor.mainColor : '#ffffff'}} source={require("../img/huanxinIM/icon_720_24blue.png")}/>
                                <TextView style={[styles.fontTitle12,{color:this.state.selectIndex == 2 ? global_mainColor.mainColor : '#ffffff',marginLeft:Display.w1(16)}]}>{'高清720P'}</TextView>
                                <View style={styles.flex}/>
                                {
                                    this.state.selectIndex == 2 ?
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/selector.png")}/>
                                        :
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/radio_default.png")}/>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.line,styles.middle,{width:winWidth, height:Display.w1(60),padding:Display.w1(16)}]} onPress={()=>{
                                this.setState({selectIndex:3});
                                this.props.selectOnPress(3);
                            }}>
                                <Image style={{width:Display.w1(24),height:Display.w1(24),borderRadius:5,tintColor:this.state.selectIndex == 3 ? global_mainColor.mainColor : '#ffffff'}} source={require("../img/huanxinIM/icon_1280_24blue.png")}/>
                                <TextView style={[styles.fontTitle12,{color:this.state.selectIndex == 3 ? global_mainColor.mainColor : '#ffffff',marginLeft:Display.w1(16)}]}>{'超清1280P'}</TextView>
                                <View style={styles.flex}/>
                                {
                                    this.state.selectIndex == 3 ?
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/selector.png")}/>
                                        :
                                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/radio_default.png")}/>
                                }
                            </TouchableOpacity>
                        </View>
                }
            </View>
        );
    }
}

export default ResolutionrView;
