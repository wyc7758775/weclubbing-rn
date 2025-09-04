'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {
    View,
    TouchableOpacity,
    Dimensions,
} from 'react-native';


import styles from "../core/styles";
import press from "../core/press";
import Display from "../core/Display";
import NavView from '../core/NavView';

import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import ActionX from "../component/ActionX";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class CategoryManagerPage extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            SortClassList:[],   //排序后的list
            bIsEdit:false,
        };
    }

    static defaultProps = {
        typeList:[],
        allCount:0,
        otherCount:0,
        delTypeFunc:null,
        onPressItem:null,
    };

    props: {
        typeList:any,
        allCount:PropTypes.number,
        otherCount:PropTypes.number,
        delTypeFunc:PropTypes.func,
        onPressItem:PropTypes.func,
    };

    delType = (data) =>{
        if (this.props.delTypeFunc && data) {
            this.props.delTypeFunc(data);
        }
    }

    saveSort = () => {
        this.setState({bIsEdit:!this.state.bIsEdit});
    }

    //key:排序前 order:排序后
    onDragRelease = (data) => {
        var orderArr = data.itemOrder;
        for (var i = 0; i < orderArr.length; i++) {
        }
        this.setState({SortClassList:orderArr});
        console.warn(JSON.parse(JSON.stringify(data)));
    }

    onDragStart = (data) => {
    }

    //index:未排序之前的list的index
    onTap = (index) => {
        // console.warn('onTap:'+index);
    }

    getItemView = (data) => {
        if (!data) {
            return null;
        }
        const rendered = (
            <View style={[styles.editLine, {width:Display.w1(343), height:Display.w1(44), borderRadius:8, backgroundColor: "#ffffff",
                paddingLeft:Display.w1(16), paddingRight:Display.w1(16)}]}>
                <TextView style={{fontSize:16, color:'#37424d'}}>{data.name}</TextView>
                {
                    data.description ?
                        <TextView style={{fontSize:10, color:'#a0a0a0', marginLeft:Display.w1(8)}}>{data.description}</TextView>
                        :null
                }
                <View style={styles.flex}/>
                <TextView style={{fontSize:14, color:'#a0a0a0'}}>{'（'+data.count+'）'}</TextView>
                <View style={[{marginLeft:Display.w1(10)}]}>
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#808080'} strokeWidth={2}/>
                </View>
            </View>
        );
        if (!this.state.bIsEdit) {
            return (
                <TouchableOpacity onPress={press.onPress(()=>{
                    if (this.props.onPressItem) {
                        this.props.onPressItem();
                    }
                })}>
                    {rendered}
                </TouchableOpacity>
            );
        }else {
            return rendered;
        }
    }

    getSortableGridListView = () => {
        var arr = [];
        for (var i = 0; i < this.props.typeList.length; i++) {
            let index = i;
            //防止连续删除造成key值重复
            var keyStr = this.props.typeList[index].code + '_index' + index;
            if (this.state.bIsEdit) {
                keyStr += "bIsEdit";
                arr.push(
                    <View key={keyStr} style={{width:screenW, paddingTop:Display.w1(12), paddingLeft:Display.w1(16)}}>
                        {
                            this.getItemView({name:this.props.typeList[i].name, count:this.props.typeList[i].count})
                        }
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {width:Display.w1(32), height:Display.w1(24), top:0, left:0}]}
                                          // onPress={press.onPress(this.delType, this.props.typeList[index])}
                                          onPress={ ()=>{ this.delType(this.props.typeList[index]); }}
                        >
                            <View style={[styles.centerView, {backgroundColor:'#a0a0a0', width:Display.w1(16), height:Display.w1(16), borderRadius:Display.w1(16)}]}>
                                <ActionX padding={0} width={Display.w1(10)} height={Display.w1(10)} stroke={'#ffffff'}/>
                            </View>
                        </TouchableOpacity>
                    </View>
                );
            }else {
                arr.push(
                    <TouchableOpacity key={keyStr} style={{width:screenW, paddingTop:Display.w1(12), paddingLeft:Display.w1(16)}}>
                        {
                            this.getItemView({name:this.props.typeList[i].name, count:this.props.typeList[i].count})
                        }
                    </TouchableOpacity>
                );
            }
        }
        return(
            arr
        );
    }

    render = () => {
        return (
            <View style={{flex:1, backgroundColor:'#f6f7f8'}}>
                <View style={{paddingLeft:Display.w1(16), paddingRight:Display.w1(16), paddingBottom:Display.w1(20)}}>
                    <TextView style={{marginTop:Display.w1(20), fontSize:14, color:'#37424d'}}>固定分类</TextView>
                    <View style={{marginTop:Display.w1(12)}}>
                        {
                            this.getItemView({name:'全部分类', count:this.props.allCount})
                        }
                    </View>
                    <View style={{marginTop:Display.w1(12)}}>
                        {
                            this.getItemView({name:'未分类', count:this.props.otherCount, description:'首页不显示'})
                        }
                    </View>
                </View>
                <View style={[styles.editLine, {marginTop:Display.w1(20), marginLeft:Display.w1(16), marginRight:Display.w1(16)}]}>
                    <TextView style={{fontSize:14, color:'#37424d'}}>自定分类</TextView>
                    {/*<TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(8)}}>长按调整顺序，点击修改名称</TextView>*/}
                    <View style={styles.flex}/>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(36), height:Display.w1(20), borderRadius:10, borderWidth:1, borderColor:global_mainColor.mainColor}]}
                                      onPress={press.onPress(this.saveSort)}
                    >
                        <TextView style={{fontSize:10, color:global_mainColor.mainColor}}>{this.state.bIsEdit ? '完成' : '编辑'}</TextView>
                    </TouchableOpacity>
                </View>
                {/*<SortableGrid*/}
                    {/*ref={(ref)=>{*/}
                        {/*this.sortableGrid = ref;*/}
                    {/*}}*/}
                    {/*blockWidth={screenW}*/}
                    {/*blockHeight={Display.w1(44)+Display.w1(12)}*/}
                    {/*itemsPerRow={1} //一行放置多少项*/}
                    {/*onDragRelease={this.onDragRelease}*/}
                    {/*onDragStart={this.onDragStart}*/}
                    {/*onTap={this.onTap}*/}
                {/*>*/}
                    {/*{*/}
                        {/*this.getSortableGridListView()*/}
                    {/*}*/}
                {/*</SortableGrid>*/}
                {
                    this.getSortableGridListView()
                }
            </View>
        );
    };
}

export default CategoryManagerPage;