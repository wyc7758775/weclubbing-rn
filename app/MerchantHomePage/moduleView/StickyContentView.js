import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity, Clipboard, FlatList
} from "react-native";

import LinearGradient from "react-native-linear-gradient";

import styles from "../../core/styles";
import Display from "../../core/Display";
import press from "../../core/press";
import util from "../../core/util";
import api from "../../core/api";

import TextView from "../../component/TextView";
import ArrowUp from "../../component/ArrowUp";
import ArrowDown from "../../component/ArrowDown";

import PartnerCountItem from "../PartnerCountItem";
import Toast from "react-native-root-toast";
import NavView from "../../core/NavView";

class StickyContentView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            showIntro:false,
            categoryCode:null,
            newsTypeIndex:0,
        }
    }

    static defaultProps = {
        data: null,
        onLayoutStickyHeightFunc: null,
        newsTypeArr: [],
        eventTypeList: [],
        role:null,
        merchantStatus:null,
        merchantCode:null,
        tabKey:null,
        onPressEventType:null,
        onPressNewsType:null,
        onPressAllEventType:null,
    };

    props: {
        data: PropTypes.func,
        onLayoutStickyHeightFunc: PropTypes.func,
        newsTypeArr: PropTypes.array,
        eventTypeList: PropTypes.array,
        role: PropTypes.string,
        merchantStatus: any,
        merchantCode: PropTypes.string,
        tabKey: PropTypes.string,
        onPressEventType: PropTypes.func,
        onPressNewsType: PropTypes.func,
        onPressAllEventType: PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    copyStr =(str)=>{
        if(str){
            Clipboard.setString(str);
            Toast.show('已复制！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    _stickyLayout = e => {
        this.props.onLayoutStickyHeightFunc && this.props.onLayoutStickyHeightFunc(e);
    }

    changeNewsType = (index) =>{
        this.setState({newsTypeIndex:index}, ()=>{
            if (this.tagTopList) {
                var params = {};
                params.animated = true;
                params.index = index;
                params.viewPosition = 0;
                this.tagTopList.scrollToIndex(params);
            }
            if (index == 0) {
                this.props.onPressNewsType && this.props.onPressNewsType(null);
            }else if (this.props.newsTypeArr[index - 1]) {
                let selectNewsType = this.props.newsTypeArr[index - 1].type;
                this.props.onPressNewsType && this.props.onPressNewsType(selectNewsType);
            }
        });
    }

    changeEventType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            var index = 0;
            for (var i = 0; i < this.props.eventTypeList.length; i++) {
                if (code == this.props.eventTypeList[i].code) {
                    index = i + 1;
                    break;
                }
            }
            if (this.categoryScrollView) {
                try {
                    var params = {};
                    params.animated = true;
                    params.index = index;
                    params.viewPosition = 0;
                    this.categoryScrollView.scrollToIndex(params);
                }catch (e) {

                }
            }
            this.props.onPressEventType && this.props.onPressEventType(code);
        });
    }

    openAllEventTypes = () => {
        this.props.onPressAllEventType && this.props.onPressAllEventType();
    }

    renderEventTypeItem = (data) =>{
        var item = data.item;
        if (item.code == null) {
            var bAllSelect = this.state.categoryCode === null;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    backgroundColor:bAllSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, null)}>
                    <TextView style={{fontSize:12, color: bAllSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>全部商品</TextView>
                </TouchableOpacity>
            );
        }else {
            let bSelect = this.state.categoryCode == item.code;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, item.code)}>
                    <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
                </TouchableOpacity>
            );
        }
    }

    renderEventTypeScrollView = () => {
        var arr = [];
        arr.push({name:'全部商品', code:null});

        for (var i = 0; i < this.props.eventTypeList.length; i++) {
            let item = this.props.eventTypeList[i];
            arr.push(item)
        }

        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight:Display.w1(36)}}
                      renderItem={this.renderEventTypeItem}
                      keyExtractor={ (item, index)=>{
                          return "index"+index + 'code' + item.code;
                      } }
                      data={arr}
                      ref={(ref)=>{
                          if (ref) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    renderNewsTypeItem=(data)=>{
        if (data) {
            var item = data.item;
            let bSelect = data.index == this.state.newsTypeIndex;
            let index = data.index;
            return <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
            }]} onPress={press.onPress(this.changeNewsType, index)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.typeName}</TextView>
            </TouchableOpacity>
        }
    }

    renderNewsTypeScrollView = () => {
        var arr = [];
        arr.push({type:null, typeName:'全部'});

        for (var i = 0; i < this.props.newsTypeArr.length; i++) {
            let item = this.props.newsTypeArr[i];
            arr.push(item)
        }

        return (
            <FlatList
                ref={scrollView => this.tagTopList = scrollView}
                renderItem={this.renderNewsTypeItem}
                keyExtractor={ (item, index)=>{
                    return "index" + item.id;
                } }
                data={arr}
                scrollEventThrottle={50}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
            />
        );
    }

    renderEventView = () => {
        return (
            <React.Fragment>
                <View onLayout={this._stickyLayout}/>
                {
                    this.props.eventTypeList.length > 0 ?
                        <View style={[styles.editLine, {paddingHorizontal:Display.w1(12), height:Display.w1(45), backgroundColor:global_mainColor.backgroundColor}]}>
                            {this.renderEventTypeScrollView()}
                            <TouchableOpacity style={[styles.absolute, styles.editLine, {right:0, height:'100%'}]} activeOpacity={1}
                                              onPress={press.onPress(this.openAllEventTypes)}
                            >
                                <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                                style={[styles.bottom, styles.center, {height:'100%', width:Display.w1(56), marginRight:Display.w1(12)}]}
                                >
                                    <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../../img/icon/allType.png')}/>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                        :null
                }
            </React.Fragment>
        );
    }

    renderNewsView = () => {
        ///距离
        var strDistanceArr = [];
        var addrArr = [];
        if(this.props.data.addr){
            addrArr = util.emojiStringArrayFrom(this.props.data.addr);
            for (var i = 0; i < addrArr.length; i++) {
                strDistanceArr.push(<TextView trim={false} key={'a'+i} style={{fontSize:12, color:"#323232"}}>{addrArr[i]}</TextView>);
            }
        }

        var intro = "暂无简介";
        if(this.props.data.intro){
            intro = this.props.data.intro;
        }

        var introArr = util.emojiStringArrayFrom(intro);
        if (introArr.length > 50) {
            if(!this.state.showIntro){
                intro = introArr.slice(0, 50).join('');
                intro = intro + '...';
            }
        }

        var isMineStore = false;
        if (api.d.user &&  this.props.data.userId == api.d.user.id) {
            isMineStore = true;
        }

        var bShowClertApply = false;
        //非自己的店，没申请过，非公共事务
        if (!isMineStore && this.props.data.tagCode && this.props.role == -1) {
            var isOffice = util.IsOfficeMerchant(this.props.data.tagCode);
            if (!isOffice) {
                bShowClertApply = true;
            }
        }

        var is365Store = util.checkIs365Store(this.props.data);

        return (
            <React.Fragment>
                <View style={{backgroundColor:global_mainColor.backgroundColor}} onLayout={this._stickyLayout}>
                    {/*信息框*/}
                    <View style={{backgroundColor:'#fff', borderRadius:12, paddingLeft:Display.w1(12), paddingRight:Display.w1(12), marginTop:Display.w1(16), marginLeft:Display.w1(16), width:Display.w1(343)}}>
                        <View style={[styles.line, styles.middle, {height:Display.w1(68)}]}>
                            <TouchableOpacity style={[styles.line]} onPress={press.onPress( ()=>{ this.openView('LocationFullScreen',{location:{lng:this.props.data.lng, lat:this.props.data.lat, addr:this.props.data.addr, name:this.props.data.name}}); } )}
                                              onLongPress={()=>{this.copyStr(this.props.data.addr)}}
                            >
                                <Image source={require("../../img/icon/location.png")}  style={{tintColor:"#c1c5cb",marginTop:Display.w1(4),width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}}/>
                                <TextView trim={false} style={{fontSize:12, color:"#37424D", width:Display.w1(238)}} numberOfLines={2}>{this.props.data.addr}</TextView>
                                <View style={{width:1, backgroundColor:"#eeeeee",height:Display.w1(16), marginLeft:Display.w1(16)}}/>
                                <TextView style={{fontSize:12, color:"#A0A0A0", marginLeft:Display.w1(15)}}>导航</TextView>
                            </TouchableOpacity>
                        </View>
                        <View style={{backgroundColor:"#eeeeee",height:0.5,width:Display.w1(319)}}/>
                        <View style={[styles.center, {minHeight:Display.w1(69), paddingVertical:Display.w1(16), width:'100%'}]}>
                            <View style={[styles.line, {width:'100%'}]}>
                                <Image source={require("../../img/icon/notice.png")}  style={{width:Display.w1(15), height:Display.w1(16), marginRight:Display.w1(8)}}/>
                                {
                                    introArr.length > 50 ?
                                        <TouchableOpacity style={[styles.editLine, styles.flex]}
                                                          onLongPress={() => {
                                                              this.copyStr(this.props.data.intro)
                                                          }}
                                                          onPress={() => {
                                                              this.setState({showIntro: !this.state.showIntro})
                                                          }}
                                        >
                                            <TextView style={{
                                                fontSize: 12,
                                                color: "#323232",
                                                width: Display.w1(240)
                                            }}>{intro}</TextView>
                                            <View style={styles.flex}/>
                                            {
                                                this.state.showIntro ?
                                                    <ArrowUp width={Display.w1(10)} height={Display.w1(6)}
                                                             stroke={'#D8D8D8'}/>
                                                    : <ArrowDown width={Display.w1(10)} height={Display.w1(6)}
                                                                 stroke={'#D8D8D8'}/>
                                            }
                                            <View style={{width: Display.w1(15)}}/>
                                        </TouchableOpacity>
                                        :
                                        <TextView onPressLong={() => {
                                            this.copyStr(this.props.data.intro)
                                        }} style={{
                                            fontSize: 12,
                                            color: "#323232",
                                            width: Display.w1(240)
                                        }}>{intro}</TextView>
                                }
                            </View>
                        </View>
                    </View>
                    {/*旗下精英*/}
                    {
                        !is365Store ?
                            <PartnerCountItem isPartner={this.props.role} data={this.props.data}/>:null
                    }

                    {/*申请成为合伙人*/}
                    {
                        !is365Store &&  bShowClertApply ?
                            <TouchableOpacity onPress={()=>{
                                this.openView("MerchantClertApply",{data:this.props.data});
                            }} style={[styles.line,styles.middle, {width:Display.w1(343),height:Display.w1(36),backgroundColor:"#E4F2FF",borderRadius:8,marginTop:Display.w1(12),marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                                <Image source={require("../../img/merchant/clerkApply.png")} style ={{marginLeft:Display.w1(10),width:Display.w1(16),height:Display.w1(16)}}/>
                                <TextView style={{marginLeft:Display.w1(8),fontSize:12,color:global_mainColor.mainColor}}>申请成为合伙人</TextView>
                                <View style={{flex:1}}></View>
                                <Image source={require("../../img/merchant/icon_forward.png")} style ={{marginRight:Display.w1(10),width:Display.w1(14),height:Display.w1(14)}}/>
                            </TouchableOpacity>:null
                    }
                    {/*货源*/}
                    {
                        this.props.merchantStatus && this.props.merchantStatus.product && this.props.merchantStatus.productCount ?
                            <TouchableOpacity onPress={() => { this.openView('MerchantProductSourcePage', {merchantCode:this.props.merchantCode}) }}
                                              style={[styles.editLine, {
                                                  width: Display.w1(343),
                                                  height: Display.w1(60),
                                                  backgroundColor: "#fff",
                                                  borderRadius: 8,
                                                  marginTop: Display.w1(12),
                                                  marginLeft: Display.w1(16),
                                                  paddingHorizontal: Display.w1(12)
                                              }]}>
                                <View>
                                    <Image source={require("../../img/merchant/channelProduct.png")} style={{height: Display.w1(16), resizeMode:'contain'}}/>
                                    <TextView style={{fontSize: 12, color: "#37424D", marginTop:Display.w1(5)}}>{this.props.merchantStatus.productCount}款货源等待代理</TextView>
                                </View>
                                <View style={{flex: 1}}></View>
                                <TextView style={{fontSize: 12, color: "#A0A0A0"}}>查看货源</TextView>
                            </TouchableOpacity> : null
                    }
                    {
                        !is365Store ?
                        <TouchableOpacity onPress={() => { this.openView('MerchantNewsList', {merchantCode:this.props.merchantCode}) }}
                        style={[styles.editLine, {
                        width: Display.w1(343),
                        height: Display.w1(60),
                        backgroundColor: "#fff",
                        borderRadius: 8,
                        marginTop: Display.w1(12),
                        marginLeft: Display.w1(16),
                        paddingHorizontal: Display.w1(12)
                    }]}>
                        <View>
                        <TextView style={styles.fontBlueMin14}>合伙人动态</TextView>
                        <TextView style={{fontSize: 11, color: "#37424D", marginTop:Display.w1(5)}}>查看当日最热合伙人等</TextView>
                        </View>
                        <View style={{flex: 1}}></View>
                        <TextView style={{fontSize: 12, color: "#A0A0A0"}}>查看动态</TextView>
                        </TouchableOpacity>:null
                    }

                    <View style={{height:Display.w1(16)}}/>
                    <TextView style={[styles.fontTitle16, {marginLeft:Display.w1(16), marginBottom:Display.w1(12)}]}>动态</TextView>
                </View>
                {/*动态分类*/}
                {
                    this.props.newsTypeArr.length > 0 ?
                        <View style={[styles.editLine, {paddingHorizontal:Display.w1(12), height:Display.w1(45), backgroundColor:global_mainColor.backgroundColor}]}>
                            {this.renderNewsTypeScrollView()}
                        </View>
                        :null
                }
            </React.Fragment>
        );
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        if (this.props.tabKey == 'event') {
            return this.renderEventView();
        }else if (this.props.tabKey == 'news') {
            return this.renderNewsView();
        }

        return null;
    }
}

export default StickyContentView;
