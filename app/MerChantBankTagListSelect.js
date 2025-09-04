"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    RefreshControl,
    FlatList,
    TouchableOpacity, Image, ScrollView, ListView
} from 'react-native';
import styles from "./core/styles";
import NavView from './core/NavView';
import TitleBar from "./component/TitleBar";
import api from "./core/api";
import * as Display from "./core/Display";
import constant from "./core/constant";
import ActionView from "./component/ActionView";
import IndustryConstant from "./industry/IndustryConstant";

class MerChantBankTagListSelect extends NavView {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }

        //分类列表类型
        this.tagParams = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagParams)
        {
            this.tagParams = this.props.navigation.state.params.tagParams;
        }

        api.d.tagMerchantList = null
        this.state = {
            list:[],
            topHeight:33,
        };

    }

    componentDidMount() {
        //this.load();
        if(this.tagParams && this.tagParams.rootCode == IndustryConstant.ROOT_TAG){
            if (!api.d.tagMerchantList) {
                this.setState({status:'loading'});
                api.taskTagMerchantList(this.loadAgainSuccess,this.loadError);
            }else {
                this.setState({list:api.d.tagMerchantList});
            }
        }else {
            this.setState({status:'loading'});

            api.taskTagList(this.tagParams,
                (status, resultCode, message, data) => {
                    this.setState({status:'content'});
                    if (data) {
                        this.setState({list:data});
                    }
                },
                this.loadError);
        }
    }

    componentWillUnmount(){
    }


    static defaultProps = {
        type:null,
    };

    props : {
        type:any,
    };

    loadAgainSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        if(status == 200 && data){
            api.save('tagMerchantList', data);
            this.setState({list:data});
        }
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    };


    select = (item) => {
        if (this.onPress) {
            this.onPress(item);
            this.exitView();
            return;
        }
        if(item){
            this.openView('MerchantTagList',{tag:item});
        }
    };

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({topHeight:y});
    }

    render() {
        var list = [];
        if (this.state.list && this.state.list.subs) {
            for (var i = 0; i < this.state.list.subs.length; i++) {
                var item = this.state.list.subs[i];
                if (this.state.currentIndex == i) {
                    item.selcted = true;
                } else {
                    item.selcted = false;
                }
                list.push(item);
            }
        }

        var size = 4;
        var w = constant.WINDOW.width / size;
        var iw = Display.w(160);
        var slist = this.ds.cloneWithRows(list);

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="企业分类选择"/>
                <View onLayout={this._onLayout} style={[{backgroundColor:"#ffffff",}]}>
                    <View style={[styles.line,styles.paddingTop6,{height:constant.WINDOW.height-this.state.topHeight-Display.w1(8),overflow:'hidden'}]}>
                        <ListView dataSource={slist}
                                  ref={listView => this._tagsAllListView = listView}
                                  renderRow={(data) => { return (
                                      <ActionView
                                          width={w} height={w}
                                          imageWidth={iw}
                                          imageHeight={iw}
                                          image={data.id ? api.toSource(data.icon) : require('./img/home/more_firstpage_normal.png')}
                                          data={data}
                                          title={data.name}
                                          fontSize={12}
                                          onPress={this.select}/>
                                  ); }}
                                  enableEmptySections={true}
                                  removeClippedSubviews={false}
                                  contentContainerStyle={{paddingBottom:Display.w1(50),flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width,}}
                                  scrollEnabled={true}
                                  initialListSize={list.length}
                        />
                    </View>
                </View>
            </View>
        );
    }
}

export default MerChantBankTagListSelect;