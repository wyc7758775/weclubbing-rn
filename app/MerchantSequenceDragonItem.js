import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView} from "react-native";

import press from "./core/press";
import styles from "./core/styles";
import Display from "./core/Display";
import util from "./core/util";
import api from "./core/api";
import TextView from "./component/TextView";
import ImageCache from "./component/ImageCache";

//活动item
class MerchantSequenceDragonItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            userData:this.props.userData ? this.props.userData : null
        };

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    static defaultProps = {
        data:null,
        onPress:null,
        onPressShare:null,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        onPressShare:PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    btnOnPress =()=> {
        if (this.props.onPress) {
            this.props.onPress(this.props.data);
        }
    }

    btnOnPressShare =()=> {
        if (this.props.onPressShare && this.props.data) {
            this.props.onPressShare(this.props.data);
        }
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;
        var merchant = data.merchant;
        var product = data.product;
        var fileUrls = null;
        if(data.fileJson){
            try{
                fileUrls = JSON.parse(data.fileJson);
            }catch (e) {
                
            }
        }
        var fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        var afterDiscount = 0;
        if (data.typeCode == 'discount' && product) {
            afterDiscount = product.price - data.discountPrice;
        }
        var price = product ? util.moneyFen2yuan(product.price, true) : '';
        var typeCode = product ? product.typeCode : null;
        var strProductType = '';
        var distance = null;
        distance = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }
        if (typeCode == 'virtual') {
            strProductType = '虚拟商品';
        }else if (typeCode == 'logistics') {
            strProductType = '物流商品';
        }else if (typeCode == 'service') {
            strProductType = '到店商品';
        }
        return (
            <TouchableOpacity style={[{width:Display.w1(170), paddingLeft:Display.w1(2), paddingRight:Display.w1(2), marginBottom:Display.w1(10)}]} onPress={press.onPress(this.btnOnPress)}
                activeOpacity={1}
            >
                <View>
                    {/*<Image style={{width:Display.w1(165), height:Display.w1(185), borderRadius:3, resizeMode:'cover'}} source={api.toSource(fileImg)}/>*/}
                    <ImageCache width={Display.w1(165)} height={Display.w1(185)} style={{borderRadius:3, resizeMode:'cover'}} source={api.toSource(fileImg)}/>
                    {
                        typeCode ?
                            <View style={[styles.centerView, styles.absolute, {top:Display.w1(10), left:Display.w1(8), backgroundColor: "#fb5c56", opacity: 0.95,
                                padding:2, borderRadius: 2}]}>
                                <TextView style={{fontSize:12, color:'#ffffff'}}>{strProductType}</TextView>
                            </View>
                            :null
                    }
                    <View style={[styles.centerView, styles.absolute, styles.line, {bottom:4, right:0, backgroundColor: "#ffffff", opacity: 0.95,
                        height: Display.w1(20), paddingLeft:Display.w1(5), paddingRight:Display.w1(5), borderTopLeftRadius: 3, borderBottomRightRadius: 3}]}>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}} source={require('./img/icon/attendNum.png')}/>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{data.attendNum}</TextView>
                    </View>
                </View>
                <TextView style={{width:Display.w1(165), marginTop:Display.w1(5), fontSize:14, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={2}>{data.title}</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5)}]}>
                    {
                        data.typeCode == 'discount' && product ?
                            <TextView style={{fontSize:18, color:"#fb5c56"}}>{'¥  '+util.moneyFen2yuan(afterDiscount, true)}</TextView>
                            :
                            <TextView style={{fontSize:18, color:"#fb5c56"}}>{'¥  '+ price}</TextView>
                    }
                    {
                        (data.typeCode == 'discount' && product) ?
                            <View style={[styles.line, styles.centerView, {marginLeft:Display.w1(8), paddingLeft:4, paddingRight:4}]}>
                                <TextView style={{fontSize:10, color:'#a0a0a0',}}>
                                    {'¥'+util.moneyFen2yuan(product.price, true)}
                                </TextView>
                                <View style={[styles.absolute, {height:1, width:20, backgroundColor:'#a0a0a0'}]}/>
                            </View>
                            :null
                    }
                    <View style={styles.flex}/>
                    <View style={[styles.centerView, {borderWidth: 1, borderColor: "#fb5c56", borderRadius:2, padding:2}]}>
                        <TextView style={{fontSize:12, color:"#fb5c56"}}>{data.typeCodeName}</TextView>
                    </View>
                </View>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5)}]}>
                    <TouchableOpacity style={[styles.line, styles.middle]} onPress={press.onLogin(this.btnOnPressShare)}>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:5, tintColor:'#a0a0a0'}} source={require('./img/icon/share.png')}/>
                        <TextView style={{fontSize:14, color:'#a0a0a0'}}>分享</TextView>
                    </TouchableOpacity>
                    <View style={styles.flex}/>
                    {
                        distance ?
                            <View style={[styles.line, styles.middle]}>
                                <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}} source={require('./img/icon/location.png')}/>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{distance}</TextView>
                            </View>
                            :null
                    }
                </View>
                <View style={{height:1, backgroundColor:'#eeeeee', marginTop:Display.w1(8)}}/>
            </TouchableOpacity>
        );
    }
}

export default MerchantSequenceDragonItem;