'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View,Image,DeviceEventEmitter,TouchableOpacity} from 'react-native';

import press from "../core/press";
import styles from "../core/styles";
import NavView from '../core/NavView';
import api from "../core/api";
import Display from "../core/Display";
import TextInput from '../component/textinput/index';
import TextView from "../component/TextView";

class SearchBar extends NavView {

    constructor(props) {
        super(props);

        let s = "";
        if(this.props.searchKey){
            s = api.d[this.props.searchKey];
        }
        this.state = {
            search:s,
        };
    }

    static defaultProps = {
        searchKey:null,
        search:null,
        autoFocus:true,
        placeholderString:'请输入搜索关键字...',
        bShowRightView:false,
        backgroundColor: '#f0f0f0'
    };

    props : {
        searchKey:any,
        autoFocus:any,
        search:PropTypes.func,
        searchClerk:PropTypes.func,
        placeholderString:PropTypes.string,
        bShowRightView:PropTypes.bool,
        backgroundColor: PropTypes.string
    };

    search = (txt) => {
        if(txt == null)return;
        txt = txt.trim();

        if(this.props.searchKey){
            api.d[this.props.searchKey] = txt;
            DeviceEventEmitter.emit(this.props.searchKey, null);
        }
        if(this.props.search){
            this.props.search(txt);
        }
    };

    btnSearch = () => {
        if (!this.state.search || this.state.search.length === 0) {
            return;
        }

        if(this.props.searchKey){
            api.d[this.props.searchKey] = this.state.search;
            DeviceEventEmitter.emit(this.props.searchKey, null);
        }
        if(this.props.search){
            this.props.search(this.state.search);
        }
    }

	render(){
        let rigthView = null;
        if (this.state.search && this.state.search.length > 0) {
            rigthView = <TouchableOpacity onPress={this.btnSearch} style={[styles.line,styles.middle, {marginHorizontal:Display.w1(16)}]}>
                <TextView style={[styles.fontNomal14]}>搜索</TextView>
            </TouchableOpacity>
        }else {
            rigthView = <TouchableOpacity onPress={this.exitView} style={[styles.line,styles.middle, {marginHorizontal: Display.w1(16)}]}>
                <TextView style={[styles.fontNomal14]}>取消</TextView>
            </TouchableOpacity>
        }

		return (
		    <View style={[styles.editLine]}>
                <View style={[styles.line, styles.flex, styles.center, styles.middle,styles.padding10, {margin:0,borderRadius:18,height:32, backgroundColor: this.props.backgroundColor}]}>
                    <Image source={require('../img/search.png')} style={[{width:16,height:16, tintColor:'#9a9a9a'}]}/>
                    <TextInput
                        onChangeText={(content) => {
                            this.setState({search:content},()=>{
                                if (content == ''){
                                    this.search(content);
                                }
                            });
                        }}
                        placeholder={this.props.placeholderString}
                        underlineColor="transparent"
                        value={this.state.search}
                        returnKeyType='search'
                        autoFocus={this.props.autoFocus}
                        onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                        style={[{fontSize:14, flex:1, color:'#999999', height:40, paddingLeft:Display.w1(16), paddingRight:Display.w1(16)}]}/>
                </View>
                {
                    this.props.bShowRightView ?
                        <View>
                            {rigthView}
                        </View>
                        :null
                }
            </View>
        );
    }



}

export default SearchBar;
