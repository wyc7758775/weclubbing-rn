/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TextInput, Image, TouchableOpacity, Dimensions} from "react-native";

import styles from './core/styles';
import constant from "./core/constant";
import TextView from "./component/TextView";
import api from "./core/api";
import press from "./core/press";
import Username from "./Username";
import Display from "./core/Display";
import util from "./core/util";
import ImageCache from "./component/ImageCache";
//import AnalyticsUtil from "./AnalyticsUtil";
//import ImageCacheFast from "./component/ImageCacheFast";


class MerchantGuessListItem extends Component<{}> {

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
        width: Display.w1(343),
        height:Display.w1(104),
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

    //打开直播
    openLive = () => {
        if(this.props.data && this.props.data.userId && this.props.data.code){
            util.QueryEnterpriseLiveBroadcastList(this.props.data,0);
        }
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
                backgroundColor: "#f4f4f4"}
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
                    backgroundColor: "#f4f4f4"}]}>
                    <TextView style={[{fontSize:12,color:"#2E6DFF"}]}>top</TextView>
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
            <TouchableOpacity activeOpacity={1} onPress={press.onPressProps(this.props)} style={[styles.line,{
                marginTop:Display.w1(4),
                marginBottom:Display.w1(4),
                marginRight:Display.w1(16),
                marginLeft:Display.w1(16),
                width:Display.w1(343),
                height:Display.w1(104),
                paddingTop:Display.w1(16),
                paddingBottom:Display.w1(16),
                paddingLeft:Display.w1(10),
                paddingRight:Display.w1(10),
            }]}>
                <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(72)} height={Display.w1(72)} source ={bg} borderRadius={4}></ImageCache>
                <View style={[{marginLeft:Display.w1(8)}]}>
                    <TextView numberOfLines={1} style={[styles.fontTitle16,{marginTop:Display.w1(2),width:Display.w1(193)}]}>{name}</TextView>
                    <View style={{flex:1}}></View>
                    <View style={[styles.line,styles.paddingBottom4]}>
                        <View style={[styles.line,styles.middle]}>
                            <Image style={{tintColor:"#a0a0a0",width:Display.w1(11),height:Display.w1(11)}} source={require("./img/fire.png")}></Image>
                            <View style={{width:4}}></View>
                            <TextView style={[styles.fontNomal12]}>{hot}</TextView>
                        </View>
                        <View style={{width:Display.w1(10)}}></View>
                        <View style={[styles.line,styles.middle]}>
                            <Image style={{tintColor:"#a0a0a0",width:Display.w1(11),height:Display.w1(11)}} source={require("./img/home/locationIcon.png")}></Image>
                            <View style={{width:4}}></View>
                            <TextView style={[styles.fontNomal12]}>{dis}</TextView>
                        </View>
                    </View>
                    <View style={[styles.line,styles.middle,{flex:1,marginTop:Display.w1(4)}]}>
                        <TextView style={[styles.fontNomal12]}>{rank}</TextView>
                        <TextView style={[styles.fontNomal12,{marginLeft:5}]}>{rankTag}</TextView>
                        <View style={{flex:1}}></View>
                        {
                            chatroomId ?
                                <TouchableOpacity onPress={this.openLive} style={[{padding:Display.w1(6)}]}>
                                    <View style={[styles.line,styles.centerView,{borderRadius:4,paddingRight:Display.w1(9),paddingLeft:Display.w1(9),height:Display.w1(16)}]}>
                                        <Image source={require("./img/huanxinIM/card_icon_live.png")} style={{tintColor:global_mainColor.mainColor,resizeMode:"contain",width:Display.w1(13),height:Display.w1(13)}}></Image>
                                        <TextView style={[styles.fontBlue12,{marginLeft:4}]}>直播中...</TextView>
                                    </View>
                                </TouchableOpacity>:null
                        }
                    </View>
                </View>

                {
                    top ?
                        <View style={[styles.absolute,styles.line,{top:0,right:0}]}>
                            {
                                tags && tags.length > 0 && tags.length< 5 ?
                                    <View style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,marginRight:Display.w1(6),borderBottomRightRadius:6,borderBottomLeftRadius:6,width:Display.w1(56),height:Display.w1(17)}]}>
                                        <TextView style={[styles.fontWhite10]}>{tags}</TextView>
                                    </View>:
                                    <View style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,marginRight:Display.w1(6),borderBottomRightRadius:6,borderBottomLeftRadius:6,paddingLeft:6,paddingRight:6,height:Display.w1(17)}]}>
                                        <TextView style={[styles.fontWhite10]}>{tags}</TextView>
                                    </View>
                            }

                            {top}
                        </View>:
                        <View style={[styles.absolute,{top:0,right:Display.w1(12)}]}>
                            {
                                tags && tags.length > 0 && tags.length< 5 ?
                                    <View style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,borderBottomRightRadius:6,borderBottomLeftRadius:6,width:Display.w1(56),height:Display.w1(17)}]}>
                                        <TextView style={[styles.fontWhite10]}>{tags}</TextView>
                                    </View>:
                                    <View style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,borderBottomRightRadius:6,borderBottomLeftRadius:6,paddingLeft:6,paddingRight:6,height:Display.w1(17)}]}>
                                        <TextView style={[styles.fontWhite10]}>{tags}</TextView>
                                    </View>
                            }
                        </View>
                }

            </TouchableOpacity>
        );
    }
}
export default MerchantGuessListItem;
