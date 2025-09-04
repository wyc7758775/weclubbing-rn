"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    NativeModules,
    Dimensions,
    Image
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import constant from "../core/constant";

import TextView from "../component/TextView";
import Display from "../core/Display";
import PropTypes
    from "prop-types";
import ImageCache
    from "../component/ImageCache";
import api
    from "../core/api";

class IMSelectBusinessListItem extends NavView {

    constructor(props) {
        super(props);
        this.inside = true;
        this.state = {
            selected:this.props.data.selected,
        };
    }

    static defaultProps = {
        data:null,
        state:null,
        type:'',
        groupData:{},
        index:null,
        areArr:[],
        showbutton:false,
        slected:false,
        dataSource:null,
        allSelected:false,
    };

    props : {
        data:any,
        state:any,
        showbutton:any,
        dataSource:any,
        groupData:any,
        allSelected:any,
        index:any,
        slected:PropTypes.bool,
        areArr:any,
        type:any,
    };

    componentDidMount(){

    }

    componentWillUnmount(){

    }

    componentWillReceiveProps(nextProps) {
        let selected = nextProps.allSelected;
        this.setState({ selected: selected });
    }

    _chatNameClick =()=> {
        const { onPress } = this.props;
        let  selected =! this.state.selected;
        this.setState({selected:selected});
        onPress();
    }

    render() {
        let data = this.props.data;
        let merchantName = data && data.merchantName ? data.merchantName : '';
        return(
            <TouchableOpacity
                style={[styles.line,styles.middle,{
                    height: Display.w1(60),
                    width: constant.WINDOW.width,
                    paddingLeft: 10,
                    paddingRight: 10,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,
                }]}
                onPress={()=> {this._chatNameClick(data)}}>
                {/*<View style={[{marginLeft:Display.w1(8)}]}>*/}
                {/*    {*/}
                {/*        this.props.slected ?*/}
                {/*            <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>*/}
                {/*            :*/}
                {/*            <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>*/}
                {/*    }*/}
                {/*</View>*/}
                <View style={{marginLeft:Display.w1(10)}}>
                    <ImageCache width={Display.w1(48)} height={Display.w1(48)} source={api.toSource(data.merchantHeadimg ? data.merchantHeadimg : '')} borderRadius={8}/>
                </View>
                <View style={{marginLeft:Display.w1(10),maxWidth:constant.WINDOW.width-90}}>
                    <TextView numberOfLines={2} style={{color:"#323232", fontSize:14}}>{merchantName}</TextView>
                </View>
            </TouchableOpacity>
        );
    }

}

export default IMSelectBusinessListItem;
