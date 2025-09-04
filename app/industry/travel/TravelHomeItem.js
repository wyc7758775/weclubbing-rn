/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TextInput, Image, TouchableOpacity, Dimensions} from "react-native";

import styles from '../../core/styles';
import TextView from "../../component/TextView";
import api from "../../core/api";
import press from "../../core/press";
import Username from "../../Username";
import Display from "../../core/Display";
import util from "../../core/util";
import ImageCache from "../../component/ImageCache";

class TravelHomeItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            tags:[],
            rank:null,
            tagRank:null,
        }
    }


    static defaultProps = {
        data:null,
        onPress:null,
        margin:0,
        index:0,
        width: Dimensions.get('window').width - 2*Display.w(40),
        height:(Dimensions.get('window').width - 2*Display.w(40))*0.5,
        rankType:"country",
        thumbnailRatio:1,
    }

    props : {
        data:any,
        onPress:PropTypes.func,
        margin:PropTypes.num,
        index:PropTypes.num,
        width:PropTypes.num,
        height:PropTypes.num,
        rankType:PropTypes.string,
        thumbnailRatio:PropTypes.num,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    render() {
        var name =this.props.data ? Username.merchantName(this.props.data):"企业名字";
        if(name){
            name = name.replace(/[\r\n]/g,"");
        }
        var tags = "";
        var hot = this.props.data ? util.numChangeAuto(this.props.data.hot):"";
        var bg = this.props.data ? api.toSource(this.props.data.bgUrls? this.props.data.bgUrls[0]:
            "http://weclubbing.oss-cn-shenzhen.aliyuncs.com/upload/user/bgUrl/2019/02/01/16/03/50/117_Wz2yYM.jpg"):"";

        var dis = this.props.data.lng ? util.distance(this.props.data.lng,this.props.data.lat,api.d.lng,api.d.lat):"";
        if(this.props.data && this.props.data.distance){
            if(this.props.data.distance<1000){
                dis = this.props.data.distance.toFixed(2)+"m";
            }else{
                dis = (this.props.data.distance/1000).toFixed(2)+"km";
            }

        }

        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPressProps(this.props)} style={{marginLeft:this.props.margin,width:Display.w1(167),height:Display.w1(169)}}>
                <View style={[{borderRadius:6}]}>
                    <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(167)} height={Display.w1(100)} source ={bg} borderRadius={6}></ImageCache>
                </View>
                <View style={[styles.centerView,{marginTop:Display.w1(-10),height:Display.w1(70),backgroundColor:"#ffffff",borderBottomRightRadius:6,borderBottomLeftRadius:6}]}>
                    <View style={[{width:Display.w1(152),marginTop:Display.w1(2)}]}>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle14]}>{name}</TextView>
                        <View style={[styles.line,styles.paddingBottom4,{marginTop:Display.w1(4)}]}>
                            <View style={[styles.line,styles.middle]}>
                                <Image style={{tintColor:"#a0a0a0",width:10,height:10}} source={require("../../img/fire.png")}></Image>
                                <View style={{width:4}}></View>
                                <TextView style={[styles.fontNomal12]}>{hot}</TextView>
                            </View>
                            <View style={{width:Display.w1(10)}}></View>
                            <View style={[styles.line,styles.middle]}>
                                <Image style={{tintColor:"#a0a0a0",width:10,height:10}} source={require("../../img/home/locationIcon.png")}></Image>
                                <View style={{width:4}}></View>
                                <TextView style={[styles.fontNomal12]}>{dis}</TextView>
                            </View>
                        </View>
                        <TextView style={[styles.fontBlue12]}>{tags}</TextView>
                    </View>
                </View>

            </TouchableOpacity>
        );
    }
}
export default TravelHomeItem;