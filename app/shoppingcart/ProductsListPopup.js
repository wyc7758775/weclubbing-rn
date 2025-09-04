import React from 'react';
import styles from "../core/styles";
import Toast from "react-native-root-toast";
import {
    Animated,
    BackHandler,
    DeviceEventEmitter,
    Dimensions,
    Easing,
    Image, ScrollView,
    TouchableOpacity,
    View
} from "react-native";
import {Component} from "react";
import TextView from "../component/TextView";
import * as util from "../core/util";
import * as press from "../core/press";
import * as Display from "../core/Display";
import api from '../core/api';
import ImageCache from "../component/ImageCache";
const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;
const durTime = 300;
class ProductsListPopup extends Component<{}> {

    constructor(props) {
        super(props);

        this.bHide = true;
        this.refresh = false;
        this.state = {
            bottom:new Animated.Value(0),
            opacity: new Animated.Value(0),
            data:[],
        };
    }

    componentDidUpdate(){
        if (this.bHide == false && this.refresh == true){
            this.show();
            this.refresh = false;
        }
    }

    static defaultProps = {
        data:null,      //活动data
    };

    props : {
        data:any,
    };

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }

    componentWillUnmount(){
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    onBackAndroid = () => {
        if (this.bHide){
            return false;
        }
        this.hide();
        return true;
    };

    initData=(data)=>{
        this.setState({data:data});
    }

    show = () => {

        this.bHide = false;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            )
        ]).start(()=>{
        });
    }

    hide = () => {

        this.bHide = true;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
        ]).start(()=>{
            this._refresh();
        });
    }

    touchOnPress = () =>{
        if(this.bHide){
            this.bHide = false;
            this._refresh();
        }else{
            this.hide();
        }
    }

    _refresh = () =>{
        this.refresh = true;
        this.setState({bShowAnimated:!this.state.bShowAnimated});
    }

    productItem =(data)=>{
        if(!data){
            return null;
        }
        var num = data.num;
        var skuproperty = data.skuproperty;
        var price = data.price;
        var imageUrl = data.imageUrl;
        var title = data.title;
        var lgisticsResult = data.lgisticsResult;
        return(
            <View style={[styles.line,styles.middle,{marginTop:Display.w1(20)}]}>
                <View>
                    <ImageCache source={imageUrl} borderRadius={3} width={Display.w1(60)} height={Display.w1(60)}></ImageCache>
                    {
                        lgisticsResult && !lgisticsResult.logistic ?
                            <View style={[styles.absolute,styles.centerView,{backgroundColor:"#ffffffa0",borderRadius:3,width:Display.w1(60),height:Display.w1(60)}]}>
                                <TextView style={[styles.fontWhiteMin12]}>无法配送</TextView>
                            </View>:null
                    }
                </View>
                <View style={{marginLeft:Display.w1(10)}}>
                    <View style={[styles.line]}>
                        <TextView numberOfLines={1} style={[styles.fontDeepMid16,{width:Display.w1(230)}]}>{title}</TextView>
                        <View style={[styles.absolute,{right:4,top:4}]}>
                            <TextView style={[styles.fontNomal12]}>x{num}</TextView>
                        </View>

                    </View>
                    <View style={{flex:1}}></View>
                    <TextView numberOfLines={3} style={[styles.fontNomal10,{width:Display.w1(240)}]}>{skuproperty}</TextView>
                    <View style={{flex:1}}></View>
                    <View style={[styles.line,styles.middle,{width:Display.w1(280)}]}>
                        <View style={[styles.line,styles.middle]}>
                            <View style={[styles.line]}>
                                <View>
                                    <View style={{flex:1}}></View>
                                    <TextView style={[styles.fontRed12,{marginRight:2,marginBottom:3}]}>¥</TextView>
                                </View>
                                <TextView style={[styles.fontOrangeTitle16]}>{price}</TextView>
                            </View>
                        </View>
                        {
                            lgisticsResult?
                                <View style={[styles.line,styles.middle,styles.absolute,{right:4,top:4}]}>

                                    {
                                        lgisticsResult.logistic && lgisticsResult.price == 0?
                                            <View style={[styles.line]}>
                                                <TextView style={[styles.fontBlue12]}>运费：</TextView>
                                                <TextView style={[styles.fontBlue12]}>包邮</TextView>
                                            </View>:null
                                    }
                                    {/*{*/}
                                    {/*    lgisticsResult.logistic &&  lgisticsResult.price != 0?*/}
                                    {/*    <View style={[styles.line]}>*/}
                                    {/*        <TextView style={[styles.fontBlue12]}>运费：</TextView>*/}
                                    {/*        <TextView style={[styles.fontBlue12]}>{lgisticsResult.provinceName ? lgisticsResult.provinceName:''}</TextView>*/}
                                    {/*        <TextView style={[styles.fontBlue12]}>¥{util.fen2yuan(lgisticsResult.price)}</TextView>*/}
                                    {/*    </View>:null*/}
                                    {/*}*/}
                                    {
                                        !lgisticsResult.logistic ?
                                            <View style={[styles.line]}>
                                                <TextView style={[styles.fontRed12]}>运费：</TextView>
                                                <TextView style={[styles.fontRed12]}>{lgisticsResult.provinceName ? lgisticsResult.provinceName:''}</TextView>
                                                <TextView style={[styles.fontRed12]}>不配送</TextView>
                                            </View>:null
                                    }
                                </View>:null
                        }
                    </View>
                </View>
            </View>
        )
    }

    render() {
        if (this.bHide) {
            return null;
        }
        var data = this.state.data;
        var views = [];
        var num = 0;
        if(data && data.length && data.length>0){

            for(var i = 0;i<data.length;i++){
                var item = data[i];
                let index = i;
                num += item.num;
                views.push(
                    <View key={'key'+index}>
                        {this.productItem(item)}
                    </View>

                );
            }

        }

        return (
            <Animated.View style={[styles.right, {width:screenW, height:screenH, backgroundColor:'#00000060', opacity:this.state.opacity}]}>
                <Animated.View style={{bottom:this.state.bottom.interpolate({inputRange:[0,1], outputRange:[-screenH,0]})}}>
                    <View style={{borderTopLeftRadius:6, borderTopRightRadius:6,height:Display.w1(446),backgroundColor:'#ffffff'}}>
                        <View style={[styles.line,styles.middle,{height:Display.w1(30),marginTop:Display.w1(15),marginRight:Display.w1(15),marginLeft:Display.w1(15)}]}>
                            <TextView style={[styles.fontTitle18]}>商品清单</TextView>
                            <TextView style={[styles.fontDeep12,{marginLeft:Display.w1(10)}]}>共{num}件</TextView>
                            <View style={{flex:1}}></View>
                            <TouchableOpacity onPress={this.hide} style={{paddingLeft:Display.w1(15)}}>
                                <Image source={require("../img/merchant/multiply.png")} style ={{width:Display.w1(26),height:Display.w1(26)}}/>
                            </TouchableOpacity>
                        </View>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            style={{marginRight:Display.w1(15),
                                marginLeft:Display.w1(15)}}>
                            {views}
                            <View style={{height:Display.w1(15)}}/>
                        </ScrollView>
                    </View>
                </Animated.View>
            </Animated.View>
        );
    }
};

export default ProductsListPopup;