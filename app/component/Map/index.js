"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';

var Dimensions = require('Dimensions');
var WINDOW = Dimensions.get('window');


import {MapView, addr, location, geocode, poi, poiSearchKeyword} from "./QQ";
//import {MapView, addr, location, geocode, poi} from "./Baidu";


class _MapView extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {mineLocation:null};
    }

    static defaultProps = {
        zoom:16,
        width:WINDOW.width,
        height:WINDOW.height,
        center:null,
        marker:null,
        targetLocation:null,
        mineLocation:false,
        mineLocationTitle:'我的位置',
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
        mineLocation:PropTypes.bool,
        mineLocationTitle:PropTypes.string,
        onMapStatusChangeFinish:PropTypes.func,
        allGesturesEnabled:PropTypes.bool,
    };

    componentDidMount() {
        this.location(this.props.mineLocation);
    }

    componentWillReceiveProps(nextProps) {
        if(nextProps){
            this.location(nextProps.mineLocation);
        }
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    reload =(t) =>{
        this.timer = setTimeout(() => {this.location(this.props.mineLocation);}, t);
    }

    location = (show) =>{
        if(show){
            location()
                .then((resp) => {
                    if(resp && resp.result){
                        this.setState({mineLocation:{longitude:resp.data.longitude, latitude:resp.data.latitude, title:this.props.mineLocationTitle}});
                    }
                    this.reload(30000);
                })
                .catch((err) => {
                    this.reload(2000);
                });
        } else {
            this.timer && clearTimeout(this.timer);
        }
    }

    render() {
        return (
            <MapView
                zoom={this.props.zoom}
                width={this.props.width}
                height={this.props.height}
                center={this.props.center}
                marker={this.props.marker}
                mineLocation={this.state.mineLocation}
                targetLocation={this.props.targetLocation}
                onMapClick={this.props.onMapClick}
                allGesturesEnabled={this.props.allGesturesEnabled}
                onMapStatusChangeFinish={this.props.onMapStatusChangeFinish} />
        );
    }

};

exports.MapView = _MapView;
exports.addr = addr;
exports.location = location;
exports.geocode = geocode;
exports.poi = poi;
exports.poiSearchKeyword = poiSearchKeyword