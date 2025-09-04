/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform} from "react-native";

import styles from "../core/styles";
import api from "../core/api";
import TextView from "../component/TextView";
import Display from "../core/Display";

class MerchantClerkOccasionEditItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image:null,
            name:null,
            user:null,
            isNew:true,
        };
        this.clerkImgUrl ="";
    }

    info = () => {

    };
    componentDidMount() {

    }

    static defaultProps = {
        data:null,
        onPress:null,
        moreTouch:null,
        index:0,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        moreTouch:PropTypes.func,
        index:PropTypes.number,
    };

    onPressDetails = () => {
        this.props.onPress(this.props.data);
        this.setState({isNew:false});
    }



    render() {

        let mName = "我的名字";
        if(this.props.data && this.props.data.clerk && this.props.data.clerk.name){
            mName = this.props.data.clerk.name;
        }

        let role = "";
        if(this.props.data && this.props.data.clerk && this.props.data.clerk.position){
            role = this.props.data.clerk.position;
        }
        let company = "";
        if(this.props.data && this.props.data.clerk && this.props.data.clerk.company){
            company = this.props.data.clerk.company;
        }

        var headimg = require("../img/sharePageBg.jpg");
        if(this.props.data && this.props.data.clerk && this.props.data.clerk.headimg){
            headimg = api.toSource(this.props.data.clerk.headimg);
        }

        var phone = "";
        if(this.props.data && this.props.data.clerk && this.props.data.clerk.phone){
            phone = this.props.data.clerk.phone;
        }
        var isSelcted = false;
        if(this.props.data && this.props.data.selected !=null && this.props.data.selected !=undefined){
            isSelcted = this.props.data.selected;
        }
        var isFollow = false;

        if(this.props.data && this.props.data.follow !=null && this.props.data.follow !=undefined){
            isFollow = this.props.data.follow;
        }

        var merchantCode = "";
        if(this.props.data && this.props.data.merchantCode){
            merchantCode = this.props.data.merchantCode;
        }


        return (
            <TouchableOpacity activeOpacity={1} onPress={()=>{if(this.props.onPress){this.props.onPress(this.props.index)}}} style={[styles.line, styles.middle, {width:Display.w1(265), height:Display.w1(100), marginRight:Display.w1(10), marginTop:Display.w1(6),marginBottom:Display.w1(10), borderRadius:6,
                borderWidth:!isFollow && isSelcted ? 1:0,
                borderColor: !isFollow && isSelcted ? global_mainColor.mainColor : '#eeeeee',
                backgroundColor:'#fff',
                shadowColor: "rgba(0, 0, 0, 0.16)",
                shadowOffset: {
                    width: 0,
                    height: 1
                },
                shadowRadius: 2,
                shadowOpacity: 1,
                elevation:5,
            }]}>
                <View style={{marginLeft:Display.w1(15),width:Display.w1(50), height:Display.w1(50), borderRadius:4, backgroundColor:"#a0a0a0"}}>
                    <Image source={headimg} style={{width:Display.w1(50),height:Display.w1(50),borderRadius:4,}}></Image>
                </View>
                <View style={{height:Display.w1(60), marginLeft:Display.w1(10),marginRight:Display.w1(10), flex:1}}>
                    <View style={[styles.line, styles.middle]}>
                        <View style={styles.flex}>
                            <TextView style={{fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                        </View>
                        <TextView style={{fontSize:12, color:'#323232'}}>{phone}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <TextView style={{width:Display.w1(265), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{width:Display.w1(265), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                </View>

                {
                    merchantCode == "temporary" ?
                        <Image source={require("../img/merchant/temporary.png")} style={[styles.absolute,{top:1,left:0,width:Display.w1(30),height:Display.w1(30)}]}></Image>:null

                }

                {
                    isFollow ?
                        <Image source={require("../img/merchant/favarite.png")} style={[styles.absolute,{bottom:0,left:0,width:Display.w1(30),height:Display.w1(30)}]}></Image>:null

                }


                {
                    !isFollow && isSelcted ?
                        <View style={[styles.absolute, {top:Display.w1(4), right:Display.w1(4)}]}>
                            <Image source={require('../img/icon/hook.png')} style={{width:Display.w1(20), height:Display.w1(20)}}/>
                        </View>
                        :
                        null
                }
            </TouchableOpacity>
        );
    }
}

export default MerchantClerkOccasionEditItem;
