/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform} from "react-native";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ImageCache from "../component/ImageCache";

class MerchantClerkBriefItem extends Component<{}> {

    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }

    static defaultProps = {
        data:null,
        onPress:null,
        width:Display.w1(340),
        height:Display.w1(100),
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    onPressDetails = () => {
        if (this.props.onPress) {
            this.props.onPress(this.props.data);
        }
        // this.setState({isNew:false});
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        var clerk = this.props.data.clerk ? this.props.data.clerk : this.props.data;
        if (!clerk) {
            return null;
        }

        var isTemporary = clerk.merchantCode == 'temporary';

        var merchantCode = "";
        if(this.props.data && this.props.data.clerk && this.props.data.clerk.merchantCode){
            merchantCode = this.props.data.clerk.merchantCode;
        }

        var isMineCard = false;
        if (api.d.user && this.props.data.userId == api.d.user.id) {
            isMineCard = true;
        }
        console.log('兼容了没有：', clerk)
        const roleName = clerk.role === 0 ? '共享合伙人' : '事业合伙人'
        const merchantCount = clerk.memberCount || 0

        return (
            <TouchableOpacity style={[styles.line, styles.middle, {width:this.props.width, height:this.props.height, marginTop:Display.w1(5), marginBottom:Display.w1(15), marginLeft:Display.w1(15), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:6,
                backgroundColor:'#fff',
                shadowColor: "rgba(0, 0, 0, 0.16)",
                shadowOffset: {
                    width: 0,
                    height: 1
                },
                shadowRadius: 2,
                shadowOpacity: 1,
                elevation:5,
            }]} onPress={press.onPress(this.onPressDetails)} activeOpacity={1}>
                <ImageCache thumbnailRatio={1} width={Display.w1(60)} height={Display.w1(60)} borderRadius={4} source={api.toSource(clerk.headimg)}/>
                <View style={{height:Display.w1(60), marginLeft:Display.w1(10), flex:1}}>
                    <View style={[styles.line, styles.middle]}>
                        <TextView style={{width:Display.w1(150), fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{clerk.name}</TextView>
                        <View style={styles.flex}/>
                        {/* <TextView style={{fontSize:12, color:'#323232'}}>{clerk.phone}</TextView> */}
                    </View>
                    <View style={styles.flex}/>
                    <TextView style={{width:Display.w1(230), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{clerk.position}</TextView>
                    <View style={styles.flex}/>
                    <View style={[styles.line, styles.between, { width: Display.w1(160), marginTop: 3 }]}>
                            <View style={{borderRadius: 6, backgroundColor: '#f6f6f6', paddingHorizontal: 4, paddingVertical: 2}}>
                                <TextView
                                    style={{fontSize: 12, color: '#a0a0a0',  }}
                                    ellipsizeMode={"tail"}
                                    numberOfLines={1}>
                                    {roleName}
                                </TextView>
                            </View>
                            
                            <TextView style={{ color: '#f6f6f6', paddingLeft: 2, paddingRight: 2 }}>｜</TextView>
                            <View style={{borderRadius: 3, backgroundColor: '#f6f6f6', paddingHorizontal: 4, paddingVertical: 2}}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={2}>团队人数：{merchantCount}</TextView>
                            </View>
                        </View>
                    <View style={styles.flex}/>
                    <View style={styles.line}>
                        <TextView style={{maxWidth:Display.w1(220), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{isTemporary ? clerk.company : clerk.merchantName}</TextView>
                        {
                            clerk && clerk.status && clerk.status == 2 ?
                                <TextView style={[{fontSize:11,color:"#fe2130",marginLeft:Display.w1(10),marginRight:Display.w1(10)}]}>审核中</TextView> : null
                        }
                    </View>
                </View>
                {
                    merchantCode == "temporary" ?
                        <Image source={require("../img/merchant/temporary.png")} style={[styles.absolute,{top:1,left:0,width:Display.w1(30),height:Display.w1(30)}]}></Image>:null
                }
                {
                    isMineCard ?
                        <Image source={require("../img/clerk/cardMine.png")} style={[styles.absolute,{top:0,right:Display.w1(16),width:Display.w1(16),height:Display.w1(20)}]}></Image>:null
                }
            </TouchableOpacity>
        );
    }
}

export default MerchantClerkBriefItem;
