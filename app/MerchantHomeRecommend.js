"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {
    FlatList,
    DeviceEventEmitter,
    View,
    TouchableOpacity,
    Image,
    Platform
} from 'react-native';

import api from "./core/api";
import NavView from './core/NavView';
import Display from "./core/Display";
import styles from "./core/styles";
import TextView from "./component/TextView";
import ArrowRight from "./component/ArrowRight";
import MerChantRankList from "./MainHome/MerChantRankList";
import LinearGradient from 'react-native-linear-gradient';
import Divider from "./component/Divider";
import util from "./core/util";
import press from "./core/press";
//import AnalyticsUtil from "./AnalyticsUtil";
import PropTypes from "prop-types";
// ⬇️ redux测试
import { connect } from 'react-redux'
import { actionList } from './core/redux/action/TestListAction'

class MerchantHomeRecommend extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state = {
            list:[],
            apple_event_hidden:1,
        };
        api.load("hotMerchantHomeRecommendList",this.loadHotMerchant);
    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.listenerTaskHot = DeviceEventEmitter.addListener('hotReload',this.cityEvent);
        this.listenerHomeHot = DeviceEventEmitter.addListener('merchantHomeReload',this.cityEvent);
        api.configVars(this.configVarsSuccess,this.loadError);
    }

    componentWillUnmount(){
        // 移除监听
        this.unmount = true;
        this.listenerCity.remove();
        this.listenerTaskHot.remove();
        this.listenerHomeHot.remove();
    }

    //先加载本地数据
    loadHotMerchant=()=>{
        var arr = api.d.hotMerchantHomeRecommendList;
        if(arr){
            this.setState({list:arr});
        }
    }

    cityEvent = (e) => {
        this.load();
    };

    load = () => {
        let params = {};
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.locationCityId = api.d.city ? api.d.city.id:"";
        if (Platform.OS === "ios" && api.d.event_hidden &&  api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual','deposit']);
            params.hidden = 1;
            params.typeCodes = JSON.stringify(["original"]);
        }
        api.recommend_event_page(params,this.loadCountrySuccess,this.loadError);
    };

    loadCountrySuccess = (status, resultCode, message, data) => {
        if(data && data.list) {
            this.setState({
                list: data.list,
            });
            api.save('hotMerchantHomeRecommendList', data.list, (error) => {
            });
        }
    };

    configVarsSuccess = (status, resultCode, message, data) => {
        if (data && data.apple_event_hidden){
            let event_hidden = parseInt(data.apple_event_hidden);
            this.setState({apple_event_hidden:event_hidden},()=>{
                this.load();
            })
            api.save('event_hidden', event_hidden, (error) => {

            });
        }
    }

    loadError = (status, resultCode, message, data) => {
    };



    _keyExtractor=(item, index)=>{
        return "recommend"+index;
    }

    openDetail = (data) => {
        //操作埋点
        //AnalyticsUtil.eventCount('guess_index_buy');
        //AnalyticsUtil.eventCount('T01_'+data.id);
        console.log('商品详情：', data)
        if(data && data.code){
            const { code, typeCode } = data
            let externData = data.product.typeCode === 'estate'?  {
                eventCode: code,
                typeCode: typeCode
            }: {
                eventCode: code
            }

            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', externData);
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(data.product.typeCode),
                    options: externData
                })
            }

            // DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{eventCode:data.code}});
        }
    }

    item = (data)=>{
        var item = data.item;
        return(
            <MerchantHomeRecommendItem data={item} onPress={this.openDetail}/>
        )
    }

    render() {
        var m = Display.w1(15);
        if(!this.state.list || this.state.list.length == 0){
            return null;
        }
        return(
            <LinearGradient colors={["#f4f4f4","#f4f4f4"]}>
            <View style={[{marginTop:Display.w1(20),marginRight:m,marginLeft:m}]}>
                <TouchableOpacity
                    // onPress={() =>{ DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MyFavorite', options:{ userId: '', code: '2041725872569108174' }})}}
                    style={[styles.line,styles.middle]}>
                    <TextView style={[styles.fontTitle16]}>猜你想购</TextView>
                    <View style={[styles.line,{marginTop:3,paddingLeft:Display.w1(15)}]}>
                        <TextView style={[styles.fontNomal14]}>根据你看过的推荐</TextView>
                    </View>
                    <View style={{flex: 1}}></View>
                </TouchableOpacity>
                <View style={[{marginTop:m}]}>
                    <FlatList
                        ref={scrollView => this.tagTopList = scrollView}
                        renderItem={this.item}
                        data={this.state.list}
                        keyExtractor={this._keyExtractor}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    />
                </View>
            </View>
            </LinearGradient>
        );
    }

}

