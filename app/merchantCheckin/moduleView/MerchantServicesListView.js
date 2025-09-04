import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, DeviceEventEmitter, View, ImageBackground} from "react-native";

import styles from "../../core/styles";
import Display from "../../core/Display";
import NavView from "../../core/NavView";
import util from "../../core/util";

import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//增值服务详情
class MerchantServicesListView extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        selectServicesCodeMap:{},
        servicesList:[],
        promoterCode:'',
        onPressMoreService:null,
        onPressSelect:null,
        onPressServicesDetail:null,
    };

    props : {
        selectServicesCodeMap:any,
        servicesList:any,
        promoterCode:PropTypes.string,
        onPressMoreService:PropTypes.func,
        onPressSelect:PropTypes.func,
        onPressServicesDetail:PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    selectService = (index) => {
        if (this.props.onPressSelect) {
            this.props.onPressSelect(index);
        }
    }

    openServiceProduct = (code) => {
        if (this.props.onPressServicesDetail) {
            this.props.onPressServicesDetail(code);
        }
    }

    render() {
        let list = [];
        if (this.props.servicesList && this.props.servicesList.length) {
            for (let i = 0; i < this.props.servicesList.length; i++) {
                let select = false;
                let servicesItem = this.props.servicesList[i];
                if (servicesItem.isSelect) {
                    select = true;
                }
                let priceStr = '' ;
                priceStr += servicesItem.fee ? util.fen2yuan(servicesItem.fee, true):'';
                // if (this.props.promoterCode) {
                //     priceStr += util.fen2yuan(servicesItem.feep, true)
                // }else {
                //     priceStr += util.fen2yuan(servicesItem.fee, true)
                // }
                priceStr += servicesItem.timeText ? servicesItem.timeText :"";

                list.push(
                    <TouchableOpacity style={{marginTop:Display.w1(8)}} activeOpacity={1} onPress={()=>{ this.selectService(i); }} key={''+i}>
                        <View style={[styles.editLine, {width:Display.w1(313), height:Display.w1(38), paddingHorizontal:Display.w1(8)}]}>
                            <Image style={[styles.absolute, {width:Display.w1(313), height:Display.w1(38), resizeMode:'contain'}]} source={require('../img/valueAddBg.png')}/>
                            {
                                select ?
                                    <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('../img/icon_checkbox.png')}/>
                                    :
                                    <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('../img/icon_checkbox_e.png')}/>
                            }
                            <TextView style={{fontSize:11, color:'#321503', marginLeft:Display.w1(8)}}>{servicesItem.name}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:11, color:'#321503', marginLeft:Display.w1(8)}}>{priceStr}</TextView>
                        </View>
                    </TouchableOpacity>
                );
            }
        }
        return (
            <View style={{width:Display.w1(343), marginTop:Display.w1(12), marginLeft:Display.w1(16), backgroundColor:'#fff', borderRadius:8, paddingHorizontal:Display.w1(10), paddingVertical:Display.w1(12)}}>
                <TouchableOpacity style={[styles.editLine]} onPress={this.props.onPressMoreService}>
                    <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>{'增值服务'}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:12, color:'#808080'}}>{'详情'}</TextView>
                    <ArrowRight stroke={'#808080'} width={Display.w1(8)} height={Display.w1(10)}/>
                </TouchableOpacity>
                {list}
            </View>
        );
    }

}

export default MerchantServicesListView;
