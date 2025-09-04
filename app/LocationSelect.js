'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, Keyboard, TouchableOpacity} from 'react-native';

import styles from "./core/styles";
import NavView from "./core/NavView";

import TitleBar from "./component/TitleBar";

import constant from "./core/constant";
import api from "./core/api";

import Toast from "react-native-root-toast";

import Map from "./component/Map";

import Divider from "./component/Divider";
import ButtonText from "./component/ButtonText";

import TagHomeLine from "./TagHomeLine";
import ArrowLeft from "./component/ArrowLeft";

import ScrollView from "./component/scrollview";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import press from "./core/press";
import Display from "./core/Display";
import util from "./core/util";
import ArrowDown from "./component/ArrowDown";
import CitySelect from "./CitySelect";

class LocationSelect extends NavView {

    constructor(props) {
        super(props);
        let selectEvent = null;
        let location = null;
        this.callBack = null;
        if(this.props.navigation.state.params){
            if(this.props.navigation.state.params.selectEvent) {
                selectEvent = this.props.navigation.state.params.selectEvent;
            }
            if(this.props.navigation.state.params.location) {
                location = this.props.navigation.state.params.location;
            }
            if(this.props.navigation.state.params.callBack){
                this.callBack = this.props.navigation.state.params.callBack;
            }
        }
        this.onSearch = false;
        this.tag = null;
        let search = null;

        let addr = null;
        let name = null;

        let lng = 0;
        let lat = 0;

        let cityProvince = null;
        let cityName = null;
        let cityLng = null;
        let cityLat = null;

        if(api.d.city){
            cityProvince = api.d.city.province;
            cityName = api.d.city.name;
            cityLng = api.d.city.lng;
            cityLat = api.d.city.lat;
        }

        if(location){
            lng = location.lng;
            lat = location.lat;
            addr = location.addr;
            name = location.name;
        }

        if(!lng){
            lng = api.d.lng? api.d.lng:0;
        }
        if(!lat){
            lat = api.d.lat? api.d.lat:0;
        }

        let tagstr = '广场,美食,KTV,商城,商场,电影院,酒吧,公园,快餐,酒店,银行,网吧,洗浴,足疗,按摩,医院,营业厅';
        let tagsarr = tagstr.split(",");
        let tags = [];

        for(var i = 0; i < tagsarr.length; i++){
            tags.push({id:i + 1, name:tagsarr[i]});
        }
        this.state = {cityProvince:cityProvince, cityName:cityName, cityLng:cityLng, cityLat:cityLat, tags:tags, lng:lng, lat:lat, list:null, name:name, addr:addr, search:search, selectEvent:selectEvent, isLocation:true, showSearchResult:false, searchResults:[]};
    }

