/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {DeviceEventEmitter, FlatList, TouchableOpacity} from "react-native";
import FitImage from "../FitImage";
import Display from "../core/Display";
import WrapComponent from "../component/wrap-component/WrapComponent"
/**
 * 商品详情图片列表
 */
class ProductImageListView extends PureComponent<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        sources:[],
        onPress:null,
    };

    props : {
        sources:any,
        onPress:PropTypes.func,
    };


    _keyExtractor=(item, index)=>{
        return "index"+index;
    }
    renderItem =(data)=>{
        let d = data.item;
        return(
            <TouchableOpacity style={{overflow: 'hidden'}} onPress={ ()=> {
                                  if(this.props.onPress){
                                      this.props.onPress();
                                  }
                                  DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MediaPageView', options:{list:this.props.sources, index:data.index}});
                              }} activeOpacity={1}>
                <FitImage source={d} width={Display.w1(375)} index={data.index} isMediaView={true} sources={this.props.sources}/>
            </TouchableOpacity>
        )
    }

    render() {

        return (
            <FlatList removeClippedSubviews={true} data={this.props.sources} renderItem={this.renderItem} keyExtractor={this._keyExtractor}/>
        );
    }
}

export default WrapComponent(ProductImageListView);
