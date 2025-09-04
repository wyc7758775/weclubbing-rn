"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {ListView,View,} from 'react-native';

import api from "./core/api";
import styles from "./core/styles";
import press from "./core/press";
import constant from "./core/constant";

import ButtonSelect from "./component/ButtonSelect";

import ScrollView from "./component/scrollview";

class TagHomeLine extends Component<{}> {

    constructor(props) {

        super(props);

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        let list = this.props.data;
        if(!list || list.length == 0){
            list = api.d.tagAllList;
        }
        if(!list || list.length == 0){
            list = [];
        }
        this.state = {
            list:list,
        };
    }

    componentDidMount() {
        let list = this.props.data;
        if(!list || list.length == 0){
            list = api.d.tagAllList;
        }
        if(!list || list.length == 0){
            list = [];
        }
        if(!list || list.length == 0){
            this.load();
        }
    }

    componentWillUnmount(){
    }

    static defaultProps = {
        onPress:null,
        focus:true,
        itemHeight:40,
        color:'#F95C59',
        selectedColor:'#FFFFFF',
        selectedBackgroundColor:undefined,
        selectedTag:null,
        tagNameMap:null,
        data:null,
    };

    props : {
        onPress:PropTypes.func,
        focus:PropTypes.bool,
        itemHeight:PropTypes.number,
        color:any,
        selectedColor:any,
        selectedBackgroundColor:any,
        selectedTag:any,
        tagNameMap:any,
        data:any,
    };

    load = () => {
        api.taskTagAllList(this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagAllList', data, (error) => {
                this.setState({list:data});
            });
        }

    };

    loadError = (status, resultCode, message, data) => {
    };

    selectValue = (v) => {
        var tag = null;
        if(this.props.selectedTag != v){
            tag = v;
        } else {
            tag = null;
        }
        if(this.props.onPress){
            this.props.onPress(tag);
        }
    };

    render() {
        var margin = 2;
        var textMargin = 4;
        var size = 5;
        var w = (constant.WINDOW.width - (size + 1) * 2 * margin) / size;
        var list = this.state.list;
        var arr = [];
        if(list){
            for(var i=0;i< list.length ;i++){
                var data = list[i];
                if(this.props.tagNameMap != null && !this.props.tagNameMap[data.name])continue;
                var item = <ButtonSelect
                    key={"item" + data.id}
                    color={this.props.color}
                    selectedBackgroundColor={this.props.selectedBackgroundColor}
                    selectedColor={this.props.selectedColor}
                    margin={margin}
                    textMargin={textMargin}
                    fontSize={14}
                    width={w}
                    borderWidth={0}
                    selected={this.props.focus && this.props.selectedTag == data}
                    data={data}
                    text={data.name}
                    onPress={this.selectValue}/>;
                    arr.push(item);
            }
        }
        return(
            <View style={[styles.line,styles.middle, {margin:margin, height:30}]}>
                <ScrollView style={[styles.container,styles.line]} horizontal={true} showsHorizontalScrollIndicator={false}>
                    {arr}
                </ScrollView>
            </View>
        );
    }

}

export default TagHomeLine;