import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    ListView,
    DeviceEventEmitter,
    Dimensions
} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";
import api from "../core/api";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import constant from "../core/constant";
const PHeight = 260;
//活动item
class SendTheBabyItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state={
            iWidth:Display.w1(165),
            iHeight:Display.w1(185),
            index:0,
        }
    }

    static defaultProps = {
        data:null,
        index:0,
        selectedIndex:0,
        onPress:null,
        sendOnPress:null,
        checkOnPress:null,
    };

    props : {
        data:any,
        onPress:any,
        index:any,
        selectedIndex:any,
        sendOnPress:any,
        checkOnPress:any,
    };

    componentDidMount() {
        // if (this.props.data) {
        //     api.merchantInfo(this.code, this.merchantInfoSuccess, this.merchantInfoError);
        // }

        //瀑布流图片宽高
        // var data = this.props.data;
        // if (data) {
        //     var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        //     var fileImg = "";
        //     if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
        //         fileImg = fileUrls.illustration[0];
        //         Image.getSize(fileImg, (width, height) => {
        //             var h = this.state.iWidth * height/width;
        //             this.setState({iHeight:Math.max(h, Display.w1(185))});
        //         })
        //     }
        // }
    }

    componentWillUnmount(){
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:this.props.data}});
    }

    onPressBtr = (data) => {
        this.setState({index:data.index});
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;
        var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        var fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        var merchant = data.merchant;
        var distance = null;
        distance = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }

        //价格区间
        var minprice = data.minPrice?util.fen2yuan(data.minPrice):"0";

        return (
            <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.props.onPress,{item:this.props.data,index:this.props.index})} style={[{width:Display.w1(170), height:Display.w1(PHeight), backgroundColor:'#ffffff', borderRadius:10}]}>
                <ImageCache width={Display.w1(170)} height={Display.w1(156)} style={{resizeMode:'cover',borderTopLeftRadius:10,borderTopRightRadius:10,}} source={api.toSource(fileImg)}/>
                <View style={{paddingLeft:Display.w1(2), paddingRight:Display.w1(2)}}>
                    <TextView style={{width:Display.w1(165), marginTop:Display.w1(5), fontSize:14, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={2}>{data.title}</TextView>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(5)}]}>
                        <TextView style={{fontSize:18, color:"#fb5c56"}}>{'¥ '+ minprice}</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.centerView, {borderWidth: 1, borderColor: "#fb5c56", borderRadius:2, padding:2}]}>
                            <TextView style={{fontSize:12, color:"#fb5c56"}}>{data.typeCodeName}</TextView>
                        </View>
                    </View>
                    {/*<View style={{height:1, backgroundColor:'#ffffff', marginTop:Display.w1(4), marginBottom:Display.w1(4)}}/>*/}
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18), borderRadius:Display.w1(18)/2, marginRight:Display.w1(5)}} source={api.toSource(merchant.bgUrls ? merchant.bgUrls[0] : null)}/>
                        <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(80)}} ellipsizeMode={"tail"} numberOfLines={1}>{merchant ? merchant.name : ''}</TextView>
                        <View style={styles.flex}/>
                        {
                            distance ?
                                <View style={[styles.line, styles.middle]}>
                                    <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}} source={require('../img/icon/location.png')}/>
                                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{distance}</TextView>
                                </View>
                                :null
                        }
                    </View>
                    <View style={{height:1, backgroundColor:'#eeeeee', marginTop:Display.w1(8), marginBottom:Display.w1(8)}}/>
                    <View style={[styles.line, {bottom:4, right:0, backgroundColor: "#ffffff", opacity: 0.95,
                        height: Display.w1(20), paddingLeft:Display.w1(5), paddingRight:Display.w1(5), borderTopLeftRadius: 3, borderBottomRightRadius: 3}]}>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}} source={require('../img/icon/attendNum.png')}/>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{data.totalNum}</TextView>
                    </View>
                </View>
                {
                    this.props.selectedIndex == data.index ? <View style={[styles.absolute,{width:Display.w1(170),height:Display.w1(PHeight+5),backgroundColor:'#000000',opacity:0.6, borderRadius:10}]}>

                    </View> : null
                }
                {
                    this.props.selectedIndex == data.index ? <View style={[styles.absolute,styles.centerView,{width:Display.w1(170),height:Display.w1(PHeight), borderRadius:10}]}>
                        <TouchableOpacity activeOpacity={0.9} onPress={()=>{this.props.sendOnPress && this.props.sendOnPress({item:this.props.data,index:this.props.index})}} style={[styles.centerView,{width:Display.w1(90), height:Display.w1(28), backgroundColor:global_mainColor.mainColor, borderRadius:2}]}>
                            <TextView style={{fontSize:12, color:"#ffffff"}}>发送宝贝</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.props.checkOnPress,{item:this.props.data,index:this.props.index})} style={[styles.centerView,{marginTop: Display.w1(20),width:Display.w1(90), height:Display.w1(28), backgroundColor:'#b8b8b8', borderRadius:2}]}>
                            <TextView style={{fontSize:12, color:"#ffffff"}}>查看宝贝</TextView>
                        </TouchableOpacity>
                    </View> : null
                }
            </TouchableOpacity>
        );
    }

}

export default SendTheBabyItem;
