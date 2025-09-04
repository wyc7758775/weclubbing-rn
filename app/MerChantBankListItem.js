/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import LinearGradient from 'react-native-linear-gradient';

import styles from './core/styles';
import TextView from "./component/TextView";
import api from "./core/api";
import press from "./core/press";
import Username from "./Username";
import Display from "./core/Display";
import util from "./core/util";
import ImageCache from "./component/ImageCache";

class MerChantBankListItem extends PureComponent<{}> {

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
        rankIndex:0,
        width: Display.w1(343),
        height:Display.w1(104),
        rankType:"country",
        thumbnailRatio:1,
    }

    props : {
        data:any,
        onPress:PropTypes.func,
        rankIndex:PropTypes.num,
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

    renderRankIndexView = () => {
        if (this.props.rankIndex == 0) {
            return <View/>;
        }

        let RankView = null;
        if (this.props.rankIndex == 1) {
            RankView = <Image style={{width:Display.w1(38), height:Display.w1(16), resizeMode:'contain'}} source={require('./img/mainhome/rank_top_first.png')}/>;
        }else if (this.props.rankIndex == 2) {
            RankView = <Image style={{width:Display.w1(38), height:Display.w1(16), resizeMode:'contain'}} source={require('./img/mainhome/rank_top_second.png')}/>;
        }else if (this.props.rankIndex == 3) {
            RankView = <Image style={{width:Display.w1(38), height:Display.w1(16), resizeMode:'contain'}} source={require('./img/mainhome/rank_top_third.png')}/>;
        }else {
            let text = this.props.rankIndex < 10 ? '0': '';
            text += this.props.rankIndex
            RankView = <View style={{borderTopLeftRadius:8, borderBottomRightRadius:12, paddingHorizontal:Display.w1(6), backgroundColor:global_mainColor.mainColor}}
            >
                <TextView style={{fontSize:11, color:'#fff'}}>{text}</TextView>
            </View>
        }

        return (
            <View style={[styles.absolute, {top:0, left:0}]}>
                {RankView}
            </View>
        );
    }

    render() {
        var name =this.props.data ? Username.merchantName(this.props.data):"企业名字";
        if(name){
            name = name.replace(/[\r\n]/g,"");
        }
        var tags = "";
        if(this.props.data && this.props.data.tagName){
            tags = this.props.data.tagName;
        }
        var hot = this.props.data ? util.numChangeAuto(this.props.data.hot):"";
        var headimg = this.props.data && this.props.data.headimg ? api.toSource(this.props.data.headimg):"";

        //merchantList接口有该字段
        var chatroomId = null;
        if(this.props.data && this.props.data.chatroomId){
            chatroomId = this.props.data.chatroomId;
        }

        //是否在直播，1：直播，0不直播 recordingUrl：录播地址
        let isLive = null;
        if(this.props.data && this.props.data.isLive){
            isLive = this.props.data.isLive;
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


        var dis = this.props.data.lng ? util.distance(this.props.data.lng,this.props.data.lat,api.d.lng,api.d.lat):"";
        if(this.props.data && this.props.data.distance){
            if(this.props.data.distance<1000){
                dis = this.props.data.distance.toFixed(2)+"m";
            }else{
                dis = (this.props.data.distance/1000).toFixed(2)+"km";
            }

        }

        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPressProps(this.props)} style={[styles.editLine,{
                marginRight:Display.w1(16),
                marginLeft:Display.w1(16),
                width:Display.w1(343),
                height:Display.w1(104),
                paddingTop:Display.w1(16),
                paddingBottom:Display.w1(16),
                paddingHorizontal:Display.w1(12),
                paddingRight:Display.w1(10),
                borderRadius:8,
                backgroundColor:"#ffffff"
            }]}>
                <View>
                    <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(72)} height={Display.w1(72)} source ={headimg} borderRadius={8}></ImageCache>
                    {this.renderRankIndexView()}
                </View>
                <View style={[{marginLeft:Display.w1(8)}]}>
                    <View style={styles.editLine}>
                        <TextView style={{fontSize:14, color:"#323232", fontWeight:'500', maxWidth:Display.w1(168)}} numberOfLines={1}>{name}</TextView>
                        <LinearGradient colors={["#5ABDFF", global_mainColor.mainColor]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                        style={[styles.centerView, {borderRadius:4, paddingHorizontal:Display.w1(6), paddingVertical:1, marginLeft:Display.w1(8)}]}
                        >
                            <TextView style={{fontSize:9, color:"#ffffff"}}>{tags}</TextView>
                        </LinearGradient>
                    </View>
                    <View style={{flex:1}}/>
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
                            chatroomId || isLive ?
                                <TouchableOpacity onPress={this.openLive} style={[{padding:Display.w1(6)}]}>
                                    <View style={[styles.line,styles.centerView,{borderRadius:4,paddingRight:Display.w1(9),paddingLeft:Display.w1(9),height:Display.w1(16)}]}>
                                        <Image source={require("./img/huanxinIM/card_icon_live.png")} style={{tintColor:global_mainColor.mainColor,resizeMode:"contain",width:Display.w1(13),height:Display.w1(13)}}></Image>
                                        <TextView style={{marginLeft:4, fontSize:11,color:global_mainColor.mainColor}}>直播中</TextView>
                                    </View>
                                </TouchableOpacity>:null
                        }
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}
export default MerChantBankListItem;
