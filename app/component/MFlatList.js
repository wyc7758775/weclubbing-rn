import {Component} from "react";
import React from 'react';
import {View,FlatList,PanResponder} from 'react-native';

class MFlatList extends Component{
    constructor(props) {
        super(props);
        this.state={
            renderItem:this.props.renderItem,
            data:this.props.data,
        }
    }
    static defaultProps = {
        renderItem:null,
        data:null,
        mStyle:null,
        scrollBottom:false,
    };

    props : {
        renderItem:any,
        data:any,
        mStyle:any,
        scrollBottom:PropTypes.bool,
    };
    _keyExtractor = (item, index) => ("item"+index);

    componentWillMount(){
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
        })
    }

    componentWillReceiveProps(){
        //属性变化后重新获取数据
        this.setState({renderItem:this.props.renderItem,data:this.props.data});
        if(this.props.scrollBottom){
            setTimeout(this.scrollToEnd,1000);
        }
    }
    scrollToEnd=()=>{
        // console.log('')
        // if(this.mFlatList && (this.props.data.length-1>0)){
        //     this.mFlatList.scrollToIndex({viewPosition: 0, index: this.props.data.length-1});
        // }
        if(this.mFlatList){
            this.mFlatList.scrollToEnd();
        }
    }

    render(){
    return (
        <View {...this._panResponder.panHandlers}>
            <FlatList
                ref={(mFlatList) => {this.mFlatList = mFlatList; }}
                data={this.state.data}
                showsVerticalScrollIndicator = {false}
                keyExtractor={this._keyExtractor}
                renderItem={this.state.renderItem}
                style={this.props.mStyle}
            />
        </View>
        );
    }
}
export default MFlatList;