"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {DeviceEventEmitter, ListView, View,} from 'react-native';

import api from "./core/api";
import press from "./core/press";
import styles from "./core/styles";
import constant from "./core/constant";
import Display from "./core/Display";

import ActionView from "./component/ActionView";
import ArrowRight from "./component/ArrowRight";
import TextView from "./component/TextView";

class MerChantHomeTags extends Component<{}> {

    constructor(props) {

        super(props);

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        let list = api.d.tagMerchantHomeList;
        if(!list){
            list = [];
        }
        this.state = {
            list:list,
        };
        api.load("tagMerchantHomeList",this.loadTagsMerchant);
    }

    componentDidMount() {
        //let list = api.d.tagMerchantHomeList;
        this.listenerHomeTags = DeviceEventEmitter.addListener('merchantHomeReload',this.reloadEvent);
        this.load();
    }

    componentWillUnmount(){
        this.listenerHomeTags.remove();
    }

    reloadEvent =(e)=>{
        api.taskTagMerchantHomeList(this.loadSuccess, this.loadError);
    }

    loadTagsMerchant=()=>{
        if(api.d.tagMerchantHomeList){
            this.setState({list:api.d.tagMerchantHomeList});
        }
    }

    static defaultProps = {
        onPress:null,
        focus:true,
        color:'#F95C59',
        selectedColor:'#FFFFFF',
        selectedBackgroundColor:undefined,
        selectedTag:null,
    };

    props : {
        onPress:PropTypes.func,
        focus:PropTypes.bool,
        itemHeight:PropTypes.number,
        color:any,
        selectedColor:any,
        selectedBackgroundColor:any,
        selectedTag:any,
    };

    load = () => {
        api.taskTagMerchantHomeList(this.loadSuccess, this.loadError);
        api.taskTagMerchantList(this.loadAgainSuccess,this.loadAgainSuccess);

    };

    loadAgainSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagMerchantList', data);
        }
    };

    loadSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            // api.save('merchantHome', data, (error) => {
            //     this.setState({list:data});
            // });
            api.save('tagMerchantHomeList', data, (error) => {
                this.setState({list:data});
            });
        }

    };

    loadError = (status, resultCode, message, data) => {
    };

    selectValue = (v) => {
        if(this.props.onPress){
            this.props.onPress(v);
        }
    };

    render() {
        var size = 5;
        var w = constant.WINDOW.width / size;
        var iw = Display.w1(44);
        var arr = [];
        for(var i = 0; i < 4 && i < this.state.list.length; i++){
            var item = this.state.list[i];
            for (var j = 0; j < item.icons.length; j++){
                if (item.icons[j].type == "icon"){
                    item.icon = item.icons[j].url;
                    break;
                }
            }
            arr.push(this.state.list[i]);
        }
        arr.push({name:'精准分类'})
        var list = this.ds.cloneWithRows(arr);
        var m = Display.w(40);
        return(
            <View style={[styles.container,{paddingTop:Display.w1(15)}]}>
                {/*<View style={[styles.line,styles.middle,{marginLeft:m,marginTop:m}]}>*/}
                    {/*<TextView style={[styles.fontTitle18]}>分类排名</TextView>*/}
                {/*</View>*/}
                <View style={[styles.line,{overflow:'hidden'}]}>
                    <ListView dataSource={list}
                              renderRow={(data) => { return (
                                  <ActionView
                                      width={w} height={w}
                                      imageWidth={iw}
                                      imageHeight={iw}
                                      image={data.id ? api.toSource(data.icon) : require('./img/home/more_firstpage_normal.png')}
                                      data={data}
                                      title={data.name}
                                      fontSize={12}
                                      onPress={this.selectValue}/>
                              ); }}
                              enableEmptySections={true} removeClippedSubviews={false}
                              contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width,}}
                              scrollEnabled={false}
                    />
                </View>
            </View>

        );
    }

}

export default MerChantHomeTags;