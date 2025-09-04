"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    Image,
    View,
    Easing,
    TouchableOpacity,
    ScrollView
} from 'react-native';

import PropTypes from 'prop-types';

import * as Animatable from 'react-native-animatable';

import api from "../../core/api";
import NavView from '../../core/NavView';
import constant from "../../core/constant";
import util from "../../core/util";
import Display from "../../core/Display";
import styles from "../../core/styles";
import press from "../../core/press";
import TextView from "../../component/TextView";

class CitySelectPop extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            selectTagIndex:0,
            tagCodes:[],
            provinces:[],
            citys:[],
            // city:api.d.city,
            city:null,
            type:'county',      //local(本地),province(省份),county（全国）
            bShowAnimated:false,
            selectProvincesIndex:-1,
        }

        this.provinceCitysMap = {};

        this.merchantCityId = api.d.city && this.state.type == 'local' ? api.d.city.id : null;
        this.provinceId = null;
    }

    static defaultProps = {
        onPress:null,
        top:0,
    };

    props : {
        onPress: PropTypes.func,
        top: PropTypes.number,
    }

    componentDidMount() {
        this.getProvinces();
    }

    componentWillUnmount(){
    }

    getName = () => {
        let cityName = '';
        if (this.state.type == 'local' && this.state.city && this.state.city.name) {
            cityName = this.state.city && this.state.city.name;
        }else if (this.state.type == 'province' && this.state.provinces[this.state.selectProvincesIndex]) {
            cityName = this.state.provinces[this.state.selectProvincesIndex] && this.state.provinces[this.state.selectProvincesIndex].name;
        }else if (this.state.type == 'county') {
            cityName = '全国';
        }
        return cityName;
    }

    getType = () => {
        return this.state.type;
    }

    getMerchantCityId = () => {
        return this.merchantCityId;
    }

    getProvinceId = () => {
        return this.provinceId;
    }

    getProvinces = () =>{
        api.provinceList("01",this.dataSuccess,this.dataError);
    }

    getCitys = (pcode) =>{
        if(pcode){
            if (!this.provinceCitysMap[pcode]) {
                api.provinceList(
                    pcode,
                    (status, resultCode, message, data)=>{
                        if(data){
                            for(var i = 0; i< data.length; i++){
                                data[i].pcode = pcode;
                            }
                            this.setState({citys:data});
                        }
                    }
                    ,this.dataError);
            }else {
                this.setState({citys:this.provinceCitysMap[pcode]});
            }
        }
    }

    dataSuccess=(status, resultCode, message, data)=>{
        if(data){
            this.setState({provinces:data});
            this.getCitys(data[0].code);
        }
    }

    dataError =(status, resultCode, message, data)=>{
    }

    show = () =>{
        this.setState({bShowAnimated:!this.state.bShowAnimated});
    };

    selectCity = (city, type) => {
        if(city){
            if (type == 'local') {
                this.merchantCityId = city.id;
                this.provinceId = null;
            }else if (type == 'province' && this.state.provinces[this.state.selectProvincesIndex]) {
                this.provinceId = this.state.provinces[this.state.selectProvincesIndex].id;
                this.merchantCityId = null;
            }else if (type == 'county') {
                this.merchantCityId = null;
                this.provinceId = null;
            }
            this.setState({city:city, type:type, bShowAnimated:false}, this.props.onPress);
        }
    };

    selectProvince =(item)=>{
        this.setState({selectProvincesIndex:item.num});
        this.getCitys(item.code);
    }

    makeZoomInTranslation = (translationType, pivotPoint)=> {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }

    getProviceItemView = (item, index) => {
        if (!item) {
            return null;
        }

        let itemView = <View style={[styles.center, {backgroundColor:this.state.selectProvincesIndex == index ? '#ffffff' : '#F6F6F6', width:Display.w1(131), height:Display.w1(48), paddingLeft:Display.w1(16)}]}>
            <TextView style={[this.state.selectProvincesIndex == index ? styles.fontBlue14 : styles.fontDeep14]}>{item.name}</TextView>
        </View>

        return (
            this.state.selectProvincesIndex == index ?
                <View key={"prov" + index}>
                    {itemView}
                    <View style={[styles.centerView, styles.absolute, {left:0, top:0, height:'100%'}]}>
                        <View style={{height:Display.w1(24), width:Display.w1(4), backgroundColor:global_mainColor.mainColor}}/>
                    </View>
                </View>
                :
                <TouchableOpacity key={"prov" + index}  activeOpacity={0.9} onPress={press.onPress(this.selectProvince, {num:index, code:item.code})}>
                    {itemView}
                </TouchableOpacity>
        )
    }

    getCitysItemView = (item, index) => {
        if (!item) {
            return null;
        }
        let isSelect = false;
        let type = '';
        if (this.state.selectProvincesIndex == -1) {
            type = 'county'
            if (this.state.type == 'county') {
                isSelect = true;
            }
        }else if (item.id === null) {
            type = 'province'
            if (this.state.provinces[this.state.selectProvincesIndex] && this.state.provinces[this.state.selectProvincesIndex].id == this.provinceId) {
                isSelect = true;
            }
        }else {
            if (this.state.city && this.state.city.id == item.id) {
                isSelect = true;
            }
            type = 'local'
        }

        let itemView = <View style={[styles.editLine, {backgroundColor:'#ffffff', width:'100%', height:Display.w1(48), paddingLeft:Display.w1(12)}]}>
            {
                isSelect ?
                    <Image style={{width: Display.w1(18), height: Display.w1(18), marginRight: Display.w1(4), tintColor:global_mainColor.mainColor}} source={require('../../img/icon/location.png')}/>
                    :null
            }
            <TextView style={[isSelect ? styles.fontBlue14 : styles.fontDeep14]}>{item.name}</TextView>
        </View>

        return (
            isSelect ?
                <View key={"city" + index}>
                    {itemView}
                </View>
                :
                <TouchableOpacity key={"city" + index}  activeOpacity={0.9} onPress={()=>{ this.selectCity(item, type); }}>
                    {itemView}
                </TouchableOpacity>
        )
    }

    render() {
        if (!this.state.bShowAnimated) {
            return null;
        }

        var provincesList = this.state.provinces;
        var arrProvice = [];
        arrProvice.push(this.getProviceItemView({name:'全国', code:null}, -1))
        for (var i = 0; i < provincesList.length; i++) {
            var item = provincesList[i];
            arrProvice.push(this.getProviceItemView(item, i))
        }
        var w = (constant.WINDOW.width *2/3 - 32)/2;
        var arrCitys = [];

        if (this.state.selectProvincesIndex == -1) {
            arrCitys.push(this.getCitysItemView({name:'全国', id:null}, -1));
        }else {
            let provinceName = provincesList[this.state.selectProvincesIndex] && provincesList[this.state.selectProvincesIndex].name ? provincesList[this.state.selectProvincesIndex].name : '全';
            let provinceName1 = '全省';
            if (provinceName == '广西') {
                provinceName1 = '广西壮族自治区'
            } else if (provinceName == '内蒙古') {
                provinceName1 = '内蒙古自治区'
            } else if (provinceName == '西藏') {
                provinceName1 = '西藏自治区'
            } else if (provinceName == '新疆') {
                provinceName1 = '新疆维吾尔自治区'
            } else if (provinceName == '宁夏') {
                provinceName1 = '宁夏回族自治区'
            } else if (provinceName == '北京' || provinceName == '上海' || provinceName == '重庆' || provinceName == '天津') {
                provinceName1 = provinceName + '市'
            } else {
                provinceName1 = provinceName + '省'
            }
            if(provinceName != '北京' && provinceName != '上海' && provinceName != '重庆' && provinceName != '天津'){
                arrCitys.push(this.getCitysItemView({name:provinceName1, id:null}, -1));
            }
            for (var i = 0; i < this.state.citys.length; i++) {
                arrCitys.push(this.getCitysItemView(this.state.citys[i], i));
            }
        }

        return(
            <View style={[styles.absolute, {top:this.props.top, backgroundColor:'#00000060', height:'100%'}]}>
                <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)}>
                    <View style={[styles.line, {height:Display.w1(410), borderBottomLeftRadius:12, borderBottomRightRadius:12, overflow:'hidden'}]}>
                        <View style={{backgroundColor:'#F6F6F6', width:Display.w1(131)}}>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {arrProvice}
                            </ScrollView>
                        </View>
                        <View style={{backgroundColor:'#FFF', width:Display.w1(244)}}>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {arrCitys}
                            </ScrollView>
                        </View>
                    </View>
                </Animatable.View>
                <TouchableOpacity style={styles.flex} onPress={press.onPress(this.show)}/>
            </View>
        )
    }

}

export default CitySelectPop;

