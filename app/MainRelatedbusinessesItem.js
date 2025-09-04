/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TextInput, Image, TouchableOpacity} from "react-native";

import styles from './core/styles';
import constant from "./core/constant";
import TextView from "./component/TextView";
import api from "./core/api";
import press from "./core/press";
import Username from "./Username";
import Display from "./core/Display";

class MainRelatedbusinessesItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            tags:[],
        }
    }


    static defaultProps = {
        data:null,
        onPress:null,
        margin:0,
        index:0,
    }

    props : {
        data:any,
        onPress:PropTypes.func,
        margin:PropTypes.num,
        index:PropTypes.num,
    };

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        if(this.props.data){
            api.merchantTagList(this.props.data.userId,this.loadSuccess,this.loadError);
        }
    };

    loadSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({tags:data});
        }
    };

    loadError = (status, resultCode, message, data) => {

    };


    render() {
        var name =this.props.data ? Username.merchantName(this.props.data):"企业名字";
        var tags = "";
        var length = this.state.tags.length;
        for(var i =0;i<length;i++){
            if(i == length-1){
                tags =tags + this.state.tags[i].tagName;
            }else{
                tags =tags + this.state.tags[i].tagName + " · ";
            }
        }
        var addr = this.props.data ? this.props.data.addr:"广西南宁西乡塘区";
        var phone = this.props.data ? this.props.data.phone:"0771-344555";
        var hot = this.props.data ? this.props.data.hot:"1002";
        var bg = this.props.data ? api.toSource(this.props.data.bgUrls? this.props.data.bgUrls[0]:
            "http://weclubbing.oss-cn-shenzhen.aliyuncs.com/upload/user/bgUrl/2019/02/01/16/03/50/117_Wz2yYM.jpg"):require("./img/sharePageBg.jpg");
        var num = this.props.index;
        var top = null;
        if(num != 0){
            top = num < 4 ? <View style={{
                width: 45,
                height: 30,
                borderTopLeftRadius: 2,
                borderTopRightRadius: 8,
                borderBottomLeftRadius: 2,
                borderBottomRightRadius: 2,
                backgroundColor: "#ffffff"}
            }>
                <View style={[styles.middle,styles.center,{
                    width: 45,
                    height: 16,
                    borderTopLeftRadius: 2,
                    borderTopRightRadius: 8,
                    borderBottomLeftRadius: 0,
                    borderBottomRightRadius: 0,
                    backgroundColor: global_mainColor.mainColor}]}>
                    <TextView style={[styles.fontWhite14]}>{"0"+num}</TextView>
                </View>
                <View style={[styles.middle,styles.center,{
                    width: 45,
                    height: 14,
                    borderBottomLeftRadius: 2,
                    borderBottomRightRadius: 2,
                    backgroundColor: "#ffffff"}]}>
                    <TextView style={[{fontSize:12,color:"#2E6DFF"}]}>top</TextView>
                </View>
            </View>:<View style={[styles.middle,styles.center,{
                height: 16,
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
        }



        return (
            <TouchableOpacity activeOpacity={0.9} onPress={press.onPressProps(this.props)} style={{marginRight:this.props.margin,marginLeft:this.props.margin,width:constant.WINDOW.width-2*this.props.margin,height:(constant.WINDOW.width-2*this.props.margin)*0.46}}>
                <Image resizeMode={"cover"} source ={bg} style={[styles.absolute,{borderRadius:8,width:constant.WINDOW.width-2*this.props.margin,height:(constant.WINDOW.width-2*this.props.margin)*0.46}]}></Image>
                <Image resizeMode={"cover"} source ={require("./img/merchant/hyitem.png")} style={[styles.absolute,{bottom:0,borderRadius:8,width:constant.WINDOW.width-2*this.props.margin,height:(constant.WINDOW.width-2*this.props.margin)*0.46}]}></Image>
                <View style={{flex:1}}></View>
                <View style={[styles.marginRight8,styles.marginLeft8,{width:constant.WINDOW.width-2*this.props.margin-16}]}>
                    <TextView style={[styles.fontWhiteTitle16]}>{name}</TextView>
                    <View style={[styles.line,styles.paddingTop4,styles.paddingBottom4]}>
                        <TextView style={[styles.fontWhite12]}>{tags}</TextView>
                    </View>
                    <View style={[styles.line,styles.paddingBottom4]}>
                        <View style={{flex:3}}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontWhite12]}>{addr}</TextView>
                        </View>
                        <View style={{flex:1}}>
                            <View style={{flex:1}}></View>
                            <View style={[styles.line]}>
                                <View style={{flex:1}}></View>
                                <View style={[styles.line,styles.middle]}>
                                    <Image style={{tintColor:"#ffffff",width:10,height:10}} source={require("./img/fire.png")}></Image>
                                    <View style={{width:4}}></View>
                                    <TextView style={[styles.fontWhite12]}>{hot}</TextView>
                                </View>
                                </View>
                        </View>

                    </View>
                </View>
                <View style={[styles.absolute,{top:0,right:0}]}>
                    {top}
                </View>


            </TouchableOpacity>
        );
    }
}
export default MainRelatedbusinessesItem;