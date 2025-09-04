"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React,{Component} from "react";
import PropTypes from 'prop-types';

import {MapView, MapTypes, Geolocation} from "react-native-baidu-map";

var _AK = "0juGV2lMmypz1FjlVvU7CWdsqQCu04DW";

class _MapView extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        zoom:16,
        width:260,
        height:260,
        center:null,
        marker:null,
        targetLocation:null,
        mineLocation:null,
        onMapStatusChangeFinish:null,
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
    };

    render() {
        return (
            <MapView zoom={this.props.zoom}
                     trafficEnabled={false}
                     baiduHeatMapEnabled={false}
                     mapType={MapTypes.NORMAL}
                     onMapStatusChangeFinish={this.props.onMapStatusChangeFinish}
                     center={this.props.center}
                     marker={this.props.marker}
                     mineLocation={this.props.mineLocation}
                     targetLocation={this.props.targetLocation}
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
    if(!item.district || item.district.length == 0) {
        item.district = item.area;
    }
    if(!item.address || item.address.length == 0){
        item.address = '';
        if(item.province){
            item.address = item.address + item.province;
        }
        if (item.city) {
            item.address = item.address + item.city;
        }
        if(item.district){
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
    var query = '';
    if(region){
        query = region;
    }
    if(keyword){
        query = query + "," + keyword;
    }
    let url = "http://api.map.baidu.com/place/v2/suggestion?query=" + query + "&ak=" + _AK + "&output=json";
    if(lng && lat){
        url = url + "&location=" + lat + "," + lng;
    }
    return _fetchJson(url, function(resp){
        var list = [];
        var result = false;
        if(resp && resp.result){
            var data = resp.result;
            data = data.sort(_sort("_distance", lng, lat));
            for (var i = 0; i < data.length; i++) {
                let item = data[i];
                item = _reset(item);
                if (item.location && item.location.lng && item.location.lat) {
                    list.push(item);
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
                d.country = resp.country;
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
        "https://api.map.baidu.com/geocoder/v2/?output=json&ak=" + _AK + "&location=" + lat + "," + lng,
        function (resp) {
            var d = null;
            if(resp && resp.result){

                var data = resp.result;
                var country = null;
                var province = null;
                var city = null;
                var district = null;
                var town = null;
                var street = null;

                if(data.addressComponent){
                    country = data.addressComponent.country;
                    province = data.addressComponent.province;
                    city = data.addressComponent.city;
                    district = data.addressComponent.district;
                    town = data.addressComponent.town;
                    street = data.addressComponent.street;
                }

                var address = data.formatted_address;

                if(!city){
                    city = data.business;
                }
                d = {longitude:lng, latitude:lat, country:country, province:province, city:city, district:district, town:town, street:street, address:address};
            }
            resp.data = d;
            return resp;
        }
    );
};

var _poi = function(lng, lat, query, tag, radius){
    if(!radius || radius < 6000){
        radius = 6000;
    }
    var url = "http://api.map.baidu.com/place/v2/search?query=" + query + "&tag=" + tag + "&ak=" + _AK + "&location=" + lat + "," + lng + "&radius=" + radius + "&output=json&filter=sort_name:distance|sort_rule:1";
    return _fetchJson(url, function(resp){
        var list = [];
        var result = false;
        if(resp && resp.results){
            var data = resp.results;
            data = data.sort(_sort("_distance", lng, lat));
            for (var i = 0; i < data.length; i++) {
                let item = data[i];
                item = _reset(item);
                if (item.location && item.location.lng && item.location.lat) {
                    list.push(item);
                }
            }
            result = true;
        }
        resp.result = result;
        resp.data = list;
        return resp;
    });
};

exports.MapView = _MapView;
exports.addr = _addr;
exports.location = _location;
exports.geocode = _geocode;
exports.poi = _poi;