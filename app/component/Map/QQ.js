"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React,{Component} from "react";
import PropTypes from 'prop-types';

import {MapView, MapTypes, Geolocation} from "react-native-qq-map";
import { View } from "react-native-animatable";

var _KEY = "5U4BZ-HWQAP-LATDH-VQBRP-3XGSV-WVF6C";

class _MapView extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        zoom:16,
        width:260,
        height:130,
        center:null,
        marker:null,
        targetLocation:null,
        mineLocation:null,
        onMapStatusChangeFinish:null,
        allGesturesEnabled:true,
    };

    props : {
        zoom:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
        center:any,
        marker:any,
        targetLocation:any,
        mineLocation:any,
        onMapStatusChangeFinish:PropTypes.func,
        onMapClick:PropTypes.func,
        allGesturesEnabled:PropTypes.bool,
    };

    render() {
        var mapParam = null;
        mapParam = {
            center:this.props.center,
            marker:this.props.marker,
            mapWidth:this.props.width,
            mapHeight:this.props.height,
            zoom:this.props.zoom,
            mineLocation:this.props.mineLocation,
            targetLocation:this.props.targetLocation
        };

        return (
            <MapView
                zoom={this.props.zoom}
                mapType={MapTypes.NORMAL}
                onMapStatusChangeFinish={this.props.onMapStatusChangeFinish}
                onMapClick={this.props.onMapClick}
                allGesturesEnabled={this.props.allGesturesEnabled}
                center={this.props.center}
                marker={this.props.marker}
                mineLocation={this.props.mineLocation}
                targetLocation={this.props.targetLocation}
                mapWidth={this.props.width}
                mapHeight={this.props.height}
                mapParam={mapParam}
                style={{width:this.props.width, height:this.props.height}}
            />
        );
    }

};

var _fetchJson = function(url, func){
    return new Promise((resolve, reject) => {
        fetch(url).then((response) => response.json())
            .then((responseData) => {
                resolve(func ? func(responseData) : responseData);
            })
            .catch((error) => {
                reject(error);
            })
            .done();
    });
};

var _reset = function(item) {
    item.name = item.title;
    if(item.ad_info){
        item.province = item.ad_info.province;
        item.city = item.ad_info.city;
        item.district = item.ad_info.district;
    }
    if(!item.address || item.address.length == 0){
        item.address = '';
        if(item.province && item.province.length > 0){
            item.address = item.address + item.province;
        }
        if(item.city && item.city.length > 0){
            item.address = item.address + item.city;
        }
        if(item.district && item.district.length > 0){
            item.address = item.address + item.district;
        }
    }
    return item;
};

var _rad = function(d) {
    return d * Math.PI / 180.0;
};

function _distance(lng1,lat1,lng2,lat2) {
    if(!lng1 || !lng2 || !lat1 || !lat2 || lng2 == 5e-324){
        return 99999;
    }
    var radLat1 = _rad(lat1);
    var radLat2 = _rad(lat2);
    var a = radLat1 - radLat2;
    var b = _rad(lng1) - _rad(lng2);
    var s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2)
        + Math.cos(radLat1) * Math.cos(radLat2)
        * Math.pow(Math.sin(b / 2), 2)));
    s = s * 6378.137;
    s =(Math.round(s * 10000) / 10000).toFixed(2);
    return s;
}

var _sort = function(key, lng, lat) {
    return function(a,b){
        var value1 = a[key];
        var value2 = b[key];
        if(value1 != null && value2 != null){
            return value1 - value2;
        } else {
            if(lng && lat && a.location && b.location){
                return _distance(lng, lat, a.location.lng, a.location.lat) - _distance(lng, lat, b.location.lng, b.location.lat);
            } else {
                return 0;
            }
        }
    }
};

var _addr = function(region, keyword, lng, lat) {
    if(!region){
        region = "中国";
    }
    if(!keyword){
        keyword = "";
    }
    let url = null;
    url = "https://apis.map.qq.com/ws/place/v1/suggestion?key=" + _KEY + "&keyword=" + keyword + "&region=" + region + "&output=json";
    if(lng && lat){
        url = url + "&location=" + lat + "," + lng;
    }
    return _fetchJson(url, function(resp){
        var list = [];
        var result = false;
        if(resp && resp.status == 0){
            var data = resp.data;
            if(data) {
                data = data.sort(_sort("_distance", lng, lat));
                for (var i = 0; i < resp.data.length; i++) {
                    let item = data[i];
                    item = _reset(item);
                    if (item.location && item.location.lng && item.location.lat) {
                        list.push(item);
                    }
                }
            }
            result = true;
        }
        resp.result = result;
        resp.data = list;
        return resp;
    });
};