const mapStateToProps = (state) => {
    const { listReducer } = state
    return {
        reduxList: listReducer
    }
}
export default connect(mapStateToProps)(MerchantHomeRecommend)



class MerchantHomeRecommendItem extends PureComponent<{}> {
    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        onPress:null,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
    };


    render() {
        let item = this.props.data;
        var source = null;
        var fileUrls = item.fileJson ? JSON.parse(item.fileJson) : null;
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            source = api.toSource(fileUrls.illustration[0]);
        }
        var typeName = "";
        if(item && item.typeCodeName){
            typeName = item.typeCodeName;
        }
        var online = "";
        if(item && item.product && item.product.typeCode){
            if(item.product.typeCode == "service"){
                online = "到店";
            }
            if(item.product.typeCode == "logistics"){
                online = "物流";
            }
            if(item.product.typeCode == "virtual"){
                online = "虚拟";
            }
            if(item.product.typeCode == "deposit"){
                online = "定金";
            }
            if (item.product.typeCode === 'estate') {
                online = '房产'
            }
        }
        var name = "";
        if(item && item.title){
            name = item.title;
        }
        var price = item && item.minPrice? util.fen2yuan(item.minPrice):"--";
        var distance = "";
        var merchant = item.merchant;
        distance = util.distance(item.lng, item.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }

        return (
            <TouchableOpacity onPress={()=>{
                if(this.props.onPress){
                    this.props.onPress(item);
                }
            }} style={{marginRight:Display.w1(10),backgroundColor:"#ffffff",borderRadius:8,paddingRight:Display.w1(5),paddingLeft:Display.w1(5),paddingTop:Display.w1(9),paddingBottom:Display.w1(9),width:Display.w1(140),height:Display.w1(230)}}>
                <View style={{borderRadius:3,backgroundColor:"#eeeeee",width:Display.w1(130),height:Display.w1(135)}}>
                    {
                        source?
                            <Image style={{borderRadius:3,width:Display.w1(130),height:Display.w1(135)}} source={source}></Image>
                            :null
                    }
                </View>
                <View style={{marginTop:Display.w1(10)}}>
                    <TextView numberOfLines={1} style={[styles.fontDeep14]}>{name}</TextView>
                </View>
                {
                    online == "到店" || online === '房产'?
                        <View style={[styles.absolute,{left:Display.w1(10),top:Display.w1(136),borderRadius:2,backgroundColor:global_mainColor.mainColor,paddingLeft:4,paddingRight:4}]}>
                            <TextView style={[styles.fontWhite10]}>{online}</TextView>
                        </View>:
                        <View style={[styles.absolute,{left:Display.w1(10),top:Display.w1(136),borderRadius:2,backgroundColor:"#ffca27",paddingLeft:4,paddingRight:4}]}>
                            <TextView style={[styles.fontWhite10]}>{online}</TextView>
                        </View>
                }


                <View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>
                    <TextView  style={{fontSize:12,color:"#ff6f00"}}>¥</TextView>
                    <TextView  style={{fontSize:16,color:"#ff6f00"}}>{price}</TextView>
                    {/*<TextView  style={[styles.fontNomal10,{marginLeft:Display.w1(6)}]}>{buy}人已购</TextView>*/}
                </View>
                <View style={{marginTop:Display.w1(5)}}>
                    <Divider backgroundColor={"#f4f4f4"}/>
                </View>
                <View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontBlue12]}>{typeName}</TextView>
                    </View>
                    <TextView style={[styles.fontNomal12]}>{distance}</TextView>
                </View>
            </TouchableOpacity>
        );
    }
}
