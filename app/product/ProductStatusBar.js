/**
 *
 */
import React, {PureComponent} from 'react';
import {Image, Platform, TouchableOpacity, View} from "react-native";
import Display from "../core/Display";
import styles from "../core/styles";
import TextView from "../component/TextView";
import ShoppingCartEnterIcon from "../shoppingcart/ShoppingCartEnterIcon";
import press from "../core/press";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBarIos from "../component/StatusBar";

/**
 * 商品详情状态栏顶部
 */
class ProductStatusBar extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            statusBgColor:"#ffffff",
            titleOpacity:0,
            headIndicate:0,
            titleBgColor:'#ffffff00',
            isWhite:true,
        }
    }

    componentDidMount(){
    }

    static defaultProps = {
        scrollTo:null,
        exitView:null,
        btnShare:null,
        layoutDetailiY:0,
        layoutOrderY:0,
        videoRefPause:null,
    };

    props : {
        scrollTo:any,
        exitView:any,
        btnShare:any,
        layoutDetailiY:any,
        layoutOrderY:any,
        videoRefPause:any,
    };

    setColor = (titleOpacity, statusBgColor,titleBgColor,index) => {
        this.setState({
            statusBgColor:statusBgColor,
            titleOpacity:titleOpacity,
            titleBgColor:titleBgColor,
            headIndicate:index,
        })

        if(statusBgColor == '#323232'){
            if (this.shoppingIcon) {
                this.shoppingIcon.setImage(<Image source={require('../img/merchant/cartNomal.png')}
                                                  style={{width: Display.w1(26), height: Display.w1(26)}}></Image>);
            }
            this.setState({isWhite:false})
        }else if(statusBgColor == '#ffffff'){
            if (this.shoppingIcon) {
                this.shoppingIcon.setImage(<Image source={require('../img/merchant/cartImage.png')}
                                                  style={{width: Display.w1(26), height: Display.w1(26)}}></Image>);
            }
            this.setState({isWhite:true})
        }
    }


    render() {
        return (
            <View style={{backgroundColor:this.state.titleBgColor}}>
                <StatusBarAndroid isWhite={this.state.isWhite}/>
                <StatusBarIos isWhite={this.state.isWhite}/>
                <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                    <TouchableOpacity style={[styles.middle, styles.line, {flex: 1, paddingLeft: Display.w1(16)}]}
                                      onPress={this.props.exitView}>
                        <View
                            style={[styles.line, styles.middle, {height: Display.w1(60), width: Display.w1(100)}]}>
                            {
                                this.state.statusBgColor == "#323232" ?
                                    <View style={[styles.centerView, {
                                        height: Display.w1(26),
                                        width: Display.w1(26),
                                    }]}>
                                        <Image style={{
                                            resizeMode: 'contain',
                                            width: Display.w1(10),
                                            height: Display.w1(16)
                                        }} source={require("../img/merchant/back.png")}></Image>
                                    </View>
                                    :
                                    <View style={[styles.centerView, {
                                        height: Display.w1(26),
                                        width: Display.w1(26),
                                    }]}>
                                        <Image
                                            style={{resizeMode: 'contain', width: Display.w1(26), height: Display.w1(26)}}
                                            source={require("../img/merchant/backColor.png")}></Image>
                                    </View>
                            }
                        </View>
                    </TouchableOpacity>
                    <View style={[styles.line, styles.centerView, {opacity: this.state.titleOpacity, flex: 2}]}>
                        <TouchableOpacity onPress={() => {
                            if (Platform.OS === 'android') {
                                if(this.props.scrollTo){
                                    this.props.scrollTo(0,0);
                                }
                                this.setState({headIndicate: 0});
                            } else {
                                if(this.props.scrollTo){
                                    this.props.scrollTo(0,0);
                                }
                                this.scrollTimer && clearTimeout(this.scrollTimer)
                                this.scrollTimer = setTimeout(() => {
                                    this.setState({headIndicate: 0});
                                }, 500)
                            }
                        }} style={[styles.centerView, {flex: 1}]}>
                            <TextView style={{
                                color: this.state.headIndicate == 0 ? global_mainColor.mainColor : "#323232",
                                fontSize: 14,
                                fontWeight: '500'
                            }}>商品</TextView>
                            <View style={{
                                backgroundColor: this.state.headIndicate == 0 ? global_mainColor.mainColor : "transparent",
                                marginTop: 3,
                                width: Display.w1(16),
                                borderRadius: 2,
                                height: Display.w1(3)
                            }}></View>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            if (Platform.OS === 'android') {
                                if(this.props.scrollTo){
                                    this.props.scrollTo(0,this.props.layoutDetailiY);
                                }
                                this.setState({headIndicate: 1});
                            } else {
                                if(this.props.scrollTo){
                                    this.props.scrollTo(0,this.props.layoutDetailiY);
                                }
                                this.scrollTimer && clearTimeout(this.scrollTimer)
                                this.scrollTimer = setTimeout(() => {
                                    this.setState({headIndicate: 1});
                                }, 500)
                            }
                        }} style={[styles.centerView, {flex: 1}]}>
                            <TextView style={{
                                color: this.state.headIndicate == 1 || this.state.headIndicate == 2 ? global_mainColor.mainColor : "#323232",
                                fontSize: 14,
                                fontWeight: '500'
                            }}>详情</TextView>
                            <View style={{
                                backgroundColor: this.state.headIndicate == 1 || this.state.headIndicate == 2 ? global_mainColor.mainColor : "transparent",
                                marginTop: 3,
                                width: Display.w1(16),
                                borderRadius: 2,
                                height: Display.w1(3)
                            }}></View>
                        </TouchableOpacity>
                        {/*<TouchableOpacity onPress={() => {*/}
                        {/*    if (Platform.OS === 'android') {*/}
                        {/*        if(this.props.scrollTo){*/}
                        {/*            this.props.scrollTo(0,this.props.layoutOrderY);*/}
                        {/*        }*/}
                        {/*        this.setState({headIndicate: 2});*/}
                        {/*    } else {*/}
                        {/*        if(this.props.scrollTo){*/}
                        {/*            this.props.scrollTo(0,this.props.layoutOrderY);*/}
                        {/*        }                                    this.scrollTimer && clearTimeout(this.scrollTimer)*/}
                        {/*        this.scrollTimer = setTimeout(() => {*/}
                        {/*            this.setState({headIndicate: 2});*/}
                        {/*        }, 500)*/}
                        {/*    }*/}
                        {/*}} style={[styles.centerView, {flex: 1}]}>*/}
                        {/*    <TextView style={{*/}
                        {/*        color: this.state.headIndicate == 2 ? global_mainColor.mainColor : "#323232",*/}
                        {/*        fontSize: 14,*/}
                        {/*        fontWeight: '500'*/}
                        {/*    }}>购买</TextView>*/}
                        {/*    <View style={{*/}
                        {/*        backgroundColor: this.state.headIndicate == 2 ? global_mainColor.mainColor : "transparent",*/}
                        {/*        marginTop: 3,*/}
                        {/*        width: Display.w1(16),*/}
                        {/*        borderRadius: 2,*/}
                        {/*        height: Display.w1(3)*/}
                        {/*    }}></View>*/}
                        {/*</TouchableOpacity>*/}
                    </View>
                    <View style={[styles.line, styles.middle, {flex: 1, paddingRight: Display.w1(16)}]}>
                        <View style={{flex: 1}}></View>
                        <View style={[styles.centerView, {
                            marginRight: Display.w1(12),
                            height: Display.w1(35),
                            width: Display.w1(30),
                        }]}>
                            <ShoppingCartEnterIcon onPause={this.props.videoRefPause}
                                                   ref={(ref) => {
                                                       this.shoppingIcon = ref;
                                                   }} paddingRight={0}/>
                        </View>
                        <TouchableOpacity onPress={press.onLogin(this.props.btnShare)} style={[styles.centerView, {
                            height: Display.w1(35),
                            width: Display.w1(30),
                            // paddingTop: Display.w1(8)
                        }]}>

                            {
                                this.state.statusBgColor == "#323232" ?
                                    <Image source={require("../img/merchant/shareBlock.png")}
                                           style={{width: Display.w1(26), height: Display.w1(26)}}/>
                                    : <Image source={require("../img/merchant/shareBlock1.png")}
                                             style={{width: Display.w1(26), height: Display.w1(26)}}/>
                            }
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        );
    }
}

export default ProductStatusBar;