var _location = function() {
    return new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition().then((resp) => {
            var d = {};
            var result = true;
            if(resp){
                d.country = resp.nation;
                d.province = resp.province;
                d.city = resp.city;
                d.district = resp.district;
                d.town = resp.town;
                d.street = resp.street;
                d.latitude = resp.latitude;
                d.longitude = resp.longitude;
                if(resp.latitude == 5e-324 || resp.longitude == 5e-324 || resp.latitude <= 0 || resp.longitude <= 0){
                    result = false;
                }
            }
            resolve({result:result, data:d});
        })
        .catch((err) => {
            reject(err);
        });
    });
};

var _geocode = function(lng, lat){
    return _fetchJson(
        "https://apis.map.qq.com/ws/geocoder/v1/?key=" + _KEY + "&location=" + lat + "," + lng,
        function (resp) {
            var d = null;
            var result = false;
            if(resp && resp.status == 0){
                var data = resp.result;
                var country = null;
                var province = null;
                var city = null;
                var district = null;
                var town = null;
                var street = null;

                if(data.address_component) {
                    country = data.address_component.nation;
                    province = data.address_component.province;
                    city = data.address_component.city;
                    district = data.address_component.district;
                    street = data.address_component.street;
                } else if(data.ad_info) {
                    country = data.ad_info.nation;
                    province = data.ad_info.province;
                    city = data.ad_info.city;
                    district = data.ad_info.district;
                }
                if (data.address_component.address_reference && data.address_component.address_reference.town){
                    town = data.address_component.address_reference.town.title;
                }
                var address = data.address;
                d = {longitude:lng, latitude:lat, country:country, province:province, city:city, district:district, town:town, street:street, address:address};
                result = true;
            }
            resp.result = result;
            resp.data = d;
            return resp;
        });
};
var _poi = function(lng, lat, query, tag, radius){
    if(!radius || radius < 6000){
        radius = 6000;
    }
    var keyword = '';
    // if(query){
    //     keyword = keyword + "," + query;
    // }
    if(tag){
        keyword = keyword + "," + tag;
    }
    if(keyword.length > 0){
        keyword = "&keyword=" + keyword.substr(1);
    }
    let url = "https://apis.map.qq.com/ws/place/v1/search?key=" + _KEY + keyword + "&boundary=nearby(" + lat + "," + lng + "," + radius + ")&orderby=_distance";
    return _fetchJson(url, function(resp){
        var list = [];
        var result = false;
        if(resp && resp.status == 0){
            var data = resp.data;
            if(data){
                data = data.sort(_sort("_distance", lng, lat));
                for (var i = 0; i < data.length; i++) {
                    let item = data[i];
                    item = _reset(item);
                    if(item.location && item.location.lng && item.location.lat){
                        list.push(item);
                    }
                }
            }
            result = true;
        }
        resp.result = result;
        resp.data = list;
        return resp;
    });
};

let _poiSearch = function(lng, lat, radius = 1000, keywordData = '') {
    let keyword = `&keyword=${keywordData}`
    let filter = `&filter=category=${keywordData}`
    let url = "https://apis.map.qq.com/ws/place/v1/search?key=" + _KEY + keyword + filter + "&page_size=5" +"&boundary=nearby(" + lat + "," + lng + "," + radius + ")&orderby=_distance"
    return _fetchJson(url, function(resp) {
        let list = []
        let result = false
        if (resp && resp.status == 0) {
            let data = resp.data
            if (data) {
                data = data.sort(_sort("_distance", lng, lat));
                for (var i = 0; i < data.length; i++) {
                    let item = data[i]
                    item = _reset(item)
                    if (item.location && item.location.lng && item.location.lat) {
                        list.push(item)
                    }
                }
            }
            result = true
        }
        resp.result = result
        resp.data = list
        return resp
    });
};

exports.MapView = _MapView;
exports.addr = _addr;
exports.location = _location;
exports.geocode = _geocode;
exports.poi = _poi;
exports.poiSearchKeyword = _poiSearch