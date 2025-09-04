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

class FurnitureHomeItem extends Component<{}> {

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
        var tagsWidth = 60;
        if(this.props.data && this.props.data.tagName){
            tags = this.props.data.tagName;
            if(tagsWidth <tags.length*15){
                tagsWidth = tags.length*15;
            }
        }
        var hot = this.props.data ? util.numChangeAuto(this.props.data.hot):"";
        var bg = this.props.data && this.props.data.bgUrls && this.props.data.bgUrls.length>0 ? api.toSource(this.props.data.bgUrls[0]):"";
        var num = this.props.index;
        var top = null;
        var bank = null;
        var chatroomId = null;
        if(this.props.data && this.props.data.chatroomId){
            chatroomId = this.props.data.chatroomId;
        }

        var rank = "本地排名";
        if(this.props.rankType == "local"){
            rank = this.props.data ? "本地排名" + this.props.data.hotRankLocal: "本地排名";
        }else if(this.props.rankType == "province"){
            rank = this.props.data ? "本省排名" + this.props.data.hotRankProvince: "本省排名";
        }else{
            rank = this.props.data ? "全国排名" + this.props.data.hotRankCountry: "全国排名";
        }
        var rankTag = "本地行业排名";
        if(this.props.rankType == "local"){
            rankTag =this.props.data ?"本地行业排名" + this.props.data.tagRankLocal:"本地行业排名";
        }else if(this.props.rankType == "province"){
            rankTag = this.props.data ?"本省行业排名" + this.props.data.tagRankProvince:"本省行业排名";
        }else{
            rankTag = this.props.data ? "全国行业排名" + this.props.data.tagRankCountry:"全国行业排名";
        }


        if(num != 0){
            top = num < 4 ? <View style={{
                width: Display.w1(45),
                height: Display.w1(30),
                borderTopLeftRadius: 2,
                borderTopRightRadius: 8,
                borderBottomLeftRadius: 2,
                borderBottomRightRadius: 2,
                backgroundColor: "#ffffff"}
            }>
                <View style={[styles.middle,styles.center,{
                    width: Display.w1(45),
                    height: Display.w1(16),
                    borderTopLeftRadius: 2,
                    borderTopRightRadius: 8,
                    borderBottomLeftRadius: 0,
                    borderBottomRightRadius: 0,
                    backgroundColor: global_mainColor.mainColor}]}>
                    <TextView style={[styles.fontWhite14]}>{"0"+num}</TextView>
                </View>
                <View style={[styles.middle,styles.center,{
                    width: Display.w1(45),
                    height: Display.w1(14),
                    borderBottomLeftRadius: 2,
                    borderBottomRightRadius: 2,
                    backgroundColor: "#ffffff"}]}>
                    <TextView style={[{fontSize:12,color:global_mainColor.mainColor}]}>top</TextView>
                </View>
            </View>:<View style={[styles.middle,styles.center,{
                height: Display.w1(16),
                borderTopLeftRadius: 2,
                borderTopRightRadius: 8,
                borderBottomLeftRadius: 2,
                borderBottomRightRadius: 2,
                backgroundColor: global_mainColor.mainColor,
                paddingRight:6,
                paddingLeft:6,
            }]}>
                <TextView style={[{fontSize:12,color:"#ffffff"}]}>{num<10? "0"+num:num}</TextView>
            </View>
        }else{
            bank =
                <View style={[styles.absolute, styles.line, styles.centerView, {paddingLeft:5, paddingRight:5, top:Display.w1(10), right:Display.w1(10), height:Display.w1(20), backgroundColor: global_mainColor.mainColor, borderRadius: 15}]}>
                    <TextView style={{color: "#ffffff", fontSize:10, marginLeft:5}}>{rank}</TextView>
                    <TextView style={{color: "#ffffff", fontSize:10, marginLeft:5}}>{rankTag}</TextView>
                </View>
        }
        var dis = this.props.data.lng ? util.distance(this.props.data.lng,this.props.data.lat,api.d.lng,api.d.lat):"";
        if(this.props.data && this.props.data.distance){
            if(this.props.data.distance<1000){
                dis = this.props.data.distance.toFixed(2)+"m";
            }else{
                dis = (this.props.data.distance/1000).toFixed(2)+"km";
            }

        }

        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPressProps(this.props)} style={{borderRadius:6,marginLeft:Display.w1(16),marginTop:Display.w1(8),width:Display.w1(343),height:Display.w1(140)}}>
                <View style={[styles.absolute,{borderRadius:6}]}>
                    <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(343)} height={Display.w1(140)} source ={bg} borderRadius={6}></ImageCache>
                </View>
                <View style={{flex:1}}></View>
                <View style={[{height:Display.w1(60),backgroundColor:"#ffffff",borderRadius:6}]}>
                    <View style={[styles.absolute,{bottom:Display.w1(8),width:Display.w1(343),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                        <View style={[styles.line,styles.paddingBottom4,{marginTop:Display.w1(6)}]}>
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
                            <View style={{flex:1}}></View>
                            <TextView style={[styles.fontNomal12]}>{tags}</TextView>
                        </View>
                    </View>
                </View>

                <View style={[styles.absolute,styles.line,{top:Display.w1(60),left:Display.w1(16)}]}>
                    <ImageCache resizeMode={"cover"} quality={80} width={Display.w1(44)} height={Display.w1(44)} source ={bg} borderRadius={6}></ImageCache>
                    <View style={{marginLeft:Display.w1(8),height:Display.w1(44)}}>
                        <View style={[styles.line,styles.middle,{height:Display.w1(22)}]}>
                            <TextView style={[styles.fontWhiteTitle14]}>{name}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,{height:Display.w1(22)}]}>
                            <View style={[styles.line]}>
                                <TextView style={[styles.fontNomal12]}>{rank}</TextView>
                                <TextView style={[styles.fontNomal12,{marginLeft:5}]}>{rankTag}</TextView>
                            </View>
                        </View>
                    </View>
                </View>
                {
                    top ?
                        <View style={[styles.absolute,styles.line,{top:0,right:0}]}>
                            {
                                chatroomId ?
                                    <TouchableOpacity style={[{padding:Display.w1(6)}]}>
                                        <View style={[styles.line,styles.centerView,{borderRadius:4,paddingTop:Display.w1(4),paddingBottom:Display.w1(4),paddingRight:Display.w1(9),paddingLeft:Display.w1(9),backgroundColor:"#00000066",height:Display.w1(22)}]}>
                                            <Image source={require("../../img/icon/home_live_gift.gif")} style={{resizeMode:"contain",width:Display.w1(15),height:Display.w1(15)}}></Image>
                                            <TextView style={[styles.fontWhiteMin14,{marginLeft:4}]}>正在直播中</TextView>
                                        </View>
                                    </TouchableOpacity>:null
                            }
                            {top}
                        </View>:
                        <View style={[styles.absolute,{top:0,right:0}]}>
                            {
                                chatroomId ?
                                    <TouchableOpacity onPress={press.onLogin(this.openLive)} style={[{padding:Display.w1(6)}]}>
                                        <View style={[styles.line,styles.centerView,{borderRadius:4,paddingTop:Display.w1(4),paddingBottom:Display.w1(4),paddingRight:Display.w1(9),paddingLeft:Display.w1(9),backgroundColor:"#00000066",height:Display.w1(22)}]}>
                                            <Image source={require("../../img/icon/home_live_gift.gif")} style={{resizeMode:"contain",width:Display.w1(15),height:Display.w1(15)}}></Image>
                                            <TextView style={[styles.fontWhiteMin14,{marginLeft:4}]}>正在直播中</TextView>
                                        </View>
                                    </TouchableOpacity>:null
                            }
                        </View>
                }

            </TouchableOpacity>
        );
    }
}
export default FurnitureHomeItem;