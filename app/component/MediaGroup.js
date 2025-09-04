"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View,ListView,} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import constant from "../core/constant";
import api from "../core/api";

import MediaView from "./MediaView";

class MediaGroup extends NavView {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    static defaultProps = {
        data:null,
        off:0,
    };

    props : {
        data:any,
        off:PropTypes.number,
    };

    render() {

        let p = 4;
        let w = constant.WINDOW.width - this.props.off - 2 * p;
        let iw = (w - 3 * 2 * p) / 3;

        let data = this.props.data;
        let urls = data ? data : [];
        let list = [];
        for(var i = 0; i < urls.length; i ++){
            if(urls[0]) {
                var url = urls[i].trim();
                if (url.length > 0) {
                    list.push(url);
                    if(list.length >= 9){
                        break;
                    }
                }
            }
        }
        let dataSource = this.ds.cloneWithRows(list);

        return(
            <View style={[styles.container]}>
                <ListView dataSource={dataSource}
                      renderRow={(data) => { return (<MediaView key={data} width={iw} height={iw} source={api.toSource(data)}/>); }}
                      enableEmptySections={true} removeClippedSubviews={false}
                      contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:w,}}
                      scrollEnabled={false}/>
            </View>
        );
    }

}

export default MediaGroup;