    componentDidMount() {
        DeviceEventEmitter.emit('mapShowEvent',false);
        if(this.state.lng && this.state.lat){
            this.poi(this.state.cityProvince, false, this.state.cityName, true, this.state.name, false, this.state.lng, this.state.lat);
        } else {
            Map.location()
                .then((resp) => {
                    let cityProvince = resp && resp.data && resp.data.province ? resp.data.province : this.state.cityProvince;
                    let cityName = resp && resp.data && resp.data.city ? resp.data.city : this.state.cityName;
                    if(resp && resp.result){
                        this.poi(cityProvince, true, cityName, true, null, false, resp.data.longitude, resp.data.latitude);
                    } else {
                        Toast.show("定位失败！", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        this.poi(cityProvince, true, cityName, true, this.state.search, true, 116.405419, 39.913385);
                        this.setState({isLocation:false});
                        util.AlertDialog("定位失败","去开启定位和设置应用定位权限",util.openSetting);
                    }
                })
                .catch((err) => {
                    Toast.show("定位失败,请打开GPS！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
        }

    }

    componentWillUnmount(){
    }

    onMapClick =(e)=>{
        let lng = parseFloat(e.longitude.toFixed(6));
        let lat = parseFloat(e.latitude.toFixed(6));

        if(0 >= lng || 0 >= lat){
            return;
        }
        if(this.longitude == lng && this.latitude == lat){
            return;
        }
        this.longitude = lng;
        this.latitude = lat;

        if(this.onSearch){
            this.onSearch = false;
            return;
        }

        Map.geocode(this.longitude, this.latitude)
            .then((resp) => {
                if(resp && resp.result && resp.data){
                    let cityProvince = resp.data.province;
                    if(!cityProvince){
                        cityProvince = this.state.cityProvince;
                    }
                    let cityName = resp.data.city;
                    if(!cityName){
                        cityName = this.state.cityName;
                    }
                    this.poi(cityProvince, true, cityName, true, this.state.search, true, this.longitude, this.latitude);
                } else {
                    this.poi(this.state.cityProvince, true, this.state.cityName, true, this.state.search, true, this.longitude, this.latitude);
                }
            })
            .catch((err) => {
                this.poi(this.state.cityProvince, true, this.state.cityName, true, this.state.search, true, this.longitude, this.latitude);
            });
    }


    onMapStatusChangeFinish = (event) => {

        let lng = parseFloat(event.target.longitude.toFixed(6));
        let lat = parseFloat(event.target.latitude.toFixed(6));
        if(0 >= lng || 0 >= lat){
            return;
        }
        if(this.longitude == lng && this.latitude == lat){
            return;
        }
        //北京天安门坐标，过滤掉地图初始化位置，防止闪烁
        if(lng == 116.397163 && lat == 39.916691){
            return;
        }
        this.longitude = lng;
        this.latitude = lat;

        if(this.onSearch){
            this.onSearch = false;
            return;
        }
        Map.geocode(this.longitude, this.latitude)
            .then((resp) => {
                if(resp && resp.result && resp.data){
                    let cityProvince = resp.data.province;
                    if(!cityProvince){
                        cityProvince = this.state.cityProvince;
                    }
                    let cityName = resp.data.city;
                    if(!cityName){
                        cityName = this.state.cityName;
                    }
                    this.poi(cityProvince, true, cityName, true, this.state.search, true, this.longitude, this.latitude);
                } else {
                    this.poi(this.state.cityProvince, true, this.state.cityName, true, this.state.search, true, this.longitude, this.latitude);
                }
            })
            .catch((err) => {
                this.poi(this.state.cityProvince, true, this.state.cityName, true, this.state.search, true, this.longitude, this.latitude);
            });
    };

    simpleName = (value) =>{
        if(value && value.length > 2){
            value = value.replace("市","");
        }
        return value;
    }

    poiResp = (cityProvince, cityProvinceSave, cityName, cityNameSave, search, searchSave, lng, lat, list) => {
        let s = {};
        s.lng = lng;
        s.lat = lat;
        if(!list){
            list = [];
        }
        if(this.append && this.append.location && util.km(lng, lat, this.append.location.lng, this.append.location.lat) < 0.5){
            var nlist = []
            nlist.push(this.append);
            for (var i = 0; i < list.length; i++) {
                var item = list[i];
                if(item.name != this.append.name || item.addr != this.append.addr){
                    nlist.push(item);
                }
            }
            list = nlist;
        }
        s.list = list;

        if(cityProvinceSave){
            s.cityProvince = cityProvince;
        }
        if(cityNameSave){
            s.cityName = cityName;
        }
        if(searchSave){
            s.search = search;
        }
        s.showSearchResult = false;
        s.searchResults = [];
        if(this._scrollView && this._scrollView.scrollTo){
            this._scrollView.scrollTo({x:0,y:0,animated:false});
        }
        this.setState(s);
    }

    poi = (cityProvince, cityProvinceSave, cityName, cityNameSave, search, searchSave, lng, lat) => {
        if(lng != undefined && lng != null && lat != undefined && lat != null ){
            let q = cityName;
            if(!q){
                q = '';
            }
            q = this.simpleName(q);
            if(search){
                q = q +"&" + search;
            }
            if(q.startsWith("&")){
                q = q.substr(1);
            }
            Map.poi(lng, lat, q, this.tag ? this.tag.name : '')
                .then((resp) =>{
                    if(resp && resp.result){
                        this.poiResp(cityProvince, cityProvinceSave, cityName, cityNameSave, search, searchSave, lng, lat, resp.data);
                    } else {
                        this.poiResp(cityProvince, cityProvinceSave, cityName, cityNameSave, search, searchSave, lng, lat, []);
                    }
                })
                .catch((err) => {
                    this.poiResp(cityProvince, cityProvinceSave, cityName, cityNameSave, search, searchSave, lng, lat, []);
                });
        } else {
            this.poiResp(cityProvince, cityProvinceSave, cityName, cityNameSave, search, searchSave, lng, lat, []);
        }
    };

    select = (item) => {
        if(item){
            let data = {id:0, name:item.name, addr:item.address, lng: item.location.lng, lat: item.location.lat, province:item.province, city: item.city, district:item.district}
            DeviceEventEmitter.emit('mapShowEvent',true);
            if(this.state.selectEvent){
                DeviceEventEmitter.emit(this.state.selectEvent, data);
            }
            //返回数据
            if(this.callBack){
                this.callBack(item);
            }
            this.exitView();
        }

    };

    selectValue = (tag) => {
        if(this.tag != tag){
            this.tag = tag;
        } else {
            this.tag = null;
        }
        this.poi(this.state.cityProvince, true, this.state.cityName, true, this.state.search, true, this.state.lng, this.state.lat);
    };

    cancelSearch = () => {
        this.setState({search:null, showSearchResult:false, searchResults:[]});
        Keyboard.dismiss();
    };

    searchTextChange = (value) =>{
        this.setState({search: value});
        this.searchChange(value);
    };

    searchChange = (value) => {

        if(!value || value.trim().length == 0)return;

        this.onSearch = true;
        let cn = this.state.cityName;

        if(this.state.cityProvince){
            cn = this.state.cityProvince + cn;
        }

        Map.addr(cn, value, this.state.cityLng, this.state.cityLat)
            .then((resp) => {
                this.onSearch = false;
                this.setState({cityName:this.state.cityName, showSearchResult:true, searchResults:resp.data});
            })
            .catch((err) => {
                this.onSearch = false;
                this.setState({cityName:this.state.cityName, showSearchResult:true, searchResults:null});
            });
    }


    getBackView = (func) => {
        return this.createPressView(<ArrowLeft/>, () => {DeviceEventEmitter.emit('mapShowEvent',true);this.exitView()});
    };

    selectRegion = () =>{
        this.openView('CitySelect',{onSelect:this.selectCity});
    };

    selectCity = (city) => {
        if(city){
            this.setState({cityProvince:city.province,cityName:city.name, cityLng:city.lng, cityLat:city.lat,lng:city.lng,lat:city.lat});
        }
    };

    selectSearch = (item) => {
        if(item){
            this.append = item;
            this.poi(item.province, true, item.city, true, null, true, item.location.lng, item.location.lat);
        }
    };

    renderList = (skey, src, funcPress, funcData) =>{
        var arr = null;
        if(src != null){
            arr = [];
            var length = src.length;
            for (var i = 0; i < length; i++) {
                let item = src[i];
                let key = "" + i + item.uid + "-" + item.name + "-" + item.addr;
                let data = funcData(item);
                arr.push(
                    <TouchableOpacity key={skey + 'a' + key} onPress={press.onPress(funcPress,item)}>
                        <View style={[styles.center,{padding:8,height:Display.w(200)}]}>
                            <TextView style={[styles.nomalDFontColor,{fontSize:18}]}>{item.name}</TextView>
                            <TextView style={[styles.nomalLFontColor,{fontSize:16}]} ellipsizeMode={"tail"} numberOfLines={1} >{item.address}</TextView>
                        </View>
                    </TouchableOpacity>
                );
                arr.push(
                    <View  key={skey + 'd' + key} style={[styles.padding8]}>
                        <Divider backgroundColor={'#f4f4f4'}/>
                    </View>
                );
            }
        }
        return arr;
    }

    render() {

        var marker = null;
        if(this.state.lng != undefined && this.state.lng != null && this.state.lat != undefined && this.state.lat != null ){
            marker={longitude:this.state.lng, latitude: this.state.lat, title:"定点位置"};
        }
        let arr = null;
        arr = this.renderList('list', this.state.list, this.select, (item) =>{return {id:0, name:item.name, addr:item.address, lng: item.location.lng, lat: item.location.lat, province:item.province, city: item.city, district:item.district}});
        let addrs = null;
        addrs = this.renderList('search', this.state.searchResults, this.selectSearch, (item) =>{return item});

        var addrv = null;
        if(this.state.showSearchResult){
            var addrvc = null;
            if(addrs && addrs.length > 0){
                addrvc = addrs;
            } else {
                addrvc = <View style={[styles.line,styles.center]}><TextView>没有更多了，亲~</TextView></View>;
            }
            addrv = <ScrollView style={[styles.container, styles.absolute, {top:0,bottom:0,left:0,right:0}]} keyboardShouldPersistTaps="always">
                        <Divider backgroundColor={'#f4f4f4'}/>
                        {addrvc}
                    </ScrollView>;
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="地址选择"/>
                {
                    !this.state.isLocation ?
                        <View>
                            <View style={[styles.line,styles.middle,styles.center]}>
                                <TextView style={[styles.money,styles.fontSize14,styles.padding4]}>定位失败,手机未开启定位或应用定位权限被禁止！</TextView>
                            </View>
                            <View style={[styles.marginLeft8,styles.marginRight8]}>
                                <Divider backgroundColor={"#f4f4f4"}/>
                            </View>
                        </View>:null
                }
                <View style={[styles.line, styles.center, styles.middle, styles.border, styles.padding4]}>
                    <TouchableOpacity onPress={press.onPress(this.selectRegion)} activeOpacity={0.6}>
                        <View style={[styles.line, styles.center, styles.middle, {width:Display.w(250),padding:Display.w(32)}]}>
                            <TextView numberOfLines={1} ellipsizeMode={"tail"} style={[styles.title]}>{this.simpleName(this.state.cityName)} </TextView>
                            <View style={[{paddingLeft:4,paddingTop:2}]}>
                                <ArrowDown />
                            </View>
                        </View>
                    </TouchableOpacity>
                    <TextInput
                        onChangeText={(content) => this.searchTextChange(content)}
                        returnKeyType='search'
                        onSubmitEditing={(event) => this.searchChange(event.nativeEvent.text)}
                        placeholder="搜索地址..."
                        underlineColor="#ffffff"
                        value={this.state.search}
                        style={[styles.edit, styles.padding0, styles.paddingLeft10, styles.paddingRight10]}/>
                    {
                        this.state.showSearchResult ?
                        <ButtonText onPress={this.cancelSearch} label="取消" labelStyle={{color:'#0036f6'}}/>
                        :
                        null
                    }
                </View>
                <View style={styles.container}>
                    <View style={styles.container}>
                            <Map.MapView
                                zoom={16}
                                onMapClick={this.onMapClick}
                                onMapStatusChangeFinish={this.onMapStatusChangeFinish}
                                center={marker}
                                marker={marker}
                                width={constant.WINDOW.width}
                                height={constant.WINDOW.width / 2}
                            />
                        <TagHomeLine onPress={this.selectValue} selectedTag={this.tag} data={this.state.tags}/>
                        <Divider/>
                        <ScrollView style={styles.container} ref={component => this._scrollView = component} >
                            {arr}
                        </ScrollView>
                    </View>
                    {addrv}
                </View>
            </View>
        );
    }
}

export default LocationSelect;