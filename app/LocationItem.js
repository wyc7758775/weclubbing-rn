/**
 *
 */
import React,{Component} from 'react';
import {DeviceEventEmitter, View,TouchableOpacity} from 'react-native';
import PropTypes from 'prop-types';
import ActionBar from "./component/ActionBar";

import api from "./core/api";
import constant from "./core/constant";
import Addr from "./Addr";
import Map from "./component/Map";

class LocationItem extends Component<{}> {

    constructor(props) {
        super(props);

        var location = this.props.data;
        var tips = this.props.tips ? this.props.tips : '地址加载中...'
        if(location == null){
            location ={ id:-2, name:tips, addr:null, url:null, lng:0, lat:0};
        }
        this.state ={data:location, mapShow:true};
    }

    loadNext = () => {
        this.timer && clearTimeout(this.timer);
        this.timer = setTimeout(() => {this.info();}, 1000);
    };

    componentDidMount() {
        if(this.props.map){
            this.mapShowEventL = DeviceEventEmitter.addListener('mapShowEvent',this.mapShowEvent);
        }
        this.loadNext();
    }

    componentWillUnmount() {
        if(this.mapShowEventL){
            this.mapShowEventL.remove();
        }
        this.timer && clearTimeout(this.timer);
    }

    mapShowEvent = (e) =>{
        this.setState({mapShow:e});
    }

    info = () => {
        if(this.props.data == null || this.props.data.id == -2){
            if(this.props.id > 0){
                api.location(this.props.id, this.infoSuccess, this.infoError);
            } else {
                this.setState({data:Addr.location(this.props.name, this.props.addr, this.props.lng, this.props.lat)});
            }
        }
    };

    infoSuccess = (status, resultCode, message, data) => {
        this.setState({data:data});
    };

    infoError = (status, resultCode, message, data) => {
        this.loadNext();
    };

    static defaultProps = {
        data:null,
        id:null,
        name:'',
        addr:'未知地址',
		lng:0,
		lat:0,
        onPress:null,
        tips:null,
        showImage:true,
        map:false,
        showTitle:true,
        mapWidth:constant.WINDOW.width - 64,
        mapHeight:0,
        leftOrRight:false,
    };

    props : {
        data:any,
        id:any,
        name:PropTypes.string,
        addr:PropTypes.string,
		lng:PropTypes.number,
		lat:PropTypes.number,
        onPress:PropTypes.func,
        tips:PropTypes.string,
        showImage:PropTypes.bool,
        map:PropTypes.bool,
        showTitle:PropTypes.bool,
        mapWidth:PropTypes.number,
        mapHeight:PropTypes.number,
        leftOrRight:PropTypes.bool,
    };

    render(){
        let data = this.props.data ? this.props.data : this.state.data;
        let image = null;
        if(this.props.showImage){
            image = data.id > 0 ? api.toSource(data.url): require("./img/location.png");
        }
        let p = 8;
        var map = null;
        if(this.props.map && this.state.mapShow) {
            p = 0;
            if (data && data.id != -2) {
                let marker = null;
                let lng = 0;
                let lat = 0;
                if (data.lng && data.lat) {
                    lng = data.lng;
                    lat = data.lat;
                } else {
                    lng = this.props.lng;
                    lat = this.props.lat;
                }
                if (!lng || !lat) {
                    lng = api.d.lng;
                    lat = api.d.lat;
                }
                marker = {longitude: lng, latitude: lat, title: '定点位置'};
                var w = this.props.mapWidth;
                if(this.props.mapHeight > 0){
                    w = this.props.mapHeight * 2;
                }
                map = <Map.MapView zoom={16} center={marker} marker={marker} width={this.props.mapWidth} height={w / 2}/>
            }
        }
        let title = this.props.showTitle ?
            <ActionBar leftOrRight={!map && this.props.leftOrRight} padding={p} resizeMode={null} title={data.name} description={data.addr} onPress={this.props.onPress} data={data}/> :null;
		return (
		    <View>
                {map}
                {title}
            </View>
		);
    }
}

export default LocationItem